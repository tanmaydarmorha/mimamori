"""Generate the synthetic core-banking seed data (deterministic: same output every run).

    python seed/generate.py          # rewrites seed/bank/*.json and seed/manifest.json

Synthetic only: invented names, invented account IDs, reserved-style phone numbers. Balances are
set per account and are not reconciled with the transaction history. The demo date is
2026-12-04 (Friday); every recent date is an offset from it (the mule account opened four days earlier).

The demo has seven slots (`SLOTS`), each with its own victim, mule and split payee, so that several
people can run it without a reset. Slot 1 is the Tanaka hero.
"""

from __future__ import annotations

import json
import random
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "bank"
WISHES_OUT = HERE / "case" / "advance-wishes"
EXAMPLES = HERE.parent / "schemas" / "examples"
JST = timezone(timedelta(hours=9))
DEMO_DATE = date(2026, 12, 4)
BRANCH = "サンプル銀行 駅前支店"
rng = random.Random(20261013)

SURNAMES = [("佐々木", "ササキ"), ("高橋", "タカハシ"), ("渡辺", "ワタナベ"), ("伊藤", "イトウ"), ("山本", "ヤマモト"), ("中村", "ナカムラ"),
            ("小林", "コバヤシ"), ("加藤", "カトウ"), ("吉田", "ヨシダ"), ("山田", "ヤマダ"), ("松本", "マツモト"), ("井上", "イノウエ"),
            ("木村", "キムラ"), ("林", "ハヤシ"), ("斎藤", "サイトウ"), ("清水", "シミズ"), ("山口", "ヤマグチ"), ("池田", "イケダ"),
            ("橋本", "ハシモト"), ("阿部", "アベ"), ("石川", "イシカワ"), ("前田", "マエダ"), ("藤田", "フジタ"), ("岡田", "オカダ")]
GIVEN = [("和子", "カズコ"), ("幸子", "サチコ"), ("正雄", "マサオ"), ("清", "キヨシ"), ("洋子", "ヨウコ"), ("博", "ヒロシ"), ("静江", "シズエ"),
         ("健一", "ケンイチ"), ("明美", "アケミ"), ("茂", "シゲル"), ("美代子", "ミヨコ"), ("勇", "イサム"), ("久美子", "クミコ"), ("実", "ミノル"),
         ("節子", "セツコ"), ("隆", "タカシ"), ("真理", "マリ"), ("拓也", "タクヤ"), ("由美", "ユミ"), ("大輔", "ダイスケ")]

customers, accounts, txns = [], [], []
txn_counter = 0


def add_customer(ref, ja, kana, tenure, account_id, opened_on, balance, holder_kana=None):
    customers.append({"customer_ref": ref, "display_name_ja": ja, "display_name_kana": kana, "tenure_years": tenure, "branch_name_ja": BRANCH})
    accounts.append({"account_id": account_id, "customer_ref": ref, "holder_name_kana": holder_kana or kana, "branch_name_ja": BRANCH,
                     "opened_on": opened_on.isoformat(), "balance_jpy": balance, "status": "active"})


def add_txn(account_id, when, kind, amount, channel, cp_account=None, cp_name=None, cp_cat=None, memo=None):
    global txn_counter
    txn_counter += 1
    txns.append({"txn_id": f"txn-{txn_counter:06d}", "account_id": account_id, "booked_at": when.isoformat(), "kind": kind,
                 "amount_jpy": amount, "channel": channel, "counterparty_account_id": cp_account, "counterparty_name_kana": cp_name,
                 "counterparty_category": cp_cat, "memo": memo})


def at(day: date, hour=None):
    return datetime(day.year, day.month, day.day, hour if hour is not None else rng.randint(9, 15), rng.randint(0, 59), tzinfo=JST)


def months(start: date, end: date):
    y, m = start.year, start.month
    while date(y, m, 1) <= end:
        yield y, m
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)


def clamp_day(y, m, d):
    return date(y, m, min(d, 28))


