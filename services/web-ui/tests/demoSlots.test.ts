/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEMO_LINES, glossFor, sampleLinesFor } from "../src/demoLines";
import { DEMO_GENUINE, DEMO_SLOTS } from "../src/demoSlots";

const root = resolve(process.cwd(), "../..");
const json = (path: string) => JSON.parse(readFileSync(resolve(root, path), "utf8"));
const manifest = json("seed/manifest.json");
const accounts: { account_id: string; holder_name_kana: string }[] = json("seed/bank/accounts.json");
const customers: { customer_ref: string; display_name_ja: string }[] = json("seed/bank/customers.json");

describe("demo slots match the seed", () => {
  it("copies every slot field from the manifest", () => {
    expect(DEMO_SLOTS).toHaveLength(manifest.slots.length);
    const keys = ["slot", "story", "customer_ref", "account_id", "display_name_ja", "display_name_en", "amount_jpy", "payee_name_kana", "payee_account_id", "trusted_contact_phone_e164"] as const;
    DEMO_SLOTS.forEach((s, i) => {
      for (const k of keys) expect(s[k], `slot ${s.slot} ${k}`).toBe(manifest.slots[i][k]);
    });
  });

  it("copies each trusted contact from the advance wishes", () => {
    for (const s of DEMO_SLOTS) {
      const seeded = `seed/case/advance-wishes/${s.customer_ref}.json`;
      // slot 1's wishes are the schema example itself
      const path = s.slot === 1 ? "schemas/examples/advance-wishes-tanaka.json" : seeded;
      const wishes = existsSync(resolve(root, path)) ? json(path) : null;
      const contact = wishes?.trusted_contacts[0];
      expect(s.contact?.display_name_ja, `slot ${s.slot}`).toBe(contact?.display_name);
      expect(s.trusted_contact_phone_e164, `slot ${s.slot}`).toBe(contact?.phone_e164 ?? null);
    }
  });

  it("copies the genuine scenarios", () => {
    expect(DEMO_GENUINE.map((g) => g.id)).toEqual(manifest.legit_scenarios.map((l: { id: string }) => l.id));
    DEMO_GENUINE.forEach((g, i) => {
      const { id, customer_ref, account_id, payee_account_id, amount_jpy } = manifest.legit_scenarios[i];
      expect(g).toMatchObject({ id, customer_ref, account_id, payee_account_id, amount_jpy });
      expect(g.payee_name_kana).toBe(accounts.find((a) => a.account_id === payee_account_id)?.holder_name_kana);
      expect(g.display_name_ja).toBe(customers.find((c) => c.customer_ref === customer_ref)?.display_name_ja);
    });
  });
});

describe("customer sample lines match the evaluation conversations", () => {
  const conversations: { id: string; customer_turns: string[] }[] = json("evals/copilot/conversations_new.json");
  const spike: { id: string; turns: { customer: string }[] }[] = json("spikes/gemma-copilot/conversations.json");
  const turns = (id: string) => conversations.find((c) => c.id === id)?.customer_turns ?? spike.find((c) => c.id === id)!.turns.map((t) => t.customer);
  const slot = (n: number) => DEMO_SLOTS[n - 1].customer_ref;
  const texts = (language: "ja" | "en", ref: string) => sampleLinesFor("customer", language, ref).map((l) => l.text);

  it.each([
    ["ja", slot(1), "A"], ["en", slot(1), json("services/case-svc/tests/fixtures/replay_en.json").A.customer_turns],
    ["ja", slot(2), "F"], ["en", slot(2), "F-en"],
    ["ja", slot(3), "G-ja"], ["en", slot(3), "G"],
    ["ja", slot(4), "E"], ["en", slot(4), "E-en"],
    ["ja", slot(5), "L"], ["en", slot(5), "L-en"],
    ["ja", slot(6), "M"], ["en", slot(6), "M-en"],
    ["ja", slot(7), "N"], ["en", slot(7), "N-en"],
    ["ja", "cust-0005", "C"], ["en", "cust-0005", "K"],
    ["ja", "cust-0008", "I"], ["en", "cust-0008", "I-en"],
    ["ja", "cust-0012", "H2"], ["en", "cust-0012", "H2-en"],
  ] as const)("%s lines of %s", (language, ref, source) => {
    expect(texts(language, ref)).toEqual(typeof source === "string" ? turns(source) : source);
  });

  it("has an English gloss for every Japanese line, and the English lines of the traps match their glosses", () => {
    for (const l of DEMO_LINES.filter((l) => l.language === "ja")) expect(glossFor(l.text), l.text).toBe(l.en);
    for (const ref of ["cust-0008", "cust-0012"]) expect(texts("en", ref)).toEqual(sampleLinesFor("customer", "ja", ref).map((l) => l.en));
  });

  it("asks after the right relative, and keeps the general lines for an unknown customer", () => {
    const safe = (ref?: string) => sampleLinesFor("contact", "ja", ref).find((l) => l.label_en === "Family: are they safe?")!.text;
    expect([1, 2, 3, 5, 6, 7].map((n) => safe(slot(n)))).toEqual(["母は大丈夫ですか？", "母は大丈夫ですか？", "父は大丈夫ですか？", "夫は大丈夫ですか？", "母は大丈夫ですか？", "兄は大丈夫ですか？"]);
    expect(safe(undefined)).toBe("母は大丈夫ですか？");
    expect(sampleLinesFor("contact", "en", slot(5)).map((l) => l.text)).toContain("Is my husband safe?");
    expect(glossFor("父は大丈夫ですか？")).toBe("Is my father safe?");
    expect(texts("ja", "cust-unknown")).toEqual(["リフォーム代なんです", "警察の人から電話があってね、誰にも言うなって言われてるの", "業者さんとは先月から何度も会って、見積もりももらっています", "孫の入学金なんです。娘と一緒に学校で手続きしました"]);
  });
});
