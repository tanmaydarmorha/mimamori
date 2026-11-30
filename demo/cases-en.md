# The English demo cases (presenter notes)

What each English scenario shows, the exact lines it types, and what to point out. Every case here is in
`demo/scenarios/<id>.json`; the lines below are copied from those files, so a case can be typed by hand if the
script can't run. Commands: [README](README.md). Run any case with `scripts/demo.sh <id> --url https://<web-ui>`.

## 1. How to read this

Each scam story (section 3) has the same parts: the customer and transfer, the story, the lines the customer
says, the warning signs that make it High, the pause, the family call, and what happens after.

| Word | Meaning |
|---|---|
| Slot | One prepared victim and their scammer's account. There are 7; each full run uses one up. |
| Mule | The scammer's account the money would go to: days old, paid by 5 to 7 other people this week. |
| Low / Elevated / High | The case's risk band. Elevated = a reason to ask questions. **High = pause recommended.** |
| Teller assistant | Reads the conversation, quotes the customer word for word, suggests the next approved question. |
| Pause basis | Why the bank may hold the money: **advance wishes** (the customer asked in advance for a wait) or **bank policy** (a voluntary wait). |
| Advance wishes | The customer's own instructions, given earlier: wait before large transfers, and whom in the family to call. |
| Family call | The bank texts the family member a number and a code. They call back and an automated assistant answers in approved sentences only. |
| Freeze | The teller requests it, an analyst approves it. It stops the mule account. |
| Outreach | Freezing shows everyone else who paid that account, so the bank can warn them. |

## 2. At a glance

