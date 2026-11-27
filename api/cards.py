"""The card record and the three parsers that produce it."""

import csv
from dataclasses import dataclass
from datetime import date
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
LORE = ROOT / "lore"

TYPES = {"clipping", "police_report", "letter", "rumor", "bio", "statement", "record", "truth"}

# What a card of each markdown type is called in its header line.
_LABEL = {
    "clipping": "Clipping, Port Ashby Courier",
    "rumor": "Rumor",
    "bio": "About",
    "statement": "Statement",
    "record": "Office record, Pier 9",
    "truth": "Case truth",
}


@dataclass(frozen=True)
class Card:
    id: str
    type: str
    title: str
    date: date | None
    scope: tuple[str, ...]
    body: str
    header: str

    @property
    def text(self) -> str:
        """What is embedded, indexed and reranked."""
        return f"{self.header}\n{self.body}"


def long_date(d: date) -> str:
    # The weekday is computed, never typed, so "Tuesday" in a question can match.
    return f"{d:%A} {d.day} {d:%B %Y}"


def _date(value) -> date | None:
    if value is None or value == "":
        return None
    return value if isinstance(value, date) else date.fromisoformat(str(value))


def parse_markdown(path: Path) -> Card:
    _, front, body = path.read_text(encoding="utf-8").split("---", 2)
    meta = yaml.safe_load(front)
    d = _date(meta.get("date"))
    header = _LABEL.get(meta["type"], meta["type"])
    if d:
        header += f", {long_date(d)}"
    header += f": {meta['title']}"
    return Card(meta["id"], meta["type"], meta["title"], d, tuple(meta["scope"]), body.strip(), header)


def parse_letter(path: Path) -> Card:
    head, body = path.read_text(encoding="utf-8").split("\n\n", 1)
    meta = dict(line.split(": ", 1) for line in head.splitlines())
    d = _date(meta["Date"])
    title = f"{meta['From']} to {meta['To']}"
    header = f"Letter, {long_date(d)}, from {meta['From']} to {meta['To']}"
    scope = tuple(t.strip() for t in meta["Scope"].split(",") if t.strip())
    return Card(path.stem, "letter", title, d, scope, body.strip(), header)


def parse_blotter(path: Path) -> list[Card]:
    cards = []
    with path.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            d = _date(row["date"])
            number = row["id"].removeprefix("blotter-")
            title = f"Blotter entry {number}, {row['officer']}"
            header = f"Police blotter, 9th Precinct, {long_date(d)}, entry {number}, {row['officer']}"
            if row["case_no"] != number:
                header += f", re case {row['case_no']}"
            scope = tuple(t.strip() for t in row["scope"].split(";") if t.strip())
            cards.append(Card(row["id"], "police_report", title, d, scope, row["summary"].strip(), header))
    return cards


def load_archive(lore: Path = LORE) -> list[Card]:
    cards = [parse_markdown(p) for p in sorted(lore.glob("*/*.md"))]
    cards += [parse_letter(p) for p in sorted((lore / "letters").glob("*.txt"))]
    cards += parse_blotter(lore / "blotter.csv")
    return cards


def load_npcs(root: Path = ROOT) -> dict:
    return yaml.safe_load((root / "npcs.yaml").read_text(encoding="utf-8"))


def can_tell(npc: dict, scope) -> bool:
    return bool(set(npc["holds"]) & set(scope))
