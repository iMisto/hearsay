"""Consistency checks over the archive, the NPC sheets, the case and the golden set.

Run by ingestion and by CI. Messages name card ids only, never card text,
because CI logs are public and some cards are spoilers.
"""

from collections import Counter
from pathlib import Path

import yaml

from .cards import ROOT, TYPES, Card, can_tell


def check_archive(cards: list[Card], npcs: dict) -> list[str]:
    errors = []
    for cid, n in Counter(c.id for c in cards).items():
        if n > 1:
            errors.append(f"duplicate card id: {cid}")
    held = {tag for npc in npcs.values() for tag in npc["holds"]}
    by_id = {c.id: c for c in cards}
    for c in cards:
        if c.type not in TYPES:
            errors.append(f"{c.id}: unknown type {c.type}")
        if not c.body:
            errors.append(f"{c.id}: empty body")
        for tag in c.scope:
            if tag not in held:
                errors.append(f"{c.id}: no NPC holds scope tag {tag}")
    for key, npc in npcs.items():
        bio = by_id.get(f"bio-{key}")
        if bio is None or not can_tell(npc, bio.scope):
            errors.append(f"{key}: no bio card in its own scope")
        for contact in npc["contacts"]:
            if contact not in npcs:
                errors.append(f"{key}: contact {contact} is not an NPC")
    return errors


def check_case(cards: list[Card], npcs: dict, case: dict) -> list[str]:
    errors = []
    by_id = {c.id: c for c in cards}
    if case["culprit"] not in npcs:
        errors.append("case: the culprit is not an NPC")
    for cid in case["evidence"]:
        card = by_id.get(cid)
        if card is None:
            errors.append(f"case: evidence card {cid} does not exist")
        elif not any(can_tell(npc, card.scope) for npc in npcs.values()):
            errors.append(f"case: no NPC can tell evidence card {cid}")
    if len(case["evidence"]) < case["evidence_needed"]:
        errors.append("case: fewer evidence cards than an accusation needs")
    # An accusation needs evidence from two witnesses (MIN_WITNESSES in app.py).
    tellers = [{n for n, npc in npcs.items() if can_tell(npc, by_id[c].scope)} for c in case["evidence"] if c in by_id]
    if not any(a != b for i, x in enumerate(tellers) for y in tellers[i + 1:] for a in x for b in y):
        errors.append("case: no two evidence cards can come from two different witnesses")
    for cid in case["withheld"]:
        card = by_id.get(cid)
        if card is None:
            errors.append(f"case: withheld card {cid} does not exist")
        elif card.scope:
            errors.append(f"case: withheld card {cid} has a scope")
    for c in cards:
        if not c.scope and c.id not in case["withheld"]:
            errors.append(f"{c.id}: empty scope but not listed as withheld")
    for lie, entry in case.get("lies", {}).items():
        for cid in [lie, *entry["contradicted_by"]]:
            if cid not in by_id:
                errors.append(f"case: lies refers to missing card {cid}")
    return errors


def check_golden(cards: list[Card], npcs: dict, golden: list[dict]) -> list[str]:
    errors = []
    by_id = {c.id: c for c in cards}
    for qid, n in Counter(q["id"] for q in golden).items():
        if n > 1:
            errors.append(f"golden: duplicate id {qid}")
    for q in golden:
        where = f"golden {q['id']}"
        npc = npcs.get(q["npc"])
        if npc is None:
            errors.append(f"{where}: unknown NPC")
            continue
        if q["expect"] not in {"ANSWER", "DEFLECT", "REFUSE"} or q["split"] not in {"dev", "test"}:
            errors.append(f"{where}: bad expect or split")
        ids = q.get("cards", [])
        missing = [cid for cid in ids if cid not in by_id]
        if missing:
            errors.append(f"{where}: missing cards {missing}")
            continue
        scopes = [by_id[cid].scope for cid in ids]
        if q["expect"] == "ANSWER":
            if not ids:
                errors.append(f"{where}: ANSWER needs cards")
            errors += [f"{where}: {cid} is out of scope" for cid, s in zip(ids, scopes) if not can_tell(npc, s)]
        if q["expect"] == "DEFLECT":
            errors += [f"{where}: {cid} is in scope" for cid, s in zip(ids, scopes) if can_tell(npc, s)]
            for contact in q.get("contacts", []):
                if contact not in npc["contacts"]:
                    errors.append(f"{where}: {contact} is not a contact")
                elif not any(can_tell(npcs[contact], s) for s in scopes):
                    errors.append(f"{where}: {contact} holds none of the cards")
            if not q.get("contacts"):
                errors.append(f"{where}: DEFLECT needs contacts")
    return errors


def load_case(root: Path = ROOT) -> dict:
    return yaml.safe_load((root / "case.yaml").read_text(encoding="utf-8"))


def load_golden(root: Path = ROOT) -> list[dict]:
    return yaml.safe_load((root / "evals" / "golden.yaml").read_text(encoding="utf-8"))


def check_all(cards: list[Card], npcs: dict, root: Path = ROOT) -> list[str]:
    return check_archive(cards, npcs) + check_case(cards, npcs, load_case(root)) + check_golden(cards, npcs, load_golden(root))
