"""Compare a fixed real-Obsidian capture region and detect the missing-text control."""
import hashlib
import json
from pathlib import Path
import sys

from PIL import Image, ImageChops


def load_capture(folder, name, geometry, out):
    crop = geometry["crop"]
    x, y, width, height = (crop[key] for key in ("x", "y", "width", "height"))
    with Image.open(folder / f"{name}.png", formats=("PNG",)) as original:
        viewport = geometry["viewport"]
        assert viewport["dpr"] == 1 and original.size == (viewport["width"], viewport["height"])
        assert 0 <= x < x + width <= original.width and 0 <= y < y + height <= original.height
        picture = original.convert("RGB").crop((x, y, x + width, y + height))
    picture.save(out / f"{folder.name}-{name}-region.png")
    return picture


def diff(left, right, path):
    assert left.size == right.size
    delta = ImageChops.difference(left, right)
    delta.save(path)
    ratio = sum(max(rgb) > 3 for rgb in delta.getdata()) / (left.width * left.height)
    return {"changedFraction": ratio, "baselinePixelSha256": hashlib.sha256(left.tobytes()).hexdigest()}


def main(folder):
    baseline, replay = folder / "baseline", folder / "replay"
    out = folder / "comparison"
    out.mkdir()
    cases = {}
    limit = 0.005
    for name in ("light-wide", "dark-narrow"):
        meta = json.loads((baseline / f"{name}.json").read_text(encoding="utf-8"))
        other = json.loads((replay / f"{name}.json").read_text(encoding="utf-8"))
        assert meta == other, f"Environment or geometry differed for {name}"
        before, after = load_capture(baseline, name, meta, out), load_capture(replay, name, other, out)
        metrics = diff(before, after, out / f"diff-{name}.png")
        cases[name] = {**metrics, "context": meta}
        if name == "dark-narrow":
            broken = load_capture(replay, "negative-dark-narrow", meta, out)
            broken_metrics = diff(before, broken, out / "diff-negative.png")
    passed = all(case["changedFraction"] <= limit for case in cases.values()) and broken_metrics["changedFraction"] > limit
    (out / "visual.json").write_text(json.dumps({
        "schema": 1, "threshold": limit, "cases": cases,
        "missingTextControl": broken_metrics, "result": "PASS" if passed else "FAIL"
    }, indent=2) + "\n", encoding="utf-8")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main(Path(sys.argv[1])))
