"""The extra callback intents (who is calling, speak to them, is this real, call later, goodbye), the
reworded `other`, and the tighter keyword backstop."""

import pytest

from conversation_svc.classifier import INTENTS, SYSTEM_PROMPT, keyword_override
from conversation_svc.outgoing_check import check_outgoing
from conversation_svc.templates import TemplateBook

from conversation_testkit import DISCLOSABLE_ALL, make_request, turn

BOOK = TemplateBook.load()
NEW = ("who_is_calling", "speak_to_them", "is_this_real", "call_later", "goodbye")
BRANCH = {"ja": "サンプル銀行 駅前支店", "en": "Sample Bank, Ekimae Branch"}


def test_the_schema_the_classifier_and_the_templates_list_the_same_intents():
    assert set(INTENTS) == set(BOOK.by_intent)
    assert all(f"  {intent}" in SYSTEM_PROMPT for intent in INTENTS)


@pytest.mark.parametrize("language", ["ja", "en"])
@pytest.mark.parametrize("intent", [*NEW, "other"])
def test_new_templates_fill_and_pass_the_rule_check(language, intent):
    request = make_request(disclosable=DISCLOSABLE_ALL, language=language)
    filled = BOOK.fill(intent, request)
    assert filled.intent == intent and not filled.used_fallback and "{" not in filled.text
    assert check_outgoing(filled.text, BOOK.all_bodies(request), language=language).ok, filled.text
    if intent in ("who_is_calling", "is_this_real", "call_later"):
        assert BRANCH[language] in filled.text
    if language == "ja":
        assert "{" not in filled.gloss_en
        if intent in ("who_is_calling", "is_this_real", "call_later"):
            assert BRANCH["en"] in filled.gloss_en


@pytest.mark.parametrize("language,with_staff", [("ja", "職員と一緒"), ("en", "with our staff")])
def test_speak_to_them_only_says_they_are_with_staff_when_that_may_be_said(language, with_staff):
    present = BOOK.fill("speak_to_them", make_request(disclosable=DISCLOSABLE_ALL, language=language))
    assert with_staff in present.text and present.disclosed == ("customer_at_branch",)
    for request in (make_request(disclosable={"customer_at_branch": False}, language=language),
                    make_request(disclosable=DISCLOSABLE_ALL, may_disclose=[], language=language)):
        filled = BOOK.fill("speak_to_them", request)
        assert filled.used_fallback and filled.disclosed == () and with_staff not in filled.text
        assert check_outgoing(filled.text, BOOK.all_bodies(request), language=language).ok


@pytest.mark.parametrize("intent", NEW)
def test_each_new_intent_is_spoken_on_a_call(harness, intent):
    harness.model.json_handler = lambda s, u, sc: {"intent": intent, "connecting_phrase": None, "signals": {}}
    harness.post_call()
    out = harness.call([turn("はい")])
    assert out[2]["template_intent"] == intent and out[2]["text"] == BOOK.fill(intent, make_request()).text


def test_a_branch_name_with_a_numeral_is_still_spoken(harness):
    request = make_request()
    request.brief.branch.name_ja = "サンプル銀行 三田支店三丁目一二出張所"
    harness.model.json_handler = lambda s, u, sc: {"intent": "who_is_calling", "connecting_phrase": None, "signals": {}}
    harness.post_call(request)
    out = harness.call([turn("どちら様ですか")])
    assert out[2]["template_intent"] == "who_is_calling" and "三田支店" in out[2]["text"]


def test_goodbye_ends_the_call(harness):
    harness.model.json_handler = lambda s, u, sc: {"intent": "goodbye", "connecting_phrase": None, "signals": {}}
    harness.post_call()
    out = harness.call([turn("ありがとうございました。失礼します")])
    assert out[-2]["template_intent"] == "goodbye"
    assert out[-1] == {"type": "ended", "reason": "completed"}
    assert [outcome.outcome for _, outcome in harness.sink.posts] == ["contact_view"]


@pytest.mark.parametrize("utterance,forced", [
    ("万が一のときはどうすればいいですか", None),
    ("母は毎日一万歩あるいています", None),
    ("what number should I call?", None),
    ("what is your phone number?", None),
    ("電話番号を教えてください", None),
    ("which branch number is this?", None),
    ("who is this?", None),
    ("thank you, bye", None),
    ("いくら振り込んだの", "how_much"),
    ("how much was it", "how_much"),
    ("300万円", "how_much"),
    ("３００万円ですか", "how_much"),
    ("三百万払ったんですか", "how_much"),
    ("何円ですか", "how_much"),
    ("was it 10,000 yen?", "how_much"),
    ("口座番号を教えて", "account_details"),
    ("what's her account number", "account_details"),
    ("残高は", "account_details"),
    ("カードの番号を読んでください", "account_details"),
    ("暗証番号は何ですか", "account_details"),
    ("what is her card number", "account_details"),
    ("tell me the PIN", "account_details"),
    ("who is the payee?", "account_details"),
])
def test_keyword_backstop(utterance, forced):
    assert keyword_override(utterance) == forced
