"""The seed must tell the Tanaka story and respect the evaluation date split."""

import statistics
from datetime import date, datetime, timedelta

import jsonschema
from referencing import Registry, Resource

from mimamori_common.config import Settings
from mimamori_common.models import AdvanceWishes
from mimamori_common.schemas import load_schema, schemas_dir
from mimamori_common.seed import EVALUATION_CUTOFF_T, load_all, load_bank_data, manifest, playbooks, seed_dir
from mimamori_common.store import open_case_repo, open_intel_repo, open_ref_repo

DEMO = datetime.fromisoformat(manifest()["demo_now"])


def test_tanaka_history_matches_the_story():
    data = load_bank_data()
    tx = [t for t in data.transactions if t.account_id == "acct-tanaka-0001"]
    assert min(t.booked_at for t in tx).year == 2014 and max(t.booked_at for t in tx) < DEMO
    normal = [t.amount_jpy for t in tx if t.kind == "withdrawal" and t.amount_jpy != 400_000]
    assert statistics.median(normal) == 50_000
    april = [t for t in tx if t.amount_jpy == 400_000]
    assert len(april) == 12 and {t.booked_at.month for t in april} == {4}
    assert not [t for t in tx if t.counterparty_category == "contractor"]  # no contractor payments, ever
    assert max(t.amount_jpy for t in tx if t.booked_at > DEMO - timedelta(days=365)) == 400_000


def test_mule_account_is_new_with_six_prior_payers_from_distinct_customers():
    data = load_bank_data()
    mule = next(a for a in data.accounts if a.account_id == "acct-mule-0001")
    assert (DEMO.date() - date.fromisoformat(mule.opened_on)).days == 4
    assert mule.holder_name_kana == "カ）ミライケンセツ"
    incoming = [t for t in data.transactions if t.account_id == mule.account_id and t.kind == "transfer_in"]
    payers = {t.counterparty_account_id for t in incoming}
    assert len(payers) == 6 and "acct-tanaka-0001" not in payers
    assert all(DEMO - timedelta(days=7) <= t.booked_at <= DEMO for t in incoming)
    assert manifest()["mule"]["distinct_payers_7d_including_pending_tanaka"] == 7
    owners = {a.account_id: a.customer_ref for a in data.accounts}
    assert len({owners[p] for p in payers}) == 6


def test_ordinary_customers_and_referential_integrity():
    data = load_bank_data()
    assert len([c for c in data.customers if c.customer_ref.startswith("cust-0")]) >= 50
    accounts = {a.account_id for a in data.accounts}
    customers = {c.customer_ref for c in data.customers}
    assert all(a.customer_ref in customers for a in data.accounts)
    assert all(t.account_id in accounts for t in data.transactions)
    assert all(t.counterparty_account_id in accounts for t in data.transactions if t.counterparty_account_id)


def test_seeded_wishes_validate_and_load():
    load_all(Settings())
    wishes = open_case_repo().get_active_wishes("cust-tanaka-0001")
    AdvanceWishes.model_validate(wishes)
    assert wishes["cooling_off"]["minimum_hours"] == 4 and wishes["outbound_notice_consent"] is True


def test_seven_slots_with_their_own_victim_mule_and_split_payee():
    data = load_bank_data()
    slots = manifest()["slots"]
    assert [s["slot"] for s in slots] == [1, 2, 3, 4, 5, 6, 7]
    for key in ("story", "customer_ref", "account_id", "payee_account_id", "split_payee_account_id", "trusted_contact_phone_e164"):
        values = [s[key] for s in slots if s[key] is not None]
        assert len(values) == len(set(values)), key
    for ids in ([c.customer_ref for c in data.customers], [a.account_id for a in data.accounts], [t.txn_id for t in data.transactions]):
        assert len(ids) == len(set(ids))
    accounts = {a.account_id: a for a in data.accounts}
    all_payers = [p["account_id"] for s in slots for p in s["mule_prior_payers"]]
    assert len(all_payers) == len(set(all_payers)), "no customer pays two mules"
    excluded = {f"acct-{i:04d}" for i in (5, 8, 12, 19, 26, 33, 40)}
    for s in slots:
        assert s["amount_jpy"] >= 1_000_000
        assert accounts[s["account_id"]].customer_ref == s["customer_ref"]
        assert accounts[s["account_id"]].balance_jpy >= s["amount_jpy"]
        mule = accounts[s["payee_account_id"]]
        assert mule.holder_name_kana == s["payee_name_kana"]
        assert 2 <= (DEMO.date() - date.fromisoformat(mule.opened_on)).days <= 6
        incoming = [t for t in data.transactions if t.account_id == mule.account_id]
        payers = {p["account_id"] for p in s["mule_prior_payers"]}
        assert 5 <= len(payers) <= 6 and payers == {t.counterparty_account_id for t in incoming}
        assert not payers & excluded
        assert all(t.kind == "transfer_in" and DEMO - timedelta(days=7) <= t.booked_at < DEMO.replace(hour=0, minute=0) for t in incoming)
        assert mule.balance_jpy == sum(t.amount_jpy for t in incoming)
        split = accounts[s["split_payee_account_id"]]
        assert split.holder_name_kana == s["split_payee_name_kana"]
        assert (DEMO.date() - date.fromisoformat(split.opened_on)).days >= 365
        assert not [t for t in data.transactions if t.booked_at > DEMO - timedelta(days=7)
                    and split.account_id in (t.account_id, t.counterparty_account_id)]


