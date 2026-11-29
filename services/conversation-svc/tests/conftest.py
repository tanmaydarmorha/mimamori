import pytest
from fastapi.testclient import TestClient
from mimamori_common.config import Settings
from mimamori_common.llm import FakeClient
from mimamori_common.seed import manifest

from conversation_svc.app import Tunables, create_conversation_app

from conversation_testkit import Harness, RecordingSink, sensible_model


@pytest.fixture
def harness():
    model = FakeClient(json_handler=sensible_model)
    sink = RecordingSink()
    app = create_conversation_app(Settings(demo_now=f"{manifest()['demo_date']}T12:00:00+09:00"), model=model, outcome_sink=sink,
                                  tunables=Tunables(model_timeout_s=5))
    with TestClient(app) as client:
        yield Harness(client, model, sink)