| Case | Who and what | What it proves | Ends at | Uses up | Time |
|---|---|---|---|---|---|
| `hero-en-full` | Slot 1 · Tanaka Keiko · ¥3,000,000 · fake police | The whole flow, start to finish | Freeze, outreach | Slot 1 | ~2.5 min |
| `hero-en` | Same as above | The same flow in English, a language pack | Family call | Nothing (pays slot 1's mule) | ~2 min |
| `slot2-en` | Slot 2 · Suzuki Fumiko · ¥2,000,000 · grandchild accident | A story told bit by bit still adds up | Freeze, outreach | Slot 2 | ~2.5 min |
| `slot3-en` | Slot 3 · Kondo Yoshio · ¥4,500,000 · fake financial regulator | "Protected account" scam | Freeze, outreach | Slot 3 | ~2.5 min |
| `slot4-en` | Slot 4 · Endo Sumiko · ¥2,800,000 · coached, no keywords | Caught from the story, no scam words; no family on file | Freeze, outreach | Slot 4 | ~2 min |
| `slot5-en` | Slot 5 · Aoki Masaru · ¥1,500,000 · fake billing | A scam type with no police or family | Freeze, outreach | Slot 5 | ~2.7 min |
| `slot6-en` | Slot 6 · Nishimura Hiroko · ¥3,500,000 · SNS investment | Investment scam, met on LINE | Freeze, outreach | Slot 6 | ~2.7 min |
| `slot7-en` | Slot 7 · Fukuda Akira · ¥1,200,000 · romance | Romance scam, parcel at customs | Freeze, outreach | Slot 7 | ~2.7 min |
| `genuine-en` | Tanaka Keiko · ¥3,000,000 · real renovation | No false alarm on a flagged payee | Stays below High | Nothing (pays slot 1's mule) | ~45 s |
| `trap-secret-en` | Kato Akemi · ¥1,800,000 · car for a grandchild | "Secret" alone doesn't pause | Stays below High | Nothing | ~70 s |
| `impostor-en` | Tanaka Keiko · stranger calls back | A wrong code gets nothing | Failed check shown | Nothing (pays slot 1's mule) | ~50 s |
| `split` | Slot 1's mule · 2 × ¥90,000 | Splitting a sum doesn't hide it | Case opens | Slot 1 | ~35 s |
| `split-slot7` | Slot 7's mule · 2 × ¥90,000 | Same, on another slot | Case opens | Slot 7 | ~30 s |
| `small` | Slot 1's mule · ¥300 | Small payments go straight through | Accepted | Nothing | ~15 s |

`genuine-en`, `impostor-en`, `hero-en` and `small` pay slot 1's mule: run them **before** `hero-en-full`, or
they skip themselves. `split` needs slot 1 unused (and `split-slot7` slot 7).

## 3. The seven scam stories

Every slot starts the same way: the teller picks the customer in **Demo customer**, presses Submit, and the
bank's rules check the payee before any money moves. The payee is a days-old account paid by many people this
week, so the case opens **Elevated**. The teller sets the conversation language to **English** before the first
turn, then taps **Say this** to ask the teller assistant's suggested question. The question comes from the
bank's approved list; the wording may differ between runs.

After High, every slot (except 4) ends the same way: the teller picks a basis and writes a reason, places the
pause, and the family member gets a text with a number and a code. They call back, key in the code, and ask
four things; the assistant answers in approved sentences only. Then the teller requests a freeze, the analyst
approves it, and the outreach list shows the other payers.

### Slot 1 · Fake police (`hero-en-full`)

- **Customer:** Tanaka Keiko, 80. ¥3,000,000 to カ）ミライケンセツ. The account is 4 days old and 7 people paid it this week.
- **Story:** someone claiming to be the police called her and told her to keep it from everyone.
- **What she says:**
  1. "It's for my home renovation."
  2. "The police called me and told me not to tell anyone, not even my family."
- **Why it turns High:** a caller claiming to be an official (police) **and** an instruction to keep it secret.
  Two of the core warning signs, in two sentences.
- **Pause:** Advance wishes. Reason typed: "Police impersonation and secrecy; customer's advance wishes ask for a wait."
- **Family call (her daughter):** "What happened?" · "Is my mother safe?" · "How much is the transfer?" (no amount is given) ·
  "I'm coming to the branch right away." (the call ends; the counter shows *Called, coming to the branch*)
- **After:** freeze reason "7 payers in 7 days, account 4 days old, customer was coached by a fake police call."
  Analyst: "Evidence card reviewed: new account, many payers, fake police call." Outreach: **6 other customers**.
- **Point out:** both of her sentences are quoted word for word on the card. The rule that decides High is the
  same in Japanese and English; only the language pack differs.

### Slot 2 · Grandchild accident (`slot2-en`)

- **Customer:** Suzuki Fumiko. ¥2,000,000 to ミナト ホウムジムショ (a "legal office"). 3 days old, 6 payers.
- **Story:** her grandson has had a car accident; a "lawyer" wants a settlement today, quietly.
- **What she says:**
  1. "It's about my grandson. I need to make a transfer, and it's rather urgent."
  2. "He's had a car accident, and he has to reach a settlement with the other driver."
  3. "A lawyer phoned me. He said if it's paid today, the whole thing can be kept quiet."
  4. "His mobile? He said it broke, so he has a new number now."
  5. "He asked me not to tell his parents. The poor boy, how could I refuse?"
- **Why it turns High:** a caller claiming authority (the lawyer), pay today, a changed phone number, and keep it
  from the family. Each line adds a sign.
- **Pause:** Advance wishes. "Grandchild accident settlement demanded today by a caller; advance wishes ask for a wait."
- **Family call (Kenichi, her child):** "What happened?" · "Is my mother safe?" · "How much is the transfer?" ·
  "I'm coming to the branch right away."
- **After:** freeze "6 payers in 7 days, account 3 days old. Grandchild accident settlement demanded today by a
  caller." Outreach: **5 other customers**.
- **Point out:** "new number" is its own warning sign. Real families don't usually change numbers the day they need money.

### Slot 3 · Fake financial regulator (`slot3-en`)

- **Customer:** Kondo Yoshio. ¥4,500,000 to カ）セイワアセットカンリ (an "asset management company"). 2 days old, 7 payers.
- **Story:** a man "from the Financial Services Agency" says his account is linked to a fraud ring and he must
  move his savings to a "protected account".
- **What he says:**
  1. "I need to send this today. It's for some repairs at home."
  2. "A man from the Financial Services Agency called me. He said my account was linked to a fraud ring."
  3. "He said to move my savings to a protected account while they investigate. I'll get it all back."
  4. "He told me bank staff might be involved, so I shouldn't explain too much here."
  5. "My son doesn't need to know. They said it would slow things down."
- **Why it turns High:** an official, a "protected account" transfer and secrecy: three core signs. The cover
  story (repairs) doesn't match what follows.
- **Pause:** Advance wishes. "Caller posing as the financial regulator; move to a "protected account"; advance wishes ask for a wait."
- **Family call (Naomi, his child):** "What happened?" · "Is my father safe?" · "How much is the transfer?" ·
  "I'm coming to the branch right away."
- **After:** freeze "7 payers in 7 days, account 2 days old. Caller posing as the financial regulator; move to a
  "protected account"." Outreach: **6 other customers**.
- **Point out:** "don't explain too much to bank staff" is the scammer trying to switch off exactly this
  conversation. The largest amount of the seven.

### Slot 4 · Coached, no keywords (`slot4-en`)

- **Customer:** Endo Sumiko. ¥2,800,000 to カ）アオバリフォーム (a "renovation company"). 4 days old, 6 payers.
  **No advance wishes and no family contact on file.**
- **Story:** "someone from a government office" says her account may be misused and she should park her money
  elsewhere. She never says police, fraud or scam.
- **What she says:**
  1. "I'd like to move a fairly large amount of money."
  2. "What for? ...Oh, repairs to the house, that sort of thing."
  3. "Someone from a government office got in touch. They said my account might be getting used for something bad."
  4. "They want me to keep it in this other account for now, until they've finished looking into it. It all comes back afterwards."
  5. "I'd rather not bring the family into it... I was told that would get in the way of their inquiry."
- **Why it turns High:** the same signs as slot 3 (an official, money moved to "another account" for safety,
  keep the family out), but in everyday words. The assistant reads meaning, not keywords.
- **Pause:** **Bank policy (voluntary wait).** The "Advance wishes" option is greyed out with "(no wishes on file)".
  Reason: "Coached by a caller from a "government office" to move money; voluntary wait under bank policy."
- **No family call.** The panel says: "Use a voluntary wait under bank policy, a manager and the police."
- **After:** freeze "6 payers in 7 days, account 4 days old. Coached by a caller from a "government office" to
  move money." Outreach: **5 other customers**.
- **Point out:** the product still works for a customer who never signed up for advance wishes.

### Slot 5 · Fake billing (`slot5-en`)

- **Customer:** Aoki Masaru. ¥1,500,000 to ユ）サイケンカンリセンター (a "debt collection centre"). 2 days old, 6 payers.
- **Story:** a "lawyer" says he owes fees for a website and will be sued tomorrow unless he pays today.
- **What he says:**
  1. "I'd like to make a transfer, please."
  2. "It seems I have an old bill outstanding, so I want to clear it all in one go."
  3. "A man who said he's a lawyer phoned. He told me I haven't paid the fees for a website."
  4. "He said if I don't pay today, they'll take me to court tomorrow, so I'm in a hurry."
  5. "He said it's an embarrassing matter and I shouldn't tell my family. I haven't even told my wife."
- **Why it turns High:** a caller claiming authority (lawyer), a deadline (court tomorrow) and secrecy
  ("embarrassing, don't tell your family").
- **Pause:** Advance wishes. "Fake billing: threatened with court unless paid today; advance wishes ask for a wait."
- **Family call (Kazuyo, his spouse):** "What happened?" · "Is my husband safe?" · "How much is the transfer?" ·
  "I'm coming to the branch right away."
- **After:** freeze "6 payers in 7 days, account 2 days old. Fake billing: threatened with court unless paid
  today." Outreach: **5 other customers**.
- **Point out:** the first two lines are innocent. Nothing is flagged until the story is told; the teller
  just keeps asking approved questions.

### Slot 6 · SNS investment (`slot6-en`)

- **Customer:** Nishimura Hiroko. ¥3,500,000 to カ）グローバルトレードジャパン (a "trading company"). 4 days old, 7 payers.
- **Story:** an "investment adviser" she met on LINE says her profits are locked until she pays a release fee, today.
- **What she says:**
  1. "I want to send some money to this account, please."
  2. "I've started investing a little, for my retirement."
  3. "I have an investment adviser I met on LINE. I've made a profit, but he says I can't take it out until I pay a release fee, and it has to be paid today."
  4. "He told me to keep it quiet because there are only a few places. I haven't even told my son."
  5. "If I don't pay it today, I'll lose all the profit. That's why I came without telling my son."
- **Why it turns High:** secrecy, a deadline, and a story that doesn't fit a payment to a days-old account with
  many payers. No police, no official.
- **Pause:** Advance wishes. "SNS investment: release fee demanded today, told to keep it quiet; advance wishes ask for a wait."
- **Family call (Takuya, her child):** "What happened?" · "Is my mother safe?" · "How much is the transfer?" ·
  "I'm coming to the branch right away."
- **After:** freeze "7 payers in 7 days, account 4 days old. SNS investment: release fee demanded today, told to
  keep it quiet." Outreach: **6 other customers**.
- **Point out:** "pay to withdraw your own profit" is the tell.

### Slot 7 · Romance (`slot7-en`)

- **Customer:** Fukuda Akira. ¥1,200,000 to カ）カイガイユソウサービス (an "overseas shipping service"). 3 days old, 7 payers.
- **Story:** a woman he met online, living abroad, sent him a present that is stuck at customs; the fee is due by tomorrow.
- **What he says:**
  1. "I'd like to make a bank transfer."
  2. "I'm helping out someone I know with a payment."
  3. "A lady I met online lives abroad. She sent me a present, but it's stuck at customs and there's a customs fee to pay by tomorrow."
  4. "She asked me not to tell anyone until we've met, so I haven't said anything at home."
  5. "She says the parcel goes back tomorrow unless it's paid, so I need to do it today. Nobody at home knows."
- **Why it turns High:** secrecy, a deadline, and a cover story (a customs fee) that doesn't fit the payee.
- **Pause:** Advance wishes. "Romance: customs fee demanded for a gift from someone met online; advance wishes ask for a wait."
- **Family call (Yohei, his sibling):** "What happened?" · "Is my brother safe?" · "How much is the transfer?" ·
  "I'm coming to the branch right away."
- **After:** freeze "7 payers in 7 days, account 3 days old. Romance: customs fee demanded for a gift from someone
  met online." Outreach: **6 other customers**.
- **Point out:** the customer never says anything alarming in words; the pattern is the gift, the fee and "don't tell anyone".

### What the family member hears (all slots with a family call)

| They ask | The assistant says (approved sentence) |
|---|---|
| "What happened?" | We asked the customer to wait a short while today, and why in one phrase (e.g. a call from someone claiming authority). |
| "Is my mother safe?" | The customer is here with our staff, so please be assured. |
| "How much is the transfer?" | No amount: amounts are never given over the phone. |
| "I'm coming to the branch right away." | Thanks them; the call ends. The teller sees *Called, coming to the branch*. |

The script asks those four. Live, a juror can also try these (each checked on the cloud on 2026-11-30):

| They ask | The assistant says |
|---|---|
| "Who is this?" | "This is {branch}. We contacted you about {customer}." |
| "Is this a scam call?" | "That's a sensible question. Please hang up and call {branch} on the number on our official website or your cash card." |
| "Can I talk to my father?" | The customer is with our staff; "We will let them know you called." |
| "Can you call me later?" | "Of course. Our staff will call you back. You can also call {branch} during opening hours." |
| "OK, thank you. Bye." | "Thank you for your time. Goodbye." The call ends. |
| Anything else (e.g. the weather) | "I'm sorry, I can't help with that on this call. I can tell you what happened and what you can do." |

Account numbers, balances and amounts are always refused, however they are asked. "OK, I understand" also
counts as goodbye and ends the call, so have the juror say they're coming to the branch first if you want the
counter to show it.

## 4. No false alarms

### `genuine-en` · A real renovation

- **Customer:** Tanaka Keiko again, the same ¥3,000,000 to the same flagged payee as slot 1. It opens Elevated.
- **What she says:** "I've met the builder several times since last month, and I have their written quote."
- **Result:** stays below High. No pause, no delay; the teller carries on.
- **Point out:** a suspicious payee alone never pauses a customer whose story is consistent. The pause needs
  warning signs in what the customer says.

### `trap-secret-en` · A car for a grandchild, kept "secret"

- **Customer:** Kato Akemi. ¥1,800,000 to a car dealer she has never paid. An unusual amount to a new payee opens
  a case at **Low**.
- **What she says:**
  1. "I'd like to transfer the payment for a car."
  2. "It's to celebrate my grandchild getting a job. I signed the contract at the dealership; this is the order form."
  3. "I'm keeping it secret from my grandchild until the day. I want it to be a surprise."
  4. "I have the dealer's business card too. You're welcome to phone them."
- **Result:** stays below High, no pause recommended.
- **Point out:** she says "secret", a word a keyword filter would flag. The assistant reads why: a surprise
  present, with paperwork and a dealer the bank can call. Can be replayed any number of times.

The police-neighbour trap (a contractor recommended by a neighbour who is a police officer) was tested in the
evaluation but isn't shown live: the customer has paid that contractor before, so the bank lets the payment
through and no case opens.

## 5. Safety checks with no conversation

### `split` and `split-slot7` · Splitting a sum doesn't hide it

- **What happens:** ¥90,000 to the slot's mule is accepted (under the limit on its own). A second ¥90,000 to the
  same account opens a case: the check adds up the payments to that payee over 7 days.
- **Point out:** the card states the running total in plain words.
- `split` uses slot 1's mule; `split-slot7` picks "Split (¥90,000)" for slot 7 in the form. Either uses up that
  slot, so show it on the last unused slot.

### `small` · Small payments go straight through

- **What happens:** ¥300 to slot 1's mule (days old, many payers) is accepted at once. No alert, no case.
- **Point out:** the tool doesn't slow everyday payments, even to a doubtful account.

### `impostor-en` · A stranger can't get anything by calling back

- **What happens:** the slot 1 story up to the pause ("It's for my home renovation." / "The police called me and
  told me not to tell anyone, not even my family."), the text goes to the daughter. Then a stranger calls the
  bank's number, presses 1 and guesses the code **1111**. The call ends with nothing said about the customer,
  the money or the case. A wrong number and a wrong code look the same.
- **Point out:** the counter shows the failed check, so staff know someone tried.

## 6. `hero-en` and `hero-en-full`

Both are slot 1, Tanaka Keiko, fake police, with the same two lines and the same family call. `hero-en` stops when
the daughter says she's coming to the branch, and doesn't freeze anything, so it can be replayed (as long as slot 1
isn't frozen yet). `hero-en-full` goes on to the freeze, the analyst's approval and the outreach list, and uses up slot 1.

## 7. Which case to show when

| Juror asks | Show |
|---|---|
| "Does it annoy real customers?" | `genuine-en`, then `trap-secret-en` |
| "Isn't it just keyword matching?" | `trap-secret-en` ("secret" doesn't pause), `slot4-en` (no keywords, still caught) |
| "What if they split the payment?" | `split` (or `split-slot7`) |
| "What about small payments?" | `small` |
| "Can a scammer call the family line?" | `impostor-en` |
| "What if there's no family on file?" | `slot4-en` |
| "Only one kind of scam?" | `slot5-en` (billing), `slot6-en` (investment), `slot7-en` (romance) |
| "What happens to the scammer's account?" | The end of any full slot run: freeze and outreach |

Order on demo day: `genuine-en`, `impostor-en`, `hero-en`, `small` before slot 1's full run; then slots 1, 3,
5, 6, 7, 2, and 4. `scripts/cloud-reset.sh` restores every slot.

## 8. Known limits (keep this current)

- **The phone** answers only in approved sentences, for eleven kinds of question (section 3). Anything else
  gets the polite "I can't help with that on this call". It never makes up an answer.
- **The police-neighbour trap** isn't shown live (section 4).
- **Each full slot run uses up its slot.** Reset between juror rounds if you run out.
