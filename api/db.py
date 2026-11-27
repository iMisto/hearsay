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
