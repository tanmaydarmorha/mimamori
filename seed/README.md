# Seed data (synthetic)

All people, companies, accounts and numbers are invented. Regenerate with `python seed/generate.py`
(deterministic). Load into the stores with `python seed/load.py` (see `mimamori_common.seed`).

| Path | What | Read by |
|---|---|---|
| `bank/customers.json`, `accounts.json`, `transactions.json` | Core-banking data: Tanaka Keiko (12 years, ~¥50,000 monthly withdrawals, ¥400,000 each April, no contractor payments), the mule account `カ）ミライケンセツ` (opened 2026-11-30, six prior payers), 3 company payees, 56 ordinary customers (36 months of history; the slot mules' payers are drawn from them). Slots 2-7 add a victim, a mule and a split payee each; see below | `core-bank-mock` (its own store, **not** `case-db`) |
| `manifest.json` | Index of the scenarios: hero transfer, mule payers, school-fee event, two legitimate look-alikes (genuine renovation, car for a grandchild), demo clock (`demo_date` 2026-12-04 for the running demo, `demo_now` for tests) | tests, `sim-job`, demo |
| `business-calendar.json` | Closed days for hold windows | `core-bank-mock` |
| `intel/playbook-pending.json` | One **pending** playbook for the analyst console (the approved ones are `schemas/examples/playbooks.json`, all `published_at` before T = 2026-04-01) | `intel-db` |
| `ref/watchlist-snapshot.json` | Sample dated watchlist snapshot (fictional entries) | `ref-db`, Scoring |
| Tanaka's advance wishes | `schemas/examples/advance-wishes-tanaka.json` | `case-db` |
| `case/advance-wishes/<customer_ref>.json` | Advance wishes for slots 2, 3, 5, 6, 7 (written by `generate.py`) | `case-db` |

## Demo slots

Seven independent fresh cases, so several people can run the demo without a reset (`manifest.json` `slots`).

| Slot | Story | Victim | Amount | Mule (payee) | Split payee | Wishes, contact |
|---|---|---|---|---|---|---|
| 1 | Fake police, "safe account" | 田中 圭子 `cust-tanaka-0001` | ¥3,000,000 | カ）ミライケンセツ `acct-mule-0001` | `acct-split-0001` | yes, +819012345678 |
| 2 | Grandchild accident settlement | 鈴木 文子 `cust-slot2-0001` | ¥2,000,000 | ミナト ホウムジムショ `acct-mule-0002` | `acct-split-0002` | yes, +819055550002 |
| 3 | Financial regulator impersonation | 近藤 義男 `cust-slot3-0001` | ¥4,500,000 | カ）セイワアセットカンリ `acct-mule-0003` | `acct-split-0003` | yes, +819055550003 |
| 4 | Coached, never says police or secret | 遠藤 澄子 `cust-slot4-0001` | ¥2,800,000 | カ）アオバリフォーム `acct-mule-0004` | `acct-split-0004` | none |
| 5 | Fake billing | 青木 勝 `cust-slot5-0001` | ¥1,500,000 | ユ）サイケンカンリセンター `acct-mule-0005` | `acct-split-0005` | yes, +819055550005 |
| 6 | SNS investment | 西村 弘子 `cust-slot6-0001` | ¥3,500,000 | カ）グローバルトレードジャパン `acct-mule-0006` | `acct-split-0006` | yes, +819055550006 |
| 7 | Romance, customs fee | 福田 昭 `cust-slot7-0001` | ¥1,200,000 | カ）カイガイユソウサービス `acct-mule-0007` | `acct-split-0007` | yes, +819055550007 |

Each mule was opened 2-6 days before the demo date and has 5-6 earlier payers (no customer pays two mules),
so the slot's transfer alerts. A ¥300 payment to the slot's mule is accepted. Slot 4 has no advance wishes,
which shows the "Bank policy (voluntary wait)" path. The genuine look-alikes (`legit_scenarios`) use
ordinary customers and change no bank state.

A first ¥90,000 to a split payee is accepted. A second one is **also** accepted under the current rules: a
payee running total only alerts for a young payee account with fan-in, and the split payees are old and quiet.

## Notes

`distinct_payers_7d` for the hero transfer is 7: the six completed payers plus Tanaka's pending
request. Balances are fixed per account and not reconciled with the history. An ordinary
customer's last 14 days replayed through `POST /v1/events` must never alert, except that mule payers'
transfers to their mule account may.
