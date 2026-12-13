"""Generate the file:// catalog from the seed data."""

from pathlib import Path

DATA = Path(__file__).resolve().parent / "data"


def offline_catalog():
    return "window.PATHWISE_OFFLINE_CATALOG = " + (DATA / "seed.json").read_text(
        encoding="utf-8"
    ).rstrip() + ";\n"


if __name__ == "__main__":
    (DATA / "offline-catalog.js").write_text(offline_catalog(), encoding="utf-8")
