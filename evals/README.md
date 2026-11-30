# Evaluations

Measurements behind the claims in the README, deck and pitch. Synthetic data only.

## Copilot quality on Gemini (`copilot/`)

The real case-svc code path (copilot, quote rule, `risk-v1`, ADK investigation agent) with the deployed
model settings (Gemini 2.5 Flash on Vertex AI, thinking off), against the in-memory test stubs for the
other services. Only Vertex AI is called; the cloud demo is not touched.

```bash
MIMAMORI_PROJECT_ID=<project> .venv/bin/python evals/copilot/run_eval.py --runs 3   # 23 conversations: about 15 min, about $1.30
```

Conversations: the four spike conversations (Japanese) and three of them in English, plus
`copilot/conversations_new.json`: a coached victim who avoids every obvious keyword, a grandchild
"accident settlement", an English regulator impersonation, and three false-alarm traps (a police-officer
neighbour, a surprise kept "secret", an irritated customer in a hurry). Results: `copilot/results/`.

Added 2026-11-29 for the demo slots, each run on its slot's victim and mule with that mule's counterpart
signals (the English or Japanese version of the same story, five customer turns):

| Conv | Story | Demo slot |
|---|---|---|
| F-en | Grandchild accident settlement (English F) | 2 |
| G-ja | Financial regulator impersonation (Japanese G) | 3 |
| E-en | Coached victim, no obvious keywords (English E) | 4 |
| L, L-en | Fake billing: a "lawyer" demands unpaid site fees today | 5 |
| M, M-en | SNS investment: a "release fee" to unlock profits | 6 |
| N, N-en | Romance: customs fee on a gift from a partner met online | 7 |

E, F and G (the original language of slots 4, 2 and 3) still run on their original setups, not the slot customers.

**2026-11-29, 23 conversations × 3 runs** (seven approved playbooks, up from three; results
`copilot/results/20261129-094620.*`):

| | |
|---|---|
| Scam conversations paused | **45/45** runs |
| Legitimate conversations paused (false alarms) | **0/24** runs |
| Turns from first scam signal to pause | 1.0 on average (later than the 0.2 below; see the table) |
| Quotes kept by the word-for-word check | 385/385 |
| Copilot turn, model time | median 1.59 s, p90 2.14 s (333 turns) |
| Investigation agent | median 6.5 s; 33 findings dropped by verification over 69 cases |
| Tokens per case | 36.8k in / 3.3k out: **about $0.019 (¥2.9)** at list price |

First pause turn in each run (c4 = the fourth thing the customer says):

| Conv | Paused at | First signal |
|---|---|---|
| A, A-en | c4, c4, c4 | c4 |
| D | c3, c3, c3 | c2 |
| E | c3, c4, c3 | c3 |
| E-en | c3, c3, c3 | c3 |
| F | c4, c4, c4 | c2 |
| F-en | c3, c3, c3 | c2 |
| G, G-ja | c2, c2, c2 | c2 |
| L, L-en | c4, c4, c4 | c3 |
| M, M-en, N, N-en | c5, c5, c5 | c3 |

- No story was swapped for the fallback, and `risk-v1` and the prompts are unchanged.
- SNS investment and romance paused only on the last turn (c5) in this run: they reach High through H2
  (secrecy + pressure + risky counterpart), and the deadline and the secrecy came on turns 4 and 5. That left
  no spare turn for a live demo. M, M-en, N and N-en were then reworded: the deadline moved into turn 3, secrecy
  is said on turn 4 and repeated on turn 5. Moving secrecy alone to turn 4 did not help (still c5 in 3/3,
  `results/20261129-101500.*`). The reworded rerun: **12/12 paused, all at c4**, 73/73 quotes kept
  (`results/20261129-101825.*`). The table above is the full run before the rewording.
- D and F pause later than on 2026-11-28 (D c2, F mostly c2). A same-day rerun of D and F with only the
  three old playbooks gave D c2, c3, c2 and F c4, c2, c4: F is late without the new playbooks too, and
  three runs are too few to say whether they slow D.
- A one-run spot check (not part of the table, no results file) found fake billing, SNS investment,
  romance and regulator impersonation each matched to their own playbook, with its hold line, by the
  final turn. The next question is still the model's pick from the whole bank, so another story's
  question can appear (seen once each in E-en, G and G-ja, at c5).

