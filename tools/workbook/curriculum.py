"""The CSV is the curriculum; titles are labels, never identities."""
import csv
import hashlib
import io
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIELDS = ["ID", "Tier", "Data context", "Chapter", "Tags", "Prerequisites", "Time (h)", "Topics"]
TIERS = ["T1 Essentials", "T2 Developer", "T3 Expert"]


def digest(value):
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def parse_csv(data):
    reader = csv.DictReader(io.StringIO(data.decode("utf-8-sig"), newline=""))
    if reader.fieldnames != FIELDS:
        raise ValueError(f"Expected CSV columns {FIELDS}")
    chapters = []
    for row in reader:
        if None in row or any(value is None for value in row.values()):
            raise ValueError("Malformed CSV row")
        if any(not row[key].strip() for key in FIELDS if key != "Prerequisites"):
            raise ValueError(f"Missing curriculum field in chapter {row['ID']}")
        number = int(row["ID"])
        if number < 1 or row["Tier"] not in TIERS:
            raise ValueError(f"Invalid chapter ID or tier: {row['ID']}")
        identifier = f"ch{number:02}"
        topics = []
        for index, raw in enumerate(re.split(r"\s+\|\s+", row["Topics"]), 1):
            if not raw.strip():
                raise ValueError(f"Empty topic in {identifier}")
            source_match = re.search(r"\s*\[Source links:\s*(.*?)\]\s*$", raw, re.S)
            body = raw[:source_match.start()] if source_match else raw
            topics.append({
                "id": f"{identifier}-t{index:02}", "raw": raw,
                "fingerprint": digest(raw),
                "subpoints": [part.strip() for part in body.split(";") if part.strip()],
                "sourceLinks": re.findall(r"https?://[^\s;]+", source_match[1]) if source_match else [],
            })
        hours = float(row["Time (h)"])
        if not 0 < hours < float("inf"):
            raise ValueError(f"Invalid duration for {identifier}")
        chapters.append({
            "id": identifier, "number": number, "tier": row["Tier"],
            "context": row["Data context"], "title": row["Chapter"],
            "tags": [tag.strip() for tag in row["Tags"].split(",") if tag.strip()],
            "prerequisites": [f"ch{int(value.strip()):02}" for value in row["Prerequisites"].split(",") if value.strip()],
            "hours": row["Time (h)"], "topics": topics,
        })
    ids = [chapter["id"] for chapter in chapters]
    if len(set(ids)) != len(ids):
        raise ValueError("Duplicate chapter IDs")
    graph = {chapter["id"]: chapter["prerequisites"] for chapter in chapters}
    visited, visiting = set(), set()

    def visit(identifier):
        if identifier not in graph:
            raise ValueError(f"Unknown prerequisite {identifier}")
        if identifier in visiting:
            raise ValueError(f"Prerequisite cycle at {identifier}")
        if identifier in visited:
            return
        visiting.add(identifier)
        for prerequisite in graph[identifier]:
            visit(prerequisite)
        visiting.remove(identifier)
        visited.add(identifier)

    for identifier in ids:
        visit(identifier)
    return chapters


def load_curriculum(path=None):
    return parse_csv((path or ROOT / "course" / "curriculum.csv").read_bytes())
