"""Authored page bodies. Each module exposes ``body(ctx)`` returning ``<main>`` inner HTML."""

from __future__ import annotations

from . import about, buoy, home, science, updates

__all__ = ["home", "buoy", "science", "updates", "about"]
