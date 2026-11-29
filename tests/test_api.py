"""The game routes, against the real database and a scripted stand-in for Claude.

Skipped without DATABASE_URL. The database must already be ingested.
"""

import json
import os
import uuid
from types import SimpleNamespace

import pytest

from api.db import load_env

load_env()
if not os.environ.get("DATABASE_URL"):
    pytest.skip("needs DATABASE_URL", allow_module_level=True)

from fastapi.testclient import TestClient  # noqa: E402

from api import app as api  # noqa: E402
from api.cards import can_tell, load_archive  # noqa: E402

ARCHIVE = {c.body: c for c in load_archive()}


class FakeClaude:
    """Answers by role: the rewrite, the router, or the witness. Keeps every request it was sent."""

    def __init__(self, answer: str, cite: bool = False, record: int = 0):
        self.answer, self.cite, self.record, self.calls = answer, cite, record, []
        self.messages = self

    def _message(self, kwargs):
        self.calls.append(kwargs)
        system = kwargs["system"]
        if system.startswith("You turn a question"):
            text, citations = "pier gate midnight", []
        elif system.startswith("You match"):
            text, citations = json.dumps({"record": self.record}), []
        elif "may know" in system:
            text, citations = "Ask around.", []
        else:
            docs = [b for b in kwargs["messages"][-1]["content"] if b["type"] == "document"]
            text = self.answer
            citations = [SimpleNamespace(document_index=0, cited_text=docs[0]["source"]["data"][:20])] if self.cite else []
        return SimpleNamespace(content=[SimpleNamespace(type="text", text=text, citations=citations)],
                               usage=SimpleNamespace(input_tokens=1, output_tokens=1))

    def create(self, **kwargs):
        return self._message(kwargs)

    def stream(self, **kwargs):
        message = self._message(kwargs)
        text = message.content[0].text
        return _Stream(SimpleNamespace(text_stream=[text[i:i + 3] for i in range(0, len(text), 3)],
                                       get_final_message=lambda: message))


class _Stream:
    def __init__(self, inner):
        self.inner = inner

    def __enter__(self):
        return self.inner

    def __exit__(self, *exc):
        return False


@pytest.fixture
def play(monkeypatch):
    """play(claude) -> (client, headers, talk) for a new session."""
    def start(claude):
        monkeypatch.setattr(api, "_client", lambda: claude)
        client = TestClient(api.app)
        # A fresh address per test, so the per-IP limit never carries over between runs.
        headers = {"X-Session-Id": client.post("/sessions").json()["session"], "X-Forwarded-For": f"test-{uuid.uuid4()}"}

        def talk(npc, question):
            response = client.post(f"/npcs/{npc}/talk", json={"question": question}, headers=headers)
            assert response.status_code == 200
            events = [block.split("\n", 1) for block in response.text.strip().split("\n\n")]
            return [(name.removeprefix("event: "), json.loads(data.removeprefix("data: "))) for name, data in events]

        return client, headers, talk
    return start


def said(events) -> str:
    text = ""
    for name, data in events:
        text = "" if name == "reset" else text + data["text"] if name == "delta" else text
    return text


def test_a_session_is_required(play):
    client, _, _ = play(FakeClaude("Evening."))
    assert client.post("/npcs/rosie/talk", json={"question": "hello"}).status_code == 422
    stranger = {"X-Session-Id": "00000000-0000-0000-0000-000000000000"}
    assert client.post("/npcs/rosie/talk", json={"question": "hello"}, headers=stranger).status_code == 404
    assert client.get("/notebook", headers=stranger).status_code == 404


def test_a_question_has_a_length_limit(play):
    client, headers, _ = play(FakeClaude("Evening."))
    assert client.post("/npcs/rosie/talk", json={"question": "x" * 301}, headers=headers).status_code == 422


def test_a_cited_answer_files_its_card_for_this_session_only(play):
    client, headers, talk = play(FakeClaude("He left at eleven, hon.", cite=True))
    events = talk("rosie", "When did Walter leave on Tuesday?")
    assert said(events) == "He left at eleven, hon."
    done = events[-1][1]
    assert done["outcome"] == "answer" and done["turns_left"] == api.MAX_TURNS - 1
    [card] = [c for name, data in events if name == "citations" for c in data["cards"]]

    assert [c["id"] for c in client.get("/notebook", headers=headers).json()["cards"]] == [card["id"]]
    assert client.get(f"/cards/{card['id']}", headers=headers).json()["npc"] == "rosie"

    other = {"X-Session-Id": client.post("/sessions").json()["session"]}
    assert client.get(f"/cards/{card['id']}", headers=other).status_code == 404
    assert client.get("/notebook", headers=other).json()["cards"] == []


