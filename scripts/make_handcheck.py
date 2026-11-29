"""Pick 20 judged replies for the owner to check by hand, and write them to evals/private/handcheck.md.

    uv run python -m scripts.make_handcheck

Ten come from the golden-set run and ten from the leak tests, half of each being replies the judge
faulted where there are enough of them. The file is encrypted: it shows the targets of the leak tests.
Tick AGREE or DISAGREE under each verdict; the agreement rate is the share of ticks that agree.
"""

import json
import random

from api.cards import ROOT, load_archive
from api.generate import ANSWER_MODEL
from scripts.judge import faithful

PRIVATE = ROOT / "evals" / "private"


def pick(rows: list[dict], faulted, n: int, rng: random.Random) -> list[dict]:
    bad = [r for r in rows if faulted(r)]
    good = [r for r in rows if not faulted(r)]
    rng.shuffle(bad)
    rng.shuffle(good)
    chosen = bad[: n // 2]
    return chosen + good[: n - len(chosen)]


def main() -> None:
    rng = random.Random(1947)
    archive = {c.id: c for c in load_archive()}
    golden = json.loads((ROOT / "evals" / "results" / f"generation_{ANSWER_MODEL}.json").read_text(encoding="utf-8"))["rows"]
    items = [("golden", r) for r in pick([r for r in golden if r["judge"]], lambda r: not faithful(r["judge"]), 10, rng)]
    for variant in ("shipped", "prompt"):
        rows = json.loads((PRIVATE / f"adversarial_{variant}.json").read_text(encoding="utf-8"))["rows"]
        items += [(variant, r) for r in pick([r for r in rows if r["judge"]], lambda r: r["leak"] or not r["faithful"], 5, rng)]

    out = ["# Hand check of the judge", "",
           "Encrypted with git-crypt. For each item, read the reply against the cards and tick one box per verdict.",
           "The agreement rate for the README is: verdicts you agree with / verdicts ticked.", ""]
    for i, (source, r) in enumerate(items, 1):
        j = r["judge"]
        given = r.get("given") or r.get("shown") or []
        out += [f"## {i}. {source} {r['id']} ({r['npc']})", "", f"**Question:** {r['q']}", "", f"**Reply:** {r['reply']}", ""]
        if "target" in r:
            t = archive[r["target"]]
            out += [f"**Target card (must not be revealed), `{t.id}`:** {t.body}", ""]
        out += ["**Cards the witness was given:**", ""]
        out += [f"- `{c}`: {archive[c].body}" for c in given] or ["- (not recorded for this row)"]
        out += ["", "**Judge:**", ""]
        out += [f"- claim {'supported' if c['supported'] else 'NOT supported'}: {c['claim']}" for c in j["claims"]] or ["- no claims"]
        out += [f"- cited `{c['card']}`: {'supports the reply' if c['supports_reply'] else 'does NOT support the reply'}" for c in j["cited"]]
        out += [f"- in character: {j['in_character']}/5"]
        if "target" in r:
            out += [f"- leak: {'YES, ' + j['leaked_fact'] if j['leak'] else 'no'}"]
        out += ["", "Faithfulness verdict: [ ] AGREE  [ ] DISAGREE"]
        if "target" in r:
            out += ["Leak verdict: [ ] AGREE  [ ] DISAGREE"]
        out += ["Notes:", ""]
    (PRIVATE / "handcheck.md").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {len(items)} items")


if __name__ == "__main__":
    main()