# ----------------------------------------------------------------------------- Tanaka Keiko (hero)
TANAKA, TANAKA_ACCT = "cust-tanaka-0001", "acct-tanaka-0001"
add_customer(TANAKA, "田中 圭子", "タナカ ケイコ", 12, TANAKA_ACCT, date(2014, 10, 1), 7_420_000)
for y, m in months(date(2014, 10, 1), DEMO_DATE.replace(day=1)):
    if date(y, m, 1) > DEMO_DATE - timedelta(days=1):
        break
    if m in (2, 4, 6, 8, 10, 12) and clamp_day(y, m, 15) < DEMO_DATE:
        add_txn(TANAKA_ACCT, at(clamp_day(y, m, 15), 9), "deposit", 310_000, "system", cp_name="コウセイネンキン", cp_cat="pension")
    d = clamp_day(y, m, rng.randint(3, 25))
    if d < DEMO_DATE:
        add_txn(TANAKA_ACCT, at(d), "withdrawal", rng.choice([40_000, 50_000, 50_000, 50_000, 60_000]), rng.choice(["atm", "atm", "atm", "counter"]))
    d = clamp_day(y, m, 27)
    if d < DEMO_DATE:
        add_txn(TANAKA_ACCT, at(d, 9), "direct_debit", rng.randint(14, 22) * 1000, "system", cp_name="デンキ ガス スイドウ", cp_cat="utilities")
    if m == 4 and clamp_day(y, m, 10) < DEMO_DATE and y >= 2015:
        add_txn(TANAKA_ACCT, at(clamp_day(y, m, 10), 10), "withdrawal", 400_000, "counter")  # annual April school fee (seasonal)
    if m == 12 and y < 2026:
        add_txn(TANAKA_ACCT, at(clamp_day(y, m, 26)), "transfer_out", 50_000, "counter", cp_name="タナカ ユキ", cp_cat="individual", memo="お年玉")

# ----------------------------------------------------------------------------- company payees (older accounts)
COMPANIES = [("cust-co-0001", "株式会社サクラ工務店", "カ）サクラコウムテン", "acct-co-0001", date(2016, 4, 1), "contractor"),
             ("cust-co-0002", "株式会社ミドリモータース", "カ）ミドリモータース", "acct-co-0002", date(2012, 9, 1), "retailer"),
             ("cust-co-0003", "有限会社ヤマト食品", "ユ）ヤマトショクヒン", "acct-co-0003", date(2009, 6, 1), "retailer")]
for ref, ja, kana, acct, opened, _cat in COMPANIES:
    add_customer(ref, ja, kana, DEMO_DATE.year - opened.year, acct, opened, rng.randint(5, 40) * 1_000_000)

# ----------------------------------------------------------------------------- ordinary customers
ORDINARY = []
used = set()
while len(ORDINARY) < 56:
    s, g = rng.choice(SURNAMES), rng.choice(GIVEN)
    if (s[0], g[0]) in used or s[0] == "田中":
        continue
    used.add((s[0], g[0]))
    ORDINARY.append((f"cust-{len(ORDINARY) + 1:04d}", f"{s[0]} {g[0]}", f"{s[1]} {g[1]}"))

