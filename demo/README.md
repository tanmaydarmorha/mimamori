# Scripted demo

A one-command demo that drives the **real app** in visible Chrome windows at a readable pace, with an
English caption bar that tells judges what is happening. It can record a video of each window. The
app code is not touched: the script only clicks and types, as a person would.

## Setup (once)

```bash
cd demo && npm ci
```

Needs Node 20+ and Google Chrome installed (the script uses it; no browser is downloaded). To
**record**, Playwright also needs its small video encoder, once: `npx playwright install ffmpeg` (1.4 MB). The stack
must be running (`scripts/dev.sh up`, Gemini by default), or pass `--fresh`.

## Commands

```bash
scripts/demo.sh                          # list the scenarios
scripts/demo.sh hero                     # one scenario
scripts/demo.sh all                      # reset the local stack, then run every scenario in order
scripts/demo.sh hero --record            # also save a video of each window
scripts/demo.sh hero --speed slow        # slow | normal (default) | fast
scripts/demo.sh hero --url https://…     # point it at another deployment (not with --fresh)
```

- `--fresh` runs `scripts/dev.sh down --wipe && scripts/dev.sh up` first (local stack only).
- `--speed` scales every pause: normal types at 35 ms per character, pauses 600 ms before a click and
  holds 2.5 s after each step; `slow` doubles that, `fast` halves it.
- Two windows open side by side: the **teller console** on the left (1280×800) and, for scenarios that
  use it, **the daughter's phone** (`/phone`) on the right (480×800). A screen about 1800 px wide shows both.
- Recordings go to `demo/out/<scenario>-<window>-<timestamp>.webm` (git-ignored). A failed step saves a
  screenshot and the page HTML there too, and the command exits non-zero naming the step.

## Scenarios

What each English case is about, with its exact lines: [cases-en.md](cases-en.md).

| id | Story | Needs `--fresh`? |
|---|---|---|
| `split` | Splitting a sum doesn't hide it: a second ¥90,000 payment opens a case on the running total (slot 1's payee). | Yes: the first payment must be accepted, so no earlier payments to that account in the last 7 days. If it is not, the scenario is **skipped** with a message. |
| `split-slot7` | The same on slot 7: the example of a slot other than 1. | Yes, in the same way, for slot 7 |
| `small` | No friction for small payments: ¥300 to a suspicious account goes straight through. | No |
| `genuine`, `genuine-en` | No false alarm: a real renovation with a consistent story is not paused. | No, but they pay slot 1's payee (see below) |
| `trap-secret-en` | No false alarm: a car for a grandchild kept "secret" as a surprise stays below High. | No |
| `impostor`, `impostor-en` | A stranger can't get information by calling back with a wrong code. | No, but they pay slot 1's payee |
| `hero-en` | The headline flow in English (a language pack, not a rebuild), up to the end of the family call. | No, but it pays slot 1's payee |
| `hero`, `hero-en-full` | Slot 1, Tanaka, fake police (Japanese / English): alert, teller assistant, pause, family call, freeze, outreach. About 3 min. | Once per stack: it freezes slot 1's payee |
| `slot2-en` … `slot7-en` | Each other demo slot in English: alert, teller assistant, pause, family call (not slot 4), freeze, outreach. Slot 4 has no advance wishes: voluntary wait under bank policy. | Once per slot: each freezes that slot's payee |
| `slot2-ja` … `slot7-ja` | The same stories in Japanese, up to the pause. Nothing is frozen. | No, unless that slot's payee is already frozen |

Slots: 1 fake police, 2 grandchild accident, 3 financial regulator, 4 coached with no keywords, 5 fake
billing, 6 SNS investment, 7 romance.

`all` runs `split`, `small`, `genuine`, `impostor`, `hero-en` and `hero`, in that order. On a fresh stack every
one runs to the end. The slot, trap and `split-slot7` scenarios are run by name.

**`all` resets the local stack first** (as if `--fresh` were given; not with `--url`).

**The slot rule: each slot's full run freezes only that slot's mule; use a fresh slot per juror; traps and
genuine cases can be replayed. Split and small pay the slot's mule, so they use up that slot too: show them on
the last unused slot.**

- "Genuine cases" means the trap and the form's **Genuine** entries, which pay ordinary companies. The
  `genuine`, `genuine-en`, `impostor`, `impostor-en`, `hero-en` and `small` scenarios pay **slot 1's** mule: run
  them before slot 1's full run, or they are skipped ("payee account was frozen").
- Of the three Genuine entries, only the car (`car_for_grandchild`) raises an alert and opens a case. The other
  two pay a company the customer has paid before, so they are accepted at once and there is no conversation to type.
- A `-ja` run places a pause and sends the family notice but freezes nothing. The `-en` run of the same slot
  still works afterwards (checked once, with slot 2); prefer a fresh slot for a juror.
- Running totals carry over for 7 days (they are the point of `split`), so `split` skips itself if earlier
  payments are still in the window.

Each scenario creates its own transfer and reads the case code from the notice on the phone.
Don't run scenarios against a stack with unanswered notices from aborted runs: the phone service ties
a callback to the oldest open call for that number.

## Demo day

| | |
|---|---|
| Juror order | **1** first, then **3, 5, 6, 7, 2**; **4** as the voluntary-wait example (no advance wishes, no family call) |
| Start a slot by hand | Teller → New counter transfer → **Demo customer** → submit. The sample lines follow the customer. The phone is `/phone?slot=<n>` |
| Or run it scripted | `scripts/demo.sh slot<n>-en --url https://<web-ui>` (slot 1: `hero-en-full`) |
| Is a slot used? | Switch the role to analyst: its freeze is under **Freeze requests → Decided** as `acct-mule-000<n>`, approved. For split, the teller's case list has an Elevated ¥90,000 case under that customer |
| Restore all slots | `scripts/cloud-reset.sh` (cloud) or `--fresh` (local) |

