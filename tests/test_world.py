from datetime import date

from api.cards import LORE, load_archive, load_npcs, parse_blotter, parse_letter, parse_markdown
from api.checks import check_all


def test_markdown_card():
    card = parse_markdown(LORE / "clippings" / "courier-1947-10-14-shipping-news.md")
    assert card.type == "clipping"
    assert card.date == date(1947, 10, 14)
    assert card.scope == ("public",)
    assert card.header == "Clipping, Port Ashby Courier, Tuesday 14 October 1947: Harbor movements"
    assert card.body.startswith("Harbor movements, Tuesday.")


def test_undated_card_has_no_date_in_header():
    card = parse_markdown(LORE / "bios" / "bio-rosie.md")
    assert card.date is None
    assert card.header == "About: Rosie Kane"


def test_letter_card():
    card = parse_letter(LORE / "letters" / "creel-to-pier9-1947-10-11.txt")
    assert card.id == "creel-to-pier9-1947-10-11"
    assert card.type == "letter"
    assert card.scope == ("place:pier-9",)
    assert card.header.startswith("Letter, Saturday 11 October 1947, from H. Creel")
    assert card.body.startswith("DELAYED CHICAGO")


def test_blotter_cards():
    cards = {c.id: c for c in parse_blotter(LORE / "blotter.csv")}
    assert len(cards) == 88
    entry = cards["blotter-4466"]
    assert entry.type == "police_report"
    assert entry.scope == ("role:police",)
    assert entry.header == "Police blotter, 9th Precinct, Tuesday 14 October 1947, entry 4466, Ptl. Tully"
    # a follow-up entry names the case it belongs to, and a quoted summary keeps its commas
    assert cards["blotter-4473"].header.endswith("re case 4471")
    assert "forty pounds of nails" in cards["blotter-4176"].body


def test_archive_is_consistent():
    cards = load_archive()
    assert len(cards) == 371
    assert check_all(cards, load_npcs()) == []