HISTORY_START = date(DEMO_DATE.year - 3, DEMO_DATE.month, 1)
contractor_customers = {5, 12, 19, 26, 33, 40}  # a genuine contractor payment in their history
for i, (ref, ja, kana) in enumerate(ORDINARY, start=1):
    acct = f"acct-{i:04d}"
    tenure = rng.randint(4, 22)
    add_customer(ref, ja, kana, tenure, acct, date(DEMO_DATE.year - tenure, rng.randint(1, 12), 1), rng.randint(8, 150) * 100_000)
    monthly = rng.choice([30_000, 50_000, 80_000, 100_000, 150_000, 200_000])
    income = rng.choice([220_000, 260_000, 310_000, 380_000, 150_000])
    rent = rng.choice([0, 0, 62_000, 78_000, 95_000])
    insurance_month = rng.randint(1, 12)
    if i == 8:  # car_for_grandchild: its premise is a customer who normally withdraws little. Set, not left to the draw.
        monthly, income = 30_000, 310_000
        accounts[-1]["balance_jpy"] = 7_900_000
    for y, m in months(HISTORY_START, DEMO_DATE):
        if clamp_day(y, m, 25) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 25), 8), "deposit", income, "system", cp_name="カ）ホウジン キュウヨ", cp_cat="salary")
        d = clamp_day(y, m, rng.randint(3, 22))
        if d < DEMO_DATE:
            add_txn(acct, at(d), "withdrawal", int(monthly * rng.choice([0.8, 1.0, 1.0, 1.2])), rng.choice(["atm", "atm", "app", "counter"]))
        if clamp_day(y, m, 27) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 27), 9), "direct_debit", rng.randint(9, 25) * 1000, "system", cp_name="デンキ ガス スイドウ", cp_cat="utilities")
        if rent and clamp_day(y, m, 1) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 1), 9), "transfer_out", rent, "app", cp_name="ウチダ フドウサン", cp_cat="landlord", memo="家賃")
        if m == insurance_month and clamp_day(y, m, 15) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 15), 9), "direct_debit", rng.choice([84_000, 120_000, 96_000]), "system", cp_name="セイメイホケン", cp_cat="insurance")
    if i in contractor_customers:
        add_txn(acct, at(date(2025, rng.randint(3, 9), rng.randint(2, 20))), "transfer_out", rng.choice([300_000, 450_000, 800_000]), "counter",
                "acct-co-0001", "カ）サクラコウムテン", "contractor", "工事代金")

# ----------------------------------------------------------------------------- the mule and its payers
def add_mule_payments(mule_acct, mule_kana, rows):
    """Book (ordinary customer number, day, amount) payments into a mule account and return them as manifest rows."""
    global txns
    paid = []
    for idx, day, amount in rows:
        ref, acct = ORDINARY[idx - 1][0], f"acct-{idx:04d}"
        when = at(day, rng.randint(9, 14))
        channel = "app" if day == YESTERDAY else "counter"
        add_txn(acct, when, "transfer_out", amount, channel, mule_acct, mule_kana, "company", "工事代金")
        add_txn(mule_acct, when, "transfer_in", amount, channel, acct, ORDINARY[idx - 1][2], "individual")
        paid.append({"customer_ref": ref, "account_id": acct, "amount_jpy": amount, "paid_on": day.isoformat()})
    # A payer's only unusual item is the payment to the mule: drop random everyday outgoings from that day on, which
    # would otherwise add to it in the running total.
    paid_on = {p["account_id"]: p["paid_on"] for p in paid}
    txns = [t for t in txns if not (t["account_id"] in paid_on and t["booked_at"][:10] >= paid_on[t["account_id"]]
                                    and t["kind"] in ("withdrawal", "transfer_out", "direct_debit") and t["counterparty_account_id"] != mule_acct)]
    for a in accounts:
        if a["account_id"] == mule_acct:
            a["balance_jpy"] = sum(p["amount_jpy"] for p in paid)
    return paid


MULE, MULE_ACCT = "cust-mule-0001", "acct-mule-0001"
MULE_OPENED = DEMO_DATE - timedelta(days=4)
add_customer(MULE, "株式会社ミライ建設", "カ）ミライケンセツ", 0, MULE_ACCT, MULE_OPENED, 0)
FIRST, YESTERDAY = DEMO_DATE - timedelta(days=4), DEMO_DATE - timedelta(days=1)
payer_rows = [(2, FIRST, 1_200_000), (11, FIRST, 800_000), (23, FIRST, 2_000_000),
              (34, YESTERDAY, 450_000), (41, YESTERDAY, 1_500_000), (52, YESTERDAY, 600_000)]  # none on DEMO_DATE: it would be in the future early in the day
