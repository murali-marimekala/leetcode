import json
import sqlite3
import tempfile
import threading
import unittest
from contextlib import closing
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

from export_offline_catalog import offline_catalog
from server import Handler, connect, get_concept, initialize_database, list_concepts


class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.db_path = Path(self.temp.name) / "catalog.sqlite3"
        initialize_database(self.db_path)

    def test_seed_has_tutorials_and_reusable_relationships(self):
        with closing(connect(self.db_path)) as db:
            concepts = list_concepts(db)
            self.assertEqual(len(concepts), 9)
            for item in concepts:
                concept = get_concept(db, item["id"])
                for field in ("fundamentals", "example", "application", "practice"):
                    self.assertTrue(concept[field], (item["id"], field))
                self.assertTrue(concept["resources"])
                self.assertIn(238, [problem["id"] for problem in concept["problems"]])
            arrays = get_concept(db, "arrays")
            self.assertIn("loops", [item["id"] for item in arrays["related"]])
            self.assertIn(1480, [item["id"] for item in arrays["problems"]])
            self.assertIn(1480, [item["id"] for item in get_concept(db, "loops")["problems"]])
            self.assertIsNone(get_concept(db, "missing"))
            self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_existing_database_is_not_reseeded(self):
        with closing(connect(self.db_path)) as db, db:
            db.execute("UPDATE concepts SET title = ? WHERE id = ?", ("My title", "arrays"))
        initialize_database(self.db_path)
        with closing(connect(self.db_path)) as db:
            self.assertEqual(get_concept(db, "arrays")["title"], "My title")

    def test_offline_catalog_matches_seed(self):
        offline = Path(__file__).parent / "data" / "offline-catalog.js"
        self.assertEqual(offline.read_text(encoding="utf-8"), offline_catalog())

    def test_http_catalog_and_unknown_routes(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, db_path=self.db_path))
        thread = threading.Thread(target=server.serve_forever)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(server.shutdown)
        base = f"http://127.0.0.1:{server.server_port}"
        with urlopen(base + "/api/concepts/arrays") as response:
            self.assertEqual(json.load(response)["title"], "Arrays & indexing")
        with urlopen(base + "/api/concepts") as response:
            self.assertEqual(len(json.load(response)), 9)
        for path in ("/api/concepts/missing", "/data/pathwise.sqlite3"):
            with self.assertRaises(HTTPError) as error:
                urlopen(base + path)
            self.assertEqual(error.exception.code, 404)

    def test_database_failure_is_reported(self):
        with closing(sqlite3.connect(self.db_path)) as db, db:
            db.execute("DROP TABLE concepts")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, db_path=self.db_path))
        thread = threading.Thread(target=server.serve_forever)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(server.shutdown)
        with self.assertRaises(HTTPError) as error:
            urlopen(f"http://127.0.0.1:{server.server_port}/api/concepts")
        self.assertEqual(error.exception.code, 500)
        self.assertIn("Unable to read", json.load(error.exception)["error"])


if __name__ == "__main__":
    unittest.main()
