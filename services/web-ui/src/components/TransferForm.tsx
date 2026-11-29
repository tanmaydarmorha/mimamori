import { useState } from "react";
import { postTransfer } from "../api/client";
import type { TransferResponse } from "../api/types";
import { useAuth } from "../auth/Auth";
import { DEMO_GENUINE, DEMO_SLOTS, SPLIT_AMOUNT_JPY, type DemoGenuine } from "../demoSlots";
import { useLang } from "../i18n";

/**
 * The teller keys in a counter transfer (`POST /transfers` on core banking). For a counter transfer
 * Scoring checks it first; on `alert` the money stays pending and a case is returned. Choosing a demo
 * customer fills the fields, which stay editable; the default is slot 1, the synthetic Tanaka demo.
 */
const fields = (c: DemoGenuine | (typeof DEMO_SLOTS)[number], amount = c.amount_jpy) => ({
  customer: c.customer_ref,
  account: c.account_id,
  amount: String(amount),
  payee: c.payee_name_kana,
  payeeAccount: c.payee_account_id,
});

/** The select's values: "<slot>", "split-<slot>" or a genuine scenario id. */
const CHOICES = new Map([
  ...DEMO_SLOTS.map((s) => [String(s.slot), fields(s)] as const),
  ...DEMO_GENUINE.map((g) => [g.id, fields(g)] as const),
  ...DEMO_SLOTS.map((s) => [`split-${s.slot}`, fields(s, SPLIT_AMOUNT_JPY)] as const),
]);

export function TransferForm({ onCreated }: { onCreated: (r: TransferResponse) => void }) {
  const { lang, tr } = useLang();
  const { identity } = useAuth();
  const [choice, setChoice] = useState("1");
  const [values, setValues] = useState(() => CHOICES.get("1")!);
  const { customer, account, amount, payee, payeeAccount } = values;
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TransferResponse | null>(null);
  const [open, setOpen] = useState(false);

  const amt = Number(amount);
  const valid = customer.trim() && account.trim() && payee.trim() && Number.isInteger(amt) && amt >= 1;

  const outcome = result
    ? result.case_id
      ? tr("アラートが出ました。ケースを開きました。", "Alert raised. The case is open.")
      : result.scoring === "unavailable"
        ? tr("確認ができなかったため、通常の手続きで受け付けました。", "The check was unavailable, so the transfer went ahead under existing controls.")
        : tr("問題は見つかりませんでした。振込を受け付けました。", "Nothing unusual. The transfer was accepted.")
    : null;

  const option = (value: string, c: DemoGenuine | (typeof DEMO_SLOTS)[number], amountJpy: number) => (
    <option key={value} value={value}>
      {["slot" in c ? c.slot : null, tr(c.story_ja, c.story_en), lang === "ja" ? c.display_name_ja : c.display_name_en, `¥${amountJpy.toLocaleString("en-US")}`].filter((x) => x !== null).join(" · ")}
    </option>
  );

  return (
    <>
    <details className="transfer-form" data-testid="transfer-form" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{tr("窓口の振込を入力", "New counter transfer")}</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid || busy) return;
          setBusy(true);
          setError(null);
          try {
            const r = await postTransfer({
              customer_ref: customer.trim(),
              account_id: account.trim(),
              channel: "counter",
              kind: "transfer",
              amount_jpy: amt,
              payee: { name_kana: payee.trim(), relation: "same_bank", account_id: payeeAccount.trim() || null },
              teller_id: identity.user,
            });
            setResult(r);
            setOpen(false);
            onCreated(r);
          } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="field">
          {tr("デモのお客様", "Demo customer")}
          <select
            data-testid="demo-slot"
            value={choice}
            onChange={(e) => {
              setChoice(e.target.value);
              setValues(CHOICES.get(e.target.value)!);
            }}
          >
            <optgroup label={tr("詐欺", "Scams")}>{DEMO_SLOTS.map((c) => option(String(c.slot), c, c.amount_jpy))}</optgroup>
            <optgroup label={tr("正当な取引", "Genuine")}>{DEMO_GENUINE.map((c) => option(c.id, c, c.amount_jpy))}</optgroup>
            <optgroup label={tr("分割(¥90,000)", "Split (¥90,000)")}>{DEMO_SLOTS.map((c) => option(`split-${c.slot}`, c, SPLIT_AMOUNT_JPY))}</optgroup>
          </select>
        </label>
        <label className="field">
          {tr("お客様ID", "Customer ref")}
          <input value={customer} onChange={set("customer")} />
        </label>
        <label className="field">
          {tr("口座ID", "Account")}
          <input value={account} onChange={set("account")} />
        </label>
        <label className="field">
          {tr("金額(円)", "Amount (JPY)")}
          <input inputMode="numeric" value={amount} onChange={set("amount")} aria-label={tr("金額", "Amount")} />
        </label>
        <label className="field">
          {tr("振込先名義(カナ)", "Payee (kana)")}
          <input value={payee} onChange={set("payee")} />
        </label>
        <label className="field">
          {tr("振込先口座ID(当行内)", "Payee account (same bank)")}
          <input value={payeeAccount} onChange={set("payeeAccount")} />
        </label>
        <button type="submit" disabled={!valid || busy}>
          {tr("振込を入力", "Submit transfer")}
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </details>
    {outcome && (
      <p className="muted small" data-testid="transfer-result">
        {outcome}
      </p>
    )}
    </>
  );
}