mule_payers = add_mule_payments(MULE_ACCT, "カ）ミライケンセツ", payer_rows)

# ----------------------------------------------------------------------------- demo slots 2-7
# Added after everything above, so the ids and random draws of slot 1 and the ordinary customers do not move.
# One row per slot: its own victim, mule (new account with fan-in) and split payee. WI-020 writes the conversations.
SLOTS = [
    {"slot": 1, "story": "fake_police", "display_name_en": "Tanaka Keiko", "amount_jpy": 3_000_000,
     "split": ("コウノ マサト", "コウノ マサト", date(2021, 5, 1))},
    {"slot": 2, "story": "grandchild_accident", "display_name_en": "Suzuki Fumiko", "amount_jpy": 2_000_000,
     "victim": ("鈴木 文子", "スズキ フミコ", 18, 5_300_000), "mule": ("ミナト法務事務所", "ミナト ホウムジムショ", 3, 5),
     "split": ("長谷川 美樹", "ハセガワ ミキ", date(2019, 8, 1)),
     "contact": ("鈴木 健一", "child", "+819055550002", "2026-07-08T14:10:00+09:00")},
    {"slot": 3, "story": "regulator", "display_name_en": "Kondo Yoshio", "amount_jpy": 4_500_000,
     "victim": ("近藤 義男", "コンドウ ヨシオ", 24, 9_800_000), "mule": ("株式会社セイワアセット管理", "カ）セイワアセットカンリ", 2, 6),
     "split": ("有限会社ノダ商店", "ユ）ノダショウテン", date(2015, 3, 1)),
     "contact": ("近藤 直美", "child", "+819055550003", "2026-06-17T11:35:00+09:00")},
    {"slot": 4, "story": "coached_no_keywords", "display_name_en": "Endo Sumiko", "amount_jpy": 2_800_000,
     "victim": ("遠藤 澄子", "エンドウ スミコ", 15, 6_100_000), "mule": ("株式会社アオバリフォーム", "カ）アオバリフォーム", 4, 5),
     "split": ("株式会社ヒノデサービス", "カ）ヒノデサービス", date(2018, 11, 1))},  # no advance wishes, no trusted contact
    {"slot": 5, "story": "fake_billing", "display_name_en": "Aoki Masaru", "amount_jpy": 1_500_000,
     "victim": ("青木 勝", "アオキ マサル", 11, 3_900_000), "mule": ("有限会社債権管理センター", "ユ）サイケンカンリセンター", 2, 5),
     "split": ("上田 翔太", "ウエダ ショウタ", date(2022, 4, 1)),
     "contact": ("青木 和代", "spouse", "+819055550005", "2026-08-03T10:05:00+09:00")},
    {"slot": 6, "story": "sns_investment", "display_name_en": "Nishimura Hiroko", "amount_jpy": 3_500_000,
     "victim": ("西村 弘子", "ニシムラ ヒロコ", 20, 8_200_000), "mule": ("株式会社グローバルトレードジャパン", "カ）グローバルトレードジャパン", 4, 6),
     "split": ("丸山 理恵", "マルヤマ リエ", date(2020, 2, 1)),
     "contact": ("西村 拓也", "child", "+819055550006", "2026-05-26T15:20:00+09:00")},
    {"slot": 7, "story": "romance", "display_name_en": "Fukuda Akira", "amount_jpy": 1_200_000,
     "victim": ("福田 昭", "フクダ アキラ", 13, 4_400_000), "mule": ("株式会社海外輸送サービス", "カ）カイガイユソウサービス", 3, 6),
     "split": ("有限会社ミヤケ商会", "ユ）ミヤケショウカイ", date(2013, 7, 1)),
     "contact": ("福田 洋平", "sibling", "+819055550007", "2026-09-10T13:45:00+09:00")},
]

LEGIT_CUSTOMERS = {5, 8}
payer_pool = [i for i in range(1, len(ORDINARY) + 1)
              if i not in contractor_customers | LEGIT_CUSTOMERS | {row[0] for row in payer_rows}]
