"""Shared test helpers (uniquely named, so all test folders can run in one pytest process)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

import httpx
from scoring_fakes import FakeCaseSvc
from mimamori_common.config import Settings
from mimamori_common.models import ScoreRequest
from mimamori_common.seed import manifest

DEMO_NOW = manifest()["demo_now"]


@dataclass
class Harness:
    client: httpx.AsyncClient
    app: object
    bank: object
    case_svc: FakeCaseSvc
    settings: Settings
    case_repo: object
    ref_repo: object


def score_body(**kw) -> dict:
    base = dict(
        transfer_id="tr-test-0001", customer_ref="cust-tanaka-0001", account_id="acct-tanaka-0001",
        channel="counter", kind="transfer", amount_jpy=3_000_000, occurred_at=DEMO_NOW,
        payee={"name_kana": "カ）ミライケンセツ", "relation": "same_bank", "account_id": "acct-mule-0001"},
    )
    base.update(kw)
    return ScoreRequest.model_validate(base).model_dump(mode="json")


def parse(ts: str) -> datetime:
    return datetime.fromisoformat(ts)
