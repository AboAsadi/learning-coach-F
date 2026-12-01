"""Read-only, bounded inspection of closed synthetic lab vault databases."""
import argparse
from contextlib import closing
import json
import os
from pathlib import Path
import sqlite3
import time

def inspect(root):
    root = Path(root)
    if root.is_symlink() or not root.is_dir():
        raise ValueError("Expected disposable vault directory")
    items = []
    for directory, dirs, names in os.walk(root, followlinks=False):
        dirs[:] = sorted(d for d in dirs if not (Path(directory) / d).is_symlink())
        for name in sorted(names):
            p = Path(directory) / name
            if p.suffix.lower() not in (".sqlite", ".sqlite3", ".db") or p.is_symlink() or not p.is_file():
                continue
            if len(items) >= 100:
                return {"schema": 1, "databases": items, "truncated": True}
            row = {"path": p.relative_to(root).as_posix(), "bytes": p.stat().st_size}
            items.append(row)
            wal = Path(str(p) + "-wal")
            if wal.exists() or wal.is_symlink():
                row.update(status="skipped", reason="WAL present; no consistent closed snapshot assumed")
                continue
            if row["bytes"] > 256 * 1024 * 1024:
                row.update(status="skipped", reason="Size limit")
                continue
            try:
                # immutable avoids creating sidecars. Only use after successful process shutdown.
                with closing(sqlite3.connect(p.resolve().as_uri() + "?mode=ro&immutable=1", uri=True)) as db:
                    db.execute("PRAGMA query_only=ON")
                    db.execute("PRAGMA trusted_schema=OFF")
                    deadline = time.monotonic() + 3
                    db.set_progress_handler(lambda: int(time.monotonic() > deadline), 1000)
                    check = db.execute("PRAGMA quick_check(1)").fetchone()
                    tables = db.execute("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name LIMIT 101").fetchall()
                    row.update(status="ok" if check == ("ok",) else "integrity_error",
                               quick_check="ok" if check == ("ok",) else "failed",
                               tables=[t[0] for t in tables[:100]],
                               tables_truncated=len(tables)>100,
                               user_version=db.execute("PRAGMA user_version").fetchone()[0])
            except (sqlite3.Error, OSError):
                row.update(status="unavailable", reason="Could not inspect within bounds")
    return {"schema": 1, "databases": items, "truncated": False}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("vault")
    parser.add_argument("output")
    args = parser.parse_args()
    Path(args.output).write_text(json.dumps(inspect(args.vault), indent=2) + "\n", encoding="utf-8")