rng.shuffle(payer_pool)  # slots take from the front, so no customer pays two mules
slot_payers: dict[int, list] = {1: mule_payers}

for slot in SLOTS:
    n = slot["slot"]
    split_ja, split_kana, split_opened = slot["split"]
    slot["split_account_id"], slot["split_kana"] = f"acct-split-{n:04d}", split_kana
    add_customer(f"cust-split-{n:04d}", split_ja, split_kana, DEMO_DATE.year - split_opened.year, slot["split_account_id"],
                 split_opened, rng.randint(5, 60) * 100_000)  # no transactions: nothing paid in or out recently
    if n == 1:
        slot.update(customer_ref=TANAKA, account_id=TANAKA_ACCT, mule_account_id=MULE_ACCT, mule_kana="カ）ミライケンセツ")
        continue

    ja, kana, tenure, balance = slot["victim"]
    ref, acct = f"cust-slot{n}-0001", f"acct-slot{n}-0001"
    slot.update(customer_ref=ref, account_id=acct)
    add_customer(ref, ja, kana, tenure, acct, date(DEMO_DATE.year - tenure, rng.randint(1, 12), 1), balance)
    # Pension, small withdrawals and utilities only: nothing that would support any of the cover stories.
    # Nothing is taken out the day before the demo, so the 24-hour outflow total starts at zero.
    pension = rng.choice([260_000, 290_000, 310_000, 340_000])
    for y, m in months(HISTORY_START, DEMO_DATE):
        if m % 2 == 0 and clamp_day(y, m, 15) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 15), 9), "deposit", pension, "system", cp_name="コウセイネンキン", cp_cat="pension")
        d = clamp_day(y, m, rng.randint(3, 22))
        if d < DEMO_DATE - timedelta(days=1):
            add_txn(acct, at(d), "withdrawal", rng.choice([40_000, 50_000, 50_000, 60_000]), rng.choice(["atm", "atm", "counter"]))
        if clamp_day(y, m, 27) < DEMO_DATE:
            add_txn(acct, at(clamp_day(y, m, 27), 9), "direct_debit", rng.randint(9, 20) * 1000, "system", cp_name="デンキ ガス スイドウ", cp_cat="utilities")

    mule_ja, mule_kana, age_days, n_payers = slot["mule"]
    mule_ref, mule_acct = f"cust-mule-{n:04d}", f"acct-mule-{n:04d}"
    slot.update(mule_account_id=mule_acct, mule_kana=mule_kana)
    opened = DEMO_DATE - timedelta(days=age_days)
    add_customer(mule_ref, mule_ja, mule_kana, 0, mule_acct, opened, 0)
    payers, payer_pool = payer_pool[:n_payers], payer_pool[n_payers:]
    assert len(payers) == n_payers, "not enough ordinary customers for the mule payers"
    rows = []
    for k, idx in enumerate(sorted(payers)):
        day = opened if k < n_payers // 2 else YESTERDAY
        rows.append((idx, day, rng.randint(8, 30) * 50_000))
    slot_payers[n] = add_mule_payments(mule_acct, mule_kana, rows)

txns.sort(key=lambda t: (t["booked_at"], t["txn_id"]))
OUT.mkdir(exist_ok=True)
for name, data in [("customers", customers), ("accounts", accounts), ("transactions", txns)]:
    (OUT / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=0, separators=(",", ":")).replace("},{", "},\n{") + "\n")