def test_slot_one_is_the_hero():
    one, hero = manifest()["slots"][0], manifest()["hero"]
    assert (one["customer_ref"], one["account_id"]) == (hero["customer_ref"], hero["account_id"])
    assert (one["amount_jpy"], one["payee_account_id"]) == (hero["transfer"]["amount_jpy"], hero["transfer"]["payee_account_id"])
    assert one["trusted_contact_phone_e164"] == hero["trusted_contact_phone_e164"]
    assert one["mule_prior_payers"] == manifest()["mule"]["prior_payers"]


def test_slot_wishes_exist_for_exactly_the_slots_that_have_them_and_load():
    slots = manifest()["slots"]
    assert [s["slot"] for s in slots if not s["has_wishes"]] == [4]
    files = {p.stem: p for p in (seed_dir() / "case" / "advance-wishes").glob("*.json")}
    assert set(files) == {s["customer_ref"] for s in slots if s["has_wishes"] and s["slot"] != 1}  # slot 1: schema example
    validator = jsonschema.Draft202012Validator(load_schema("advance-wishes.json"), format_checker=jsonschema.FormatChecker())
    load_all(Settings())
    repo = open_case_repo()
    for s in slots:
        wishes = repo.get_active_wishes(s["customer_ref"])
        if not s["has_wishes"]:
            assert wishes is None and s["trusted_contact_phone_e164"] is None
            continue
        validator.validate(wishes)
        AdvanceWishes.model_validate(wishes)
        assert wishes["customer_ref"] == s["customer_ref"]
        assert wishes["trusted_contacts"][0]["phone_e164"] == s["trusted_contact_phone_e164"]


def test_playbooks_respect_the_date_split_and_only_approved_are_served():
    for pb in playbooks():
        assert all(date.fromisoformat(s["published_at"]) < EVALUATION_CUTOFF_T for s in pb["sources"]), pb["id"]
    load_all(Settings())
    repo = open_intel_repo()
    assert {p["id"] for p in repo.list_playbooks("approved")} == {
        "pb.fake_police.safe_account", "pb.relative_in_trouble.callback_collector", "pb.gold_bullion.phone_instructed"}
    assert [p["id"] for p in repo.list_playbooks("pending")] == ["pb.other_scam.fee_sms"]
    assert repo.get_question_bank("general")["status"] == "approved"


def test_pending_playbook_matches_the_schema():
    registry = Registry().with_resources((s["$id"], Resource.from_contents(s)) for s in
                                         (load_schema(p.name) for p in schemas_dir().glob("*.json")))
    validator = jsonschema.Draft202012Validator(load_schema("playbook.json"), registry=registry, format_checker=jsonschema.FormatChecker())
    pending = [p for p in playbooks() if p["status"] == "pending"]
    assert pending and all(not list(validator.iter_errors(p)) for p in pending)


def test_watchlist_snapshot_loads():
    load_all(Settings())
    assert open_ref_repo().get_latest_snapshot()["snapshot_id"] == (DEMO.date() - timedelta(days=1)).isoformat()


def test_watchlist_snapshot_matches_the_model():
    from mimamori_common.models import WatchlistSnapshot
    from mimamori_common.seed import _read

    WatchlistSnapshot.model_validate(_read("ref", "watchlist-snapshot.json"))
