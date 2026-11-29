from __future__ import annotations

import os
from contextlib import ExitStack
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from mimamori_common.config import Settings
from mimamori_common.llm import FakeClient
from mimamori_common.store import reset_memory_stores

from case_svc.app import create_case_app
from case_svc.config import SvcConfig
from case_svc.deps import build_deps

from case_svc_fakes import FakeBank, FakeConversation, FakeScoring, compute_baseline

from case_svc_testkit import DEMO_NOW, Env, scripted_investigator


@pytest.fixture(autouse=True)
def _clean_env(monkeypatch):
    for key in list(os.environ):
        if key.startswith(("MIMAMORI_", "OLLAMA_", "CORE_BANK", "SCORING_", "CASE_SVC", "CONVERSATION_SVC")):
            monkeypatch.delenv(key, raising=False)
    reset_memory_stores()
    yield
    reset_memory_stores()


@pytest.fixture
def make_env():
    stack = ExitStack()

    def make(copilot: FakeClient | None = None, investigator: FakeClient | None = None, svc: dict | None = None,
             conv_fail: bool = False, baselines: bool = True) -> Env:
        settings = replace(Settings.from_env(), demo_now=DEMO_NOW, service_name="case-svc", copilot_backend="fake")
        bank = FakeBank(settings.now())
        conv, scoring = FakeConversation(fail=conv_fail), FakeScoring(bank)
        cfg = SvcConfig(**{"investigation_inline": True, "case_code": "4821", **(svc or {})})
        model = copilot or FakeClient()
        inv = investigator or scripted_investigator()
        deps = build_deps(settings, cfg, copilot=model, investigator=inv, core_transport=bank.transport,
                          scoring_transport=scoring.transport, conversation_transport=conv.transport)
        client = stack.enter_context(TestClient(create_case_app(deps)))  # lifespan seeds the in-memory stores
        if baselines:
            for ref in ("cust-tanaka-0001", "cust-0005", "cust-0008", "cust-0010"):
                deps.store.repo.put_baseline(ref, compute_baseline(bank, ref).model_dump(mode="json"))
        return Env(client, deps, bank, conv, scoring, model, inv)

    yield make
    stack.close()
