from __future__ import annotations

import httpx
import pytest
from scoring_fakes import FakeCaseSvc, fake_bank_app
from mimamori_common.config import Settings
from mimamori_common.seed import load_bank_data, load_ref_db, manifest
from mimamori_common.store import open_case_repo, open_ref_repo, reset_memory_stores
from mimamori_scoring.app import create_scoring_app
from mimamori_scoring.config import ScoringConfig

from scoring_testkit import DEMO_NOW, Harness


@pytest.fixture(scope="session")
def bank_data():
    return load_bank_data()


@pytest.fixture(scope="session")
def seed_manifest():
    return manifest()


@pytest.fixture
def settings():
    return Settings(demo_now=DEMO_NOW, store_backend="memory", service_name="scoring")


@pytest.fixture
async def harness(settings, bank_data):
    reset_memory_stores()
    bank = fake_bank_app(settings.now(), bank_data)
    case_svc = FakeCaseSvc()
    case_repo, ref_repo = open_case_repo(settings), open_ref_repo(settings)
    load_ref_db(ref_repo)
    cfg = ScoringConfig(watchlist_ttl_s=0.0, warm_on_start=False)
    app = create_scoring_app(
        settings, cfg,
        bank_http=httpx.AsyncClient(transport=httpx.ASGITransport(app=bank), base_url="http://bank"),
        case_http=httpx.AsyncClient(transport=httpx.ASGITransport(app=case_svc.app), base_url="http://case"),
        case_repo=case_repo, ref_repo=ref_repo, warm_on_start=False,
    )
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://scoring") as client:
        yield Harness(client, app, bank, case_svc, settings, case_repo, ref_repo)
    reset_memory_stores()