## Demo console

A local control panel for demo day: pick a scenario and press Run. Each run opens its own Chrome windows, exactly like
`scripts/demo.sh`; the panel only starts and stops runs, streams the log, and tracks which demo slots are used.

```bash
MIMAMORI_DEMO_URL=https://<web-ui> PROJECT=<gcp-project> node demo/console/server.mjs   # or: cd demo && npm run console
# open http://127.0.0.1:4545
```

- **Run / Stop.** One run at a time. Stop ends the runner and closes its Chrome windows.
- **Warm up services.** One cheap request to each backend so the first juror doesn't wait for cold starts.
- **Reset cloud.** Runs `scripts/cloud-reset.sh` for the project in Settings and frees every slot (about a minute).
- **Slots.** A full English run (`hero-en-full`, `slot<n>-en`) or a split marks its slot as used; scenarios that pay
  slot 1's payee are struck through once it is used. Click a slot to mark it by hand after showing it manually.
- **Settings.** Prototype URL and project (from `MIMAMORI_DEMO_URL` and `PROJECT` or `gcloud config`; never hard-coded),
  speed, caption bar on or off (off = `--clean`), and recording.

It listens on 127.0.0.1 only and needs nothing beyond Node and the demo's own dependencies.

## Demo console

A local control panel for demo day: pick a scenario and press Run. Each run opens its own Chrome windows, exactly like
`scripts/demo.sh`; the panel only starts and stops runs, streams the log, and tracks which demo slots are used.

```bash
MIMAMORI_DEMO_URL=https://<web-ui> PROJECT=<gcp-project> node demo/console/server.mjs   # or: cd demo && npm run console
# open http://127.0.0.1:4545
```

- **Run / Stop.** One run at a time. Stop ends the runner and closes its Chrome windows.
- **Warm up services.** One cheap request to each backend so the first juror doesn't wait for cold starts.
- **Reset cloud.** Runs `scripts/cloud-reset.sh` for the project in Settings and frees every slot (about a minute).
- **Slots.** A full English run (`hero-en-full`, `slot<n>-en`) or a split marks its slot as used; scenarios that pay
  slot 1's payee are struck through once it is used. Click a slot to mark it by hand after showing it manually.
- **Settings.** Prototype URL and project (from `MIMAMORI_DEMO_URL` and `PROJECT` or `gcloud config`; never hard-coded),
  speed, caption bar on or off (off = `--clean`), and recording.

It listens on 127.0.0.1 only and needs nothing beyond Node and the demo's own dependencies.

## Editing the captions

Each scenario is a data file, `demo/scenarios/<id>.json`: a list of **steps**, and each step has a
`caption` (what the judge reads) and `do` (what the script does). Change the words in `caption`
without touching code.

```json
{
  "caption": "The customer says it's for a renovation. The teller assistant quotes her words.",
  "do": [
    { "a": "turn", "who": "customer", "text": "リフォーム代なんです" },
    { "a": "wait", "target": "[data-testid=why] .quote", "text": "リフォーム", "thinking": true }
  ],
  "hold": 2500
}
```

- `caption` is a string (shown in the teller window) or `{ "phone": "…" }` for the phone window.
- `hold` is the time to keep the step on screen after it ends, in ms at normal speed (default 2500).
- `thinking: true` on a `wait` shows "The teller assistant is reading the conversation…" while it waits
  (90 s limit).
- Actions: `goto`, `click`, `type`, `select`, `scroll`, `hold`, `wait`, `expectNot`, `openTransfer`,
  `transfer`, `caseFromUrl`, `turn`, `phoneNotice`, `phoneDial`, `phoneSay`. They are defined in
  `demo/lib/driver.mjs`. A target is a CSS selector or `button:Name`, `link:Name`, `tab:Name`.
- `openTransfer` and `transfer` take `slot` (a number) or `pick` (an option value of the **Demo customer**
  select: `"3"`, `"split-3"`, `"car_for_grandchild"`). Without it the form keeps its default, slot 1. So `small`
  on slot 3 is `{ "a": "transfer", "slot": 3, "amount": 300, "expect": "accepted" }`.
- `unlessHigh: true` on a `turn` makes it a spare line, skipped once the band is High.
- Waits are on the app's `data-testid`s and attributes, never on fixed sleeps.

## Recording

`scripts/demo.sh hero --record` saves `hero-teller-….webm` and `hero-phone-….webm`. The videos have no
sound and are not edited. Use `--speed slow` for a calmer recording.

### Footage for the submission video

The submission must be in English, so the video uses English-only scenarios: `genuine-en`,
`impostor-en` and `hero-en-full` (the English hero through the freeze and outreach; it freezes slot 1's
payee, so it runs last). `scripts/demo.sh video` runs them with `split` and `small`.

```bash
scripts/cloud-reset.sh                                   # clean deployed stack (wipes case-db run data)
scripts/demo.sh video --record --clean --hq --url https://<web-ui URL>
```

`--clean` records the teller at 1920×1080 and the phone at 480×960 without the caption bar, and writes
`<scenario>-timeline-….json` with the start time of every step and its caption, for lining up the edit.
The recording windows may be larger than your screen; the video still captures the whole page. Don't
click in them while they run.

`--hq` records from Chrome's screencast feed instead of Playwright's 25 fps recorder: a frame on every
repaint (60 fps while anything moves), encoded to a constant 60 fps H.264 `.mp4` with ffmpeg (needs
`ffmpeg` on the PATH). The drawn cursor glides one position per frame and scrolling is smooth. The
timeline JSON then also holds each window's raw frame times and `videoOffset` (where step 0 falls in
the video).
