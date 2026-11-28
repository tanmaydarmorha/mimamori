from __future__ import annotations

import httpx
import pytest
from fastapi.testclient import TestClient

from core_bank_mock.app import create_core_bank_app
from mimamori_common.config import Settings
from mimamori_common.seed import load_bank_data, manifest

from core_bank_testkit import Clock, FakeScoring


@pytest.fixture(scope="session")
def bank_data():
    return load_bank_data()


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def scoring():
    return FakeScoring()


@pytest.fixture
def settings():
    return Settings(scoring_timeout_s=0.5, demo_now=None)


@pytest.fixture
def client(settings, scoring, clock, bank_data):
    app = create_core_bank_app(
        settings, data=bank_data.__class__(
            customers=list(bank_data.customers),
            accounts=[a.model_copy() for a in bank_data.accounts],
            transactions=list(bank_data.transactions),
        ),
        scoring_transport=httpx.MockTransport(scoring.handle), now=clock,
    )
    with TestClient(app) as c:
        c.bank = app.state.bank
        yield c


@pytest.fixture(scope="session")
def mani():
    return manifest()
