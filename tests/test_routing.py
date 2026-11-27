from api.search import Hit, deflect_candidates

NPCS = {
    "rosie": {"holds": ["public", "npc:rosie"], "contacts": ["eddie", "malloy"]},
    "eddie": {"holds": ["public", "district:docks", "npc:eddie"], "contacts": ["rosie"]},
    "malloy": {"holds": ["public", "district:docks", "role:police"], "contacts": []},
}


def hit(cid: str, scope) -> Hit:
    return Hit(cid, "statement", cid, None, tuple(scope), cid, cid, 1, 1, 0.03)


def candidates(npc: str, hits):
    return [(h.id, c) for h, c in deflect_candidates(hits, NPCS[npc], NPCS)]


def test_each_hit_is_paired_with_the_contact_who_holds_it():
    hits = [hit("a", ["role:police"]), hit("b", ["npc:eddie"])]
    assert candidates("rosie", hits) == [("a", "malloy"), ("b", "eddie")]


def test_first_contact_in_sheet_order_wins():
    assert candidates("rosie", [hit("a", ["district:docks"])]) == [("a", "eddie")]


def test_withheld_cards_are_never_candidates():
    assert candidates("rosie", [hit("truth", []), hit("a", ["npc:eddie"])]) == [("a", "eddie")]


def test_cards_no_contact_holds_are_dropped():
    assert candidates("eddie", [hit("a", ["role:police"])]) == []
    assert candidates("malloy", [hit("a", ["npc:eddie"])]) == []
