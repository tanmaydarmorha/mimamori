"""Several approved playbooks share the `other_scam` hypothesis: the card must follow the matched playbook id."""

import pytest
from case_svc_testkit import HERO_SIGNALS

from mimamori_common.llm import FakeClient

PAYEE_SIGNALS = [s for s in HERO_SIGNALS if s["tool"] == "counterpart_graph"]

STORIES = {
    "fake_billing": ("弁護士という人から電話があって、今日中に払わないと訴えると言われました。",
                     [("impersonated_official", "弁護士という人から電話があって"), ("urgency", "今日中に払わないと訴える")],
                     "q.other_scam.billing_call_official"),
    "sns_investment": ("出金には手数料が必要で、枠が限られるから内緒にと言われました。",
                       [("secrecy_instruction", "内緒にと言われました"), ("urgency", "枠が限られる")],
                       "q.other_scam.investment_withdraw_first"),
    "romance": ("荷物が税関で止まっていて明日には送り返されるし、会うまで誰にも言わないでと言われました。",
                [("secrecy_instruction", "会うまで誰にも言わないで"), ("urgency", "明日には送り返される")],
                "q.other_scam.romance_met_in_person"),
    "regulator_impersonation": ("金融庁の人から、保護口座に移すように言われました。",
                                [("impersonated_official", "金融庁の人"), ("safe_account_transfer", "保護口座に移す")],
                                "q.other_scam.regulator_call_back"),
}


def output(slug: str, matched: str | None) -> dict:
    _text, indicators, question_id = STORIES[slug]
    return {"indicators": [{"type": t, "turn_id": "c1", "quote": q} for t, q in indicators],
            "cover_story": {"stated_reason": None, "consistent_with_history": "no", "matches_playbook": matched},
            "leading_hypothesis": "other_scam", "next_question_id": question_id, "rationale_en": "The story fits the playbook."}


def card_for(make_env, slug: str, matched: str | None) -> tuple:
    env = make_env(copilot=FakeClient(json=[output(slug, matched)]))
    case_id = env.open_case(signals=PAYEE_SIGNALS)
    return env, env.turn(case_id, STORIES[slug][0])["card"]


@pytest.mark.parametrize("slug", STORIES)
def test_card_shows_the_matched_storys_playbook_question_and_hold_line(make_env, slug):
    env, card = card_for(make_env, slug, f"pb.other_scam.{slug}")
    pb = next(p for p in env.deps.intel.list_playbooks("approved") if p["id"] == f"pb.other_scam.{slug}")
    assert card["next_question"]["question_id"] in {q["id"] for q in pb["question_bank"]["questions"]}
    assert next(h for h in card["hypotheses"] if h["name"] == "other_scam")["playbook_id"] == pb["id"]
    assert card["risk"]["pause_recommended"] and card["risk"]["hold_line_id"] == f"h.other_scam.{slug}"
    prompt = env.copilot.calls[0].user
    assert all(q["id"] in prompt for q in pb["question_bank"]["questions"])


def test_without_a_matched_playbook_no_storys_playbook_or_hold_line_is_guessed(make_env):
    _env, card = card_for(make_env, "romance", None)
    assert next(h for h in card["hypotheses"] if h["name"] == "other_scam")["playbook_id"] is None
    assert card["risk"]["hold_line_id"] == "h.general.protect"
