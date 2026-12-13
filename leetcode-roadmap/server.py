"""Local server and SQLite-backed concept catalog for PathWise."""

import argparse
import json
import sqlite3
from contextlib import closing
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/concepts.html": ("concepts.html", "text/html; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
    "/script.js": ("script.js", "text/javascript; charset=utf-8"),
    "/concepts.js": ("concepts.js", "text/javascript; charset=utf-8"),
}


def connect(db_path):
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database(db_path):
    """Create and seed a new catalog, leaving an existing catalog untouched."""
    db_path = Path(db_path)
    if db_path.exists():
        return
    seed = json.loads((DATA / "seed.json").read_text(encoding="utf-8"))
    try:
        with closing(connect(db_path)) as db, db:
            db.executescript((DATA / "schema.sql").read_text(encoding="utf-8"))
            for concept in seed["concepts"]:
                db.execute(
                    "INSERT INTO concepts VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    tuple(concept[key] for key in (
                        "id", "title", "level", "summary", "fundamentals",
                        "example", "application", "practice",
                    )),
                )
            for resource in seed["resources"]:
                db.execute(
                    "INSERT INTO resources VALUES (?, ?, ?, ?, ?)",
                    tuple(resource[key] for key in ("id", "title", "creator", "url", "note")),
                )
            for problem in seed["problems"]:
                db.execute(
                    "INSERT INTO problems VALUES (?, ?, ?)",
                    tuple(problem[key] for key in ("id", "title", "url")),
                )
            for concept in seed["concepts"]:
                for resource in concept["resources"]:
                    db.execute("INSERT INTO concept_resources VALUES (?, ?)", (concept["id"], resource))
                for related in concept["related"]:
                    db.execute("INSERT INTO concept_links VALUES (?, ?)", (concept["id"], related))
                for problem in concept["problems"]:
                    db.execute("INSERT INTO problem_concepts VALUES (?, ?)", (problem, concept["id"]))
    except Exception:
        db_path.unlink(missing_ok=True)
        raise


def list_concepts(db):
    return [dict(row) for row in db.execute(
        "SELECT id, title, level, summary FROM concepts ORDER BY "
        "CASE level WHEN 'Beginner' THEN 0 WHEN 'Intermediate' THEN 1 ELSE 2 END, title"
    )]


def get_concept(db, concept_id):
    row = db.execute("SELECT * FROM concepts WHERE id = ?", (concept_id,)).fetchone()
    if row is None:
        return None
    concept = dict(row)
    concept["resources"] = [dict(item) for item in db.execute(
        "SELECT r.title, r.creator, r.url, r.note FROM resources r "
        "JOIN concept_resources cr ON cr.resource_id = r.id "
        "WHERE cr.concept_id = ? ORDER BY r.title", (concept_id,)
    )]
    concept["related"] = [dict(item) for item in db.execute(
        "SELECT c.id, c.title FROM concepts c JOIN concept_links cl ON cl.related_id = c.id "
        "WHERE cl.concept_id = ? ORDER BY c.title", (concept_id,)
    )]
    concept["problems"] = [dict(item) for item in db.execute(
        "SELECT p.id, p.title, p.url FROM problems p "
        "JOIN problem_concepts pc ON pc.problem_id = p.id "
        "WHERE pc.concept_id = ? ORDER BY p.id", (concept_id,)
    )]
    return concept


class Handler(BaseHTTPRequestHandler):
    def __init__(self, *args, db_path, **kwargs):
        self.db_path = db_path
        super().__init__(*args, **kwargs)

    def send_content(self, status, content_type, content):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(content)

    def send_json(self, status, value):
        self.send_content(status, "application/json; charset=utf-8", json.dumps(value).encode("utf-8"))

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/visualizer.html":
            try:
                content = (ROOT.parent / "Leetcode.html").read_bytes()
            except OSError:
                self.send_error(404)
                return
            self.send_content(200, "text/html; charset=utf-8", content)
            return
        if path in STATIC_FILES:
            filename, content_type = STATIC_FILES[path]
            self.send_content(200, content_type, (ROOT / filename).read_bytes())
            return
        if path == "/api/concepts" or path.startswith("/api/concepts/"):
            try:
                with closing(connect(self.db_path)) as db:
                    if path == "/api/concepts":
                        self.send_json(200, list_concepts(db))
                    else:
                        concept = get_concept(db, unquote(path[len("/api/concepts/"):]))
                        if concept is None:
                            self.send_json(404, {"error": "Concept not found"})
                        else:
                            self.send_json(200, concept)
            except sqlite3.Error as error:
                self.log_error("Catalog database error: %s", error)
                self.send_json(500, {"error": "Unable to read the concept catalog"})
            return
        self.send_error(404)


def main():
    parser = argparse.ArgumentParser(description="Run the PathWise local learning app")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    db_path = DATA / "PathWise.sqlite3"
    initialize_database(db_path)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), partial(Handler, db_path=db_path))
    print(f"PathWise is running at http://127.0.0.1:{args.port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping PathWise.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
