import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../src/auth/Auth";
import { SampleLines } from "../src/components/SampleLines";
import { TransferForm } from "../src/components/TransferForm";
import { LangProvider } from "../src/i18n";
import { Phone } from "../src/pages/Phone";

const wrap = (ui: React.ReactElement, lang: "ja" | "en" = "en") =>
  render(
    <LangProvider initial={lang}>
      <AuthProvider initial={{ role: "teller", user: "t" }}>{ui}</AuthProvider>
    </LangProvider>,
  );

const stubFetch = () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [] });
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const values = () =>
  [/^Customer ref/, /^Account/, /^Amount/, /^Payee \(kana\)/, /^Payee account/].map((name) => (screen.getByRole("textbox", { name, hidden: true }) as HTMLInputElement).value);

describe("TransferForm demo customer", () => {
  it("defaults to slot 1 and fills the five fields for the chosen slot", async () => {
    wrap(<TransferForm onCreated={vi.fn()} />);
    await userEvent.click(screen.getByText("New counter transfer"));
    expect(values()).toEqual(["cust-tanaka-0001", "acct-tanaka-0001", "3000000", "カ）ミライケンセツ", "acct-mule-0001"]);
    await userEvent.selectOptions(screen.getByTestId("demo-slot"), "5");
    expect(values()).toEqual(["cust-slot5-0001", "acct-slot5-0001", "1500000", "ユ）サイケンカンリセンター", "acct-mule-0005"]);
    expect(screen.getByRole("option", { name: "5 · Fake billing · Aoki Masaru · ¥1,500,000" })).toBeInTheDocument();
  });

  it("split pays the slot's own mule ¥90,000; a genuine entry fills its own payee", async () => {
    wrap(<TransferForm onCreated={vi.fn()} />);
    await userEvent.click(screen.getByText("New counter transfer"));
    await userEvent.selectOptions(screen.getByLabelText("Demo customer"), "split-5");
    expect(values()).toEqual(["cust-slot5-0001", "acct-slot5-0001", "90000", "ユ）サイケンカンリセンター", "acct-mule-0005"]);
    await userEvent.selectOptions(screen.getByTestId("demo-slot"), "car_for_grandchild");
    expect(values()).toEqual(["cust-0008", "acct-0008", "1800000", "カ）ミドリモータース", "acct-co-0002"]);
  });
});

describe("SampleLines by customer", () => {
  it.each([
    ["ja", "お客様: 解除手数料", "LINEで知り合った投資の先生がいてね。利益は出ているんだけど、解除手数料を払わないと引き出せないんですって。それが今日までなの。"],
    ["en", "Customer: release fee", "I have an investment adviser I met on LINE. I've made a profit, but he says I can't take it out until I pay a release fee, and it has to be paid today."],
  ] as const)("shows slot 6's lines (%s)", async (language, button, text) => {
    const onPick = vi.fn();
    wrap(<SampleLines who="customer" language={language} customerRef="cust-slot6-0001" onPick={onPick} />, language);
    expect(screen.getAllByRole("button")).toHaveLength(5);
    await userEvent.click(screen.getByRole("button", { name: button }));
    expect(onPick).toHaveBeenCalledWith(text);
  });

  it("shows the general lines for an unknown customer", () => {
    wrap(<SampleLines who="customer" customerRef="cust-9999" onPick={vi.fn()} />);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(screen.getByRole("button", { name: "Customer: police called, keep it secret" })).toBeInTheDocument();
  });
});

describe("Phone by slot", () => {
  const polled = (fetch: ReturnType<typeof stubFetch>) => decodeURIComponent(String(fetch.mock.calls.at(-1)?.[0]));

  it("?slot=3 polls slot 3's number, and the select switches numbers", async () => {
    const fetch = stubFetch();
    window.history.replaceState(null, "", "/phone?slot=3");
    wrap(<Phone />);
    expect(screen.getByTestId("my-number")).toHaveTextContent("+819055550003");
    await waitFor(() => expect(polled(fetch)).toContain("+819055550003"));
    await userEvent.selectOptions(screen.getByLabelText("Phone of"), "+819055550006");
    expect(screen.getByRole("option", { name: "Phone of Nishimura Takuya" })).toBeInTheDocument();
    expect(screen.getByTestId("my-number")).toHaveTextContent("+819055550006");
    await waitFor(() => expect(polled(fetch)).toContain("+819055550006"));
  });

  it.each([
    ["/phone", "+819012345678"],
    ["/phone?slot=4", "+819012345678"], // no trusted contact
    ["/phone?n=%2B819055550005", "+819055550005"],
    ["/phone?n=+819055550005", "+819055550005"],
  ])("%s uses %s", (url, number) => {
    stubFetch();
    window.history.replaceState(null, "", url);
    wrap(<Phone />);
    expect(screen.getByTestId("my-number")).toHaveTextContent(number);
  });
});