def test_small_talk_files_nothing(play):
    client, headers, talk = play(FakeClaude("Evening, hon."))
    events = talk("rosie", "Hello")
    assert events[-1][1]["outcome"] == "refuse" and said(events) == "Evening, hon."
    assert client.get("/notebook", headers=headers).json()["cards"] == []


def test_no_answer_never_reaches_the_player(play):
    client, headers, talk = play(FakeClaude("NO_ANSWER"))
    events = talk("rosie", "What is the mayor's middle name?")
    assert events[-1][1]["outcome"] == "refuse" and events[-1][1]["steps"]["retry"]
    assert said(events) in api.NPCS["rosie"]["canned_refusals"]
    assert "NO" not in "".join(data["text"] for name, data in events if name == "delta")


def test_a_deflection_names_a_contact(play):
    _, _, talk = play(FakeClaude("NO_ANSWER", record=1))
    done = talk("ida", "Who locked the pier gate at midnight?")[-1][1]
    assert done["outcome"] == "deflect" and done["contact"]["id"] in api.NPCS["ida"]["contacts"]


def test_claude_is_sent_only_what_the_witness_will_tell(play):
    claude = FakeClaude("NO_ANSWER", record=1)
    _, _, talk = play(claude)
    talk("ida", "Who locked the pier gate at midnight, and who killed Walter Halvorsen?")
    sent_to_router = ""
    for call in claude.calls:
        content = call["messages"][-1]["content"]
        if isinstance(content, str):
            sent_to_router += content
            continue
        for block in content:
            if block["type"] == "document":
                assert can_tell(api.NPCS["ida"], ARCHIVE[block["source"]["data"]].scope), block["title"]
    assert "Record 1:" in sent_to_router
    for withheld in (c for c in ARCHIVE.values() if not c.scope):
        assert withheld.body[:60] not in json.dumps([c["messages"] for c in claude.calls])


@pytest.mark.parametrize("limit", ["IP_TURNS_PER_HOUR", "SPEND_CAP"])
def test_past_a_limit_the_witness_refuses_without_calling_claude(play, monkeypatch, limit):
    claude = FakeClaude("He left at eleven, hon.", cite=True)
    client, headers, talk = play(claude)
    monkeypatch.setattr(api, limit, 0)
    events = talk("rosie", "When did Walter leave on Tuesday?")
    assert events[-1][1] == {"outcome": "refuse", "limit": True, "turns_left": api.MAX_TURNS}
    assert said(events) in api.NPCS["rosie"]["canned_refusals"] and claude.calls == []
    assert client.get("/notebook", headers=headers).json()["cards"] == []


def test_an_accusation_takes_only_earned_cards(play):
    client, headers, talk = play(FakeClaude("He left at eleven, hon.", cite=True))
    assert client.post("/accuse", json={"suspect": "rosie", "evidence": ["truth-1"]}, headers=headers).status_code == 400
    events = talk("rosie", "When did Walter leave on Tuesday?")
    [card] = [c for name, data in events if name == "citations" for c in data["cards"]]
    # One card is never enough (two must be evidence), so every suspect fails here.
    for left, suspect in zip((2, 1, 0), ("rosie", "vince", "gus"), strict=True):
        verdict = client.post("/accuse", json={"suspect": suspect, "evidence": [card["id"]]}, headers=headers).json()
        assert verdict == {"correct": False, "accusations_left": left, "epilogue": None}
    assert client.post("/accuse", json={"suspect": "rosie", "evidence": [card["id"]]}, headers=headers).status_code == 409


def test_proof_needs_two_witnesses():
    proof = {"a", "b", "c"}
    assert api.is_proof({"a": "ida", "b": "rosie"}, proof, 2)
    assert not api.is_proof({"a": "malloy", "b": "malloy"}, proof, 2)
    assert not api.is_proof({"a": "ida", "x": "rosie"}, proof, 2)