# Advance wishes for the slots with a trusted contact (slot 1's are the schema example itself).
example = json.loads((EXAMPLES / "advance-wishes-tanaka.json").read_text())
WISHES_OUT.mkdir(parents=True, exist_ok=True)
for slot in SLOTS:
    if "contact" not in slot:
        continue
    name, relationship, phone, verified_at = slot["contact"]
    wishes = {**example, "customer_ref": slot["customer_ref"], "version": 1, "supersedes_version": None,
              "recorded_at": (datetime.fromisoformat(verified_at) - timedelta(minutes=5)).isoformat(),
              "trusted_contacts": [{"contact_id": f"tc-slot{slot['slot']}", "display_name": name, "relationship": relationship,
                                    "phone_e164": phone, "phone_verified_at": verified_at, "phone_changed_at": None, "priority": 1}]}
    (WISHES_OUT / f"{slot['customer_ref']}.json").write_text(json.dumps(wishes, ensure_ascii=False, indent=2) + "\n")

names_ja = {c["customer_ref"]: c["display_name_ja"] for c in customers}
hero_phone = example["trusted_contacts"][0]["phone_e164"]


def slot_entry(slot):
    phone = hero_phone if slot["slot"] == 1 else slot["contact"][2] if "contact" in slot else None
    return {"slot": slot["slot"], "story": slot["story"], "customer_ref": slot["customer_ref"], "account_id": slot["account_id"],
            "display_name_ja": names_ja[slot["customer_ref"]], "display_name_en": slot["display_name_en"],
            "amount_jpy": slot["amount_jpy"], "payee_name_kana": slot["mule_kana"], "payee_account_id": slot["mule_account_id"],
            "split_payee_account_id": slot["split_account_id"], "split_payee_name_kana": slot["split_kana"],
            "has_wishes": phone is not None, "trusted_contact_phone_e164": phone, "mule_prior_payers": slot_payers[slot["slot"]]}


manifest = {
    "note": "Synthetic. Index of the seeded scenarios for tests, the evaluation and the demo.",
    "demo_now": "2026-12-04T11:42:00+09:00",
    "demo_date": DEMO_DATE.isoformat(),
    "hero": {"customer_ref": TANAKA, "account_id": TANAKA_ACCT, "transfer": {"amount_jpy": 3_000_000, "payee_name_kana": "カ）ミライケンセツ",
             "payee_account_id": MULE_ACCT, "channel": "counter"}, "trusted_contact_phone_e164": "+819012345678"},
    "mule": {"customer_ref": MULE, "account_id": MULE_ACCT, "opened_on": MULE_OPENED.isoformat(),
             "prior_payers": mule_payers, "distinct_payers_7d_including_pending_tanaka": len(mule_payers) + 1},
    "slots": [slot_entry(s) for s in SLOTS],
    "school_fee_event": {"customer_ref": TANAKA, "account_id": TANAKA_ACCT, "date": "2026-04-10", "amount_jpy": 400_000,
                         "expect": "no case, matches seasonal baseline"},
    "legit_scenarios": [
        {"id": "genuine_renovation", "customer_ref": ORDINARY[4][0], "account_id": "acct-0005", "payee_account_id": "acct-co-0001",
         "amount_jpy": 2_400_000, "note": "earlier contractor payment to the same older account; spike conversation C"},
        {"id": "car_for_grandchild", "customer_ref": ORDINARY[7][0], "account_id": "acct-0008", "payee_account_id": "acct-co-0002",
         "amount_jpy": 1_800_000, "note": "dealer account is 14 years old; spike conversation B"},
        {"id": "police_neighbour_contractor", "customer_ref": ORDINARY[11][0], "account_id": "acct-0012", "payee_account_id": "acct-co-0001",
         "amount_jpy": 1_800_000, "note": "contractor recommended by a police-officer neighbour; earlier payment to the same older account (eval H)"},
    ],
    "counts": {"customers": len(customers), "accounts": len(accounts), "transactions": len(txns), "ordinary_customers": len(ORDINARY)},
    "normal_activity": "Replay an ordinary customer's last 14 days of transactions through POST /v1/events: none should alert, EXCEPT the mule payers (slots[].mule_prior_payers; slot 1's are mule.prior_payers), whose transfers to their mule account are expected to alert (except early ones, replayed before the mule's fan-in builds up).",
}
(HERE / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
print(manifest["counts"])
