"""Entrypoint for Vercel's Python runtime, which looks for `app` in a root-level main.py."""

from api.app import app

__all__ = ["app"]
