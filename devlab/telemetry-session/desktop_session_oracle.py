"""Independent checks of the scripted Markdown course session."""
from collections import Counter
import hashlib


PLAN = {"schema": 1, "scenario": "markdown-course-edit-close", "participant": "devlab-synthetic-desktop",
        "course": "markdown", "note": "DevLab-Telemetry-Probe.md", "initial": "# Synthetic telemetry probe\n",
        "inserted": "DevLab tracked edit 7c1d\n"}
STREAMS = ("forensic", "research", "episodes", "checkpoints", "errors")
ACTIONS = ["course_started", "note_created", "note_edited", "course_closed"]


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def confirm(condition, reason):
    if not condition:
        raise ValueError(reason)


def only(rows, event, predicate=lambda row: True):
    found = [row for row in rows if row["e"] == event and predicate(row)]
    confirm(len(found) == 1, f"Expected one {event}, found {len(found)}")
    return found[0]


def event_counts(streams):
    return {key: dict(Counter(row["e"] for row in streams[key])) for key in STREAMS}


def verify_behavior(plan, witness, session, streams):
    confirm(plan == PLAN, "Unexpected test scenario")
    initial = PLAN["initial"]
    inserted = PLAN["inserted"]
    final_sha = sha256((initial + inserted).encode())
    confirm(witness == {"schema": 1, "scenario": PLAN["scenario"], "session": session,
                        "actions": ACTIONS, "obsidian": "1.15.1", "initialSha256": sha256(initial.encode()),
                        "finalSha256": final_sha}, "Independent desktop witness differs from the scripted actions")
    confirm(set(streams) == set(STREAMS), "Unexpected stream inventory")
    ids = []
    for kind in STREAMS:
        rows = streams[kind]
        confirm(all(type(row.get("q")) is int and type(row.get("sq")) is int for row in rows), "Invalid event sequence")
        confirm([row["sq"] for row in rows] == list(range(1, len(rows) + 1)), f"Loss or repetition in {kind} sequence")
        series = [row["q"] for row in rows]
        confirm(series == sorted(series), f"Reordered {kind} events")
        ids.extend(series)
    confirm(sorted(ids) == list(range(1, len(ids) + 1)), "A global event ID is missing or repeated")
    confirm(not streams["errors"], "Recorder emitted an error")

    journal, research = streams["forensic"], streams["research"]
    start = only(journal, "session_started")
    course = only(research, "learning_course_started")
    end_course = only(research, "learning_course_closed")
    confirm(course["x"] == {"course_id": PLAN["course"], "restarted": False}
            and end_course["x"] == {"course_id": PLAN["course"]}, "Course identifiers or flags changed")
    note = PLAN["note"]
    created = only(journal, "file_created", lambda row: row.get("x", {}).get("path") == note)
    file_id = created.get("f")
    confirm(type(file_id) is int and file_id > 0, "Created note is missing its stable file ID")
    semantic_create = only(research, "file_created", lambda row: row.get("path") == note)
    confirm(semantic_create.get("f") == file_id and semantic_create.get("src") == [created["q"], created["q"]],
            "Semantic file creation does not point to the source event")
    changed = only(journal, "editor_update", lambda row: row.get("f") == file_id)
    changes = [change for tx in changed["x"]["tr"] for change in tx["ch"]]
    confirm(changes == [{"fb": len(initial), "tb": len(initial), "fa": len(initial),
                         "ta": len(initial) + len(inserted), "del": "", "ins": inserted}],
            "Recorded editor patch differs from the action in Obsidian")
    confirm(changed["x"].get("lb") == len(initial) and changed["x"].get("la") == len(initial) + len(inserted),
            "Editor patch document lengths do not match")
    burst = only(research, "edit_burst_completed", lambda row: row.get("f") == file_id)
    confirm(burst.get("src") == [changed["q"], changed["q"]] and burst["x"].get("inserted_chars") == len(inserted)
            and burst["x"].get("deleted_chars") == 0 and burst["x"].get("operations") == 1,
            "Edit aggregate disagrees with the source transaction")
    baseline = [row for row in streams["checkpoints"] if row["e"] == "file_checkpoint" and row.get("f") == file_id
                and row["q"] < changed["q"] and row.get("x", {}).get("content") == initial]
    confirm(bool(baseline), "No matching note baseline before the recorded edit")
    end = only(journal, "session_ended")
    confirm(end.get("x", {}).get("reason") == "devlab_scripted_session_end", "Unexpected session termination")
    steps = [start, course, created, changed, end_course, end]
    order = [row["q"] for row in steps]
    confirm(order == sorted(order), "Session actions took place out of the scripted order")
    return {"story": [{"event": row["e"], "q": row["q"], "timeMs": row["t"]} for row in steps],
            "fileId": file_id, "expectedFinalSha256": final_sha, "eventCount": len(ids)}
