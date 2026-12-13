# PathWise: LeetCode 238 learning roadmap

PathWise includes a three-stage roadmap, an interactive example, and a reusable
concept library. Each tutorial has fundamentals, an example, an application,
practice, recommended videos, related concepts, and related problems. Links to
other problems currently lead to LeetCode; only #238 has a PathWise roadmap.

## Run locally

Requires Python 3.9 or newer; no packages or account are required.

```sh
cd leetcode-roadmap
python3 server.py
```

Visit <http://127.0.0.1:8000>. Use `python3 server.py --port 8001` to choose
another port. Stop the server with Ctrl+C. A plain `http.server` will not
provide the catalog API.

You can also open `index.html` directly in your browser. The concept library
then uses the bundled offline seed catalog, not the SQLite database; database
edits are visible only through the PathWise server. Progress stored under a
file URL is separate from progress stored under a server URL.

The roadmap page embeds a visualizer lab (`#lab`, served at
`/visualizer.html`) that steps through four classic array problems with
live call-stack frames, heap objects, and reference arrows. It is a
separate practice space: it visualizes different problems from No. 238,
using the same visual language.

## Catalog and progress

On first run the server creates `data/PathWise.sqlite3` from
`data/schema.sql` and `data/seed.json`. The SQLite database stores concepts,
resources and problems separately, with link tables for reuse. Existing
databases are not overwritten on startup. The seed file is the starting
catalog; editing it does **not** update an existing database. To add or update
content in an existing catalog, edit the database with a SQLite client; to
start fresh from an updated seed, first back up the database, then remove that
specific file while the server is stopped. Database updates/migrations are not
automatic. The roadmap's current links are in `index.html`; add a corresponding
link when introducing a new roadmap item.

After changing `data/seed.json`, run `python3 export_offline_catalog.py` to
regenerate the bundled offline catalog. This does not update SQLite.

Concept progress remains in browser local storage, separately per browser and
origin; it is not stored in the catalog. Video links require internet access.
The server is intended for local use and binds to `127.0.0.1` only.

Run the catalog tests with:

```sh
python3 -m unittest -v
```
