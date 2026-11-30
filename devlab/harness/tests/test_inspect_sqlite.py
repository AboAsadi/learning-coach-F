import importlib.util
import pathlib
import sqlite3
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("inspector", pathlib.Path(__file__).resolve().parents[1] / "scripts" / "inspect-sqlite.py")
inspector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(inspector)

class InspectorTest(unittest.TestCase):
    def test_closed_database_and_wal_skip(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            p = root / "state.sqlite3"
            db = sqlite3.connect(p)
            db.execute("CREATE TABLE sample (id INTEGER PRIMARY KEY, value TEXT)")
            db.execute("INSERT INTO sample(value) VALUES ('synthetic')")
            db.commit()
            db.close()
            before = p.read_bytes()
            row = inspector.inspect(root)["databases"][0]
            self.assertEqual(row["status"], "ok")
            self.assertEqual(row["tables"], ["sample"])
            self.assertEqual(p.read_bytes(), before)
            self.assertFalse((root / "state.sqlite3-wal").exists())
            (root / "state.sqlite3-wal").write_bytes(b"synthetic")
            self.assertEqual(inspector.inspect(root)["databases"][0]["status"], "skipped")
