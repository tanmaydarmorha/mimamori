"""Shared test helpers (uniquely named, so all test folders can run in one pytest process)."""

import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SPIKE = REPO / "spikes" / "gemma-copilot"


def load_json(path: Path):
    return json.loads(path.read_text())
