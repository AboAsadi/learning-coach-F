"""Fail the producer's CI if a new Obsidian capture disagrees with the scenario."""
import json
from pathlib import Path
import sys

from desktop_session_oracle import confirm, event_counts, verify_behavior


def main(folder):
    plan = json.loads((folder / "scenario.json").read_text(encoding="utf-8"))
    witness = json.loads((folder / "ui-witness.json").read_text(encoding="utf-8"))
    packet = json.loads((folder / "desktop-packet.json").read_text(encoding="utf-8"))
    result = verify_behavior(plan, witness, packet["session"], packet["streams"])
    counts = event_counts(packet["streams"])
    confirm(packet["identity"]["event_counts"] == counts and packet["summary"]["event_counts"] == counts,
            "Local manifests disagree with the actual records")
    report = {"schema": 1, "result": "PASS", "source": "actual-desktop-recording", **result}
    with (folder / "capture-report.json").open("x", encoding="utf-8") as stream:
        json.dump(report, stream, indent=2)
        stream.write("\n")
    print(f"Verified {result['eventCount']} events and the complete Markdown scenario from the recorder")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
