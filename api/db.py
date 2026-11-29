"""Database connection and schema."""

import os

import psycopg

from .cards import ROOT
from .models import EMBED_DIM

SCHEMA = f"""
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS cards (
  id        text PRIMARY KEY,
  type      text NOT NULL,
  title     text NOT NULL,
  date      date,
  scope     text[] NOT NULL,
  header    text NOT NULL,
  body      text NOT NULL,
  tsv       tsvector GENERATED ALWAYS AS (to_tsvector('english', header || ' ' || body)) STORED,
  embedding vector({EMBED_DIM}) NOT NULL
);
CREATE INDEX IF NOT EXISTS cards_tsv ON cards USING gin (tsv);

-- The answer to the case. Ingestion copies it from case.yaml, which is not deployed.
CREATE TABLE IF NOT EXISTS solution (
  one             boolean PRIMARY KEY DEFAULT true CHECK (one),
  culprit         text NOT NULL,
  evidence        text[] NOT NULL,
  evidence_needed int NOT NULL,
  epilogue        text NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created     timestamptz NOT NULL DEFAULT now(),
  turns       int NOT NULL DEFAULT 0,
  accusations int NOT NULL DEFAULT 0,
  solved      boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS turns (
  id       bigserial PRIMARY KEY,
  session  uuid NOT NULL REFERENCES sessions ON DELETE CASCADE,
  npc      text NOT NULL,
  question text NOT NULL,
  reply    text NOT NULL,
  outcome  text NOT NULL
);
CREATE INDEX IF NOT EXISTS turns_session ON turns (session, npc, id);

-- Limits for the public demo. Serverless functions keep no memory between requests.
CREATE TABLE IF NOT EXISTS spend (
  day     date PRIMARY KEY,
  dollars numeric NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS ip_turns (
  ip    text NOT NULL,
  hour  timestamptz NOT NULL,
  turns int NOT NULL DEFAULT 0,
  PRIMARY KEY (ip, hour)
);

-- Cards the player has been told. Only these may leave the server or back an accusation.
CREATE TABLE IF NOT EXISTS earned (
  session uuid NOT NULL REFERENCES sessions ON DELETE CASCADE,
  card    text NOT NULL,
  npc     text NOT NULL,
  quote   text NOT NULL,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session, card)
);
"""


def load_env() -> None:
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.startswith("#"):
                key, value = line.split("=", 1)
                os.environ.setdefault(key.strip(), value.strip())


def connect(direct: bool = False) -> psycopg.Connection:
    """`direct` is for ingestion and migrations. The API uses the pooled URL."""
    load_env()
    url = os.environ.get("DATABASE_URL_DIRECT") if direct else None
    url = url or os.environ["DATABASE_URL"]
    # The Neon pooler runs in transaction mode, which cannot keep prepared statements.
    return psycopg.connect(url, prepare_threshold=None)


def vector_literal(v: list[float]) -> str:
    return "[" + ",".join(f"{x:.7g}" for x in v) + "]"
