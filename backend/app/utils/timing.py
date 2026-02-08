"""Timing utilities for latency measurement."""

from __future__ import annotations

import time
from contextlib import contextmanager
from dataclasses import dataclass, field


@dataclass
class Timer:
    """Simple elapsed‑time tracker."""

    _start: float = field(default_factory=time.perf_counter, init=False)

    @property
    def elapsed_ms(self) -> int:
        return int((time.perf_counter() - self._start) * 1000)


@contextmanager
def timed():
    """Context manager that yields a Timer and records elapsed time on exit."""
    t = Timer()
    yield t
    # elapsed_ms is computed on access, nothing to finalize
