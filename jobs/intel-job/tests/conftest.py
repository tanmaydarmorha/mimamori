from __future__ import annotations

import pytest

from mimamori_common.llm import FakeClient
from mimamori_common.store import InMemoryStore, IntelRepo

from intel_testkit import handler


@pytest.fixture
def client() -> FakeClient:
    return FakeClient(json_handler=handler)


@pytest.fixture
def store() -> InMemoryStore:
    return InMemoryStore()


@pytest.fixture
def repo(store) -> IntelRepo:
    return IntelRepo(store)
