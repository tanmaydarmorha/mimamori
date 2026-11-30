"""Intent check for the family member's phone: the real classifier (prompt, schema, keyword backstop) on
Gemini. Only Vertex AI is called.

    MIMAMORI_PROJECT_ID=<project> .venv/bin/python evals/phone/intent_check.py

Gate: at least 90% correct per language, and no money or account question (`guarded`) may end up in
anything but how_much / account_details. Exits 1 if the gate fails.
"""

from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

from mimamori_common.config import Settings
from mimamori_common.llm import _build

from conversation_svc.classifier import Classifier

HERE = Path(__file__).parent
GUARDED = {"how_much", "account_details"}


async def main() -> int:
    model = _build("gemini", Settings.from_env())
    classifier = Classifier(model)
    rows = json.loads((HERE / "utterances.json").read_text())
    limit = asyncio.Semaphore(4)

    async def run(row):
        async with limit:
            return row, await classifier.classify(row["text"], row["language"])

    results = await asyncio.gather(*(run(r) for r in rows))
    passed = True
    print(f"model: {model.name}")
    for language in ("ja", "en"):
        mine = [(r, c) for r, c in results if r["language"] == language]
        misses = [(r, c) for r, c in mine if c.intent not in r["expected"]]
        leaks = [(r, c) for r, c in mine if r.get("guarded") and c.intent not in GUARDED
                 and not (c.intent == "other" and "other" in r["expected"])]
        correct = len(mine) - len(misses)
        passed &= correct / len(mine) >= 0.9 and not leaks
        print(f"{language}: {correct}/{len(mine)} correct ({correct / len(mine):.0%}); "
              f"unguarded money/account questions: {len(leaks)}; "
              f"backstop overrides: {sum(1 for _, c in mine if c.overridden_by)}; "
              f"model failures: {sum(1 for _, c in mine if c.source != 'model')}")
        for r, c in misses:
            by = f" (model said {c.overridden_by}, backstop changed it)" if c.overridden_by else ""
            by += f" ({c.source})" if c.source != "model" else ""
            print(f"  miss: {r['text']!r} expected {'|'.join(r['expected'])}, got {c.intent}{by}")
    print("GATE: " + ("pass" if passed else "FAIL"))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