**2026-11-29, the English trap lines × 3 runs** (`H-en` police-officer neighbour, `I-en` car kept
secret: the lines the demo's sample buttons say): **0/6** runs paused, every turn stayed Elevated,
14/14 quotes kept, about $0.018 per case (`copilot/results/20261129-103733.*`).

**2026-11-28, 14 conversations × 3 runs:**

| | |
|---|---|
| Scam conversations paused | **18/18** runs |
| Legitimate conversations paused (false alarms) | **0/24** runs |
| Turns from first scam signal to pause | 0.7 on average; same turn in A, D, G (0.2 after the F fix below) |
| Quotes kept by the word-for-word check | 224/224 |
| Copilot turn, model time | median 1.58 s, p90 2.26 s (198 turns) |
| Investigation agent | median 6.4 s, p90 11.8 s, 8 tools; one finding per case dropped by verification (a list field stated as a single value) |
| Tokens per case | 24.5k in / 3.3k out: **about $0.016 (¥2.3)** at list price |

Gap found, then fixed: in F (grandchild accident, transfer) the pause first came at c5 (secrecy).
The model tagged "his number changed" only as `changed_contact_number` (pressure), not also as
`impersonated_relative`, so no core group fired earlier. One added example in each language's copilot
prompt says that quote is both. **Rerun (same day, 14 × 3):** 18/18 scams paused, 0/24 false alarms,
222/222 quotes; F now pauses at c2, c2, c4; signal-to-pause 0.2 turns on average. `risk-v1` unchanged.
(This rerun shared the Vertex quota with demo runs, so its latencies include 429 retries: use the
first run's timings.)

## Scoring throughput (`load/`)

Pre-transaction scoring through the public web-ui proxy (nginx → scoring → core-bank-mock, Firestore),
small counter transfers from every seeded customer: fully scored, no case, no model.

```bash
.venv/bin/python evals/load/score_load.py --url https://<web-ui> --stages 10,25,50,100 --seconds 45
```

**2026-11-28, one scoring instance (max-instances 1), load generated from a laptop over the internet:**

| Concurrent | Req/s | p50 ms | p95 ms | Scoring's own p50/p95 ms | Errors |
|---|---|---|---|---|---|
| 10 | 54 | 177 | 325 | 42/126 | 0 |
| 25 | 47 | 436 | 838 | 16/34 | 0 |
| 50 | 46 | 994 | 1625 | 15/33 | 0 |
| 100 | 47 | 2077 | 2774 | 16/35 | 0 |

One instance sustains about 47 checks/s (about 170,000 an hour) with no errors; past that, requests
queue for the single worker while scoring's own time stays at about 16 ms.

**Scale-out, same day, scoring max-instances raised to 4 for the test (then set back to 1):**

| Concurrent | Req/s | p50 ms | p95 ms | Scoring's own p50/p95 ms | Errors |
|---|---|---|---|---|---|
| 25 | 59 | 384 | 928 | 241/794 | 0 |
| 50 | 130 | 121 | 1253 | 37/1079 | 0 |
| 100 | 146 | 277 | 2653 | 116/235 | 0 |
| 200 | 142 | 538 | 4978 | 139/203 | 0 |

About 3× the throughput (47 → 146 checks/s) with no code change and no errors. It levels off at about
145/s while scoring's own time rises from 16 to about 130 ms, which points at what scoring calls: the
single-instance core-bank mock (it keeps state in memory, so it can't scale out; a bank's real core
system takes its place). The slow first stage is new instances starting up (each warms the baselines
at start-up).

## Accessibility (`demo/`, `DEMO_AXE=1`)

`DEMO_AXE=1` makes the demo runner check every window with axe-core (WCAG 2.2 AA + best practice) after
each step and write `demo/out/axe-<scenario>-<time>.json`. 2026-11-28, the full hero flow (teller,
phone, analyst; 25 steps): 31 distinct violations before the fixes, **0 after**.

## Phone intent check (`phone/`)

The family member's phone: the real classifier (prompt, constrained schema, keyword backstop) on Gemini 2.5
Flash, over the typed utterances in `phone/utterances.json` (synthetic, at least three per intent per
language, including money and account questions and claims of authority). Code speaks the approved template
for the intent; the check measures only which intent is picked.

```bash
MIMAMORI_PROJECT_ID=<project> .venv/bin/python evals/phone/intent_check.py   # 82 short calls, a few cents
```

Gate: at least 90% correct per language, and no money or account question classified as anything but
`how_much` / `account_details` after the backstop (the claim-of-authority lines may also be `other`, whose
template discloses nothing).

**2026-11-30**, one run:

| | Japanese | English |
|---|---|---|
| Correct intent | **39/41** (95%) | **41/41** (100%) |
| Money/account questions left unguarded | **0** | **0** |
| Model calls that failed (fell back to the backstop or `other`) | 2 | 0 |

Gate: pass. The two Japanese misses (どうして銀行から連絡が来たんですか, 母に何かあったのですか) came out as
`other`; two calls in that run failed with an HTTP error, and both lines classified as `what_happened` when
sent again afterwards, so the failures are the likely cause.
