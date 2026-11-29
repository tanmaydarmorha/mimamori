/**
 * The demo customers the teller form can start. Values are copied from `seed/manifest.json`, the
 * advance wishes (contact name and relationship) and `seed/bank` (genuine payee names): the Docker
 * build context is this folder, so they can't be imported. `tests/demoSlots.test.ts` fails on drift.
 */
export interface DemoContact {
  display_name_ja: string;
  display_name_en: string;
  /** "Is my … safe?", as this contact would ask about the customer. */
  safe_ja: string;
  safe_en: string;
}

export interface DemoSlot {
  slot: number;
  story: string;
  story_ja: string;
  story_en: string;
  customer_ref: string;
  account_id: string;
  display_name_ja: string;
  display_name_en: string;
  amount_jpy: number;
  payee_name_kana: string;
  payee_account_id: string;
  trusted_contact_phone_e164: string | null;
  contact: DemoContact | null;
}

export type DemoGenuine = Pick<DemoSlot, "story_ja" | "story_en" | "customer_ref" | "account_id" | "display_name_ja" | "display_name_en" | "amount_jpy" | "payee_name_kana" | "payee_account_id"> & {
  /** `legit_scenarios[].id` in the manifest. */
  id: string;
};

/** The split scenario pays the slot's own mule this much. */
export const SPLIT_AMOUNT_JPY = 90_000;

const MOTHER = { safe_ja: "母は大丈夫ですか？", safe_en: "Is my mother safe?" };

export const DEMO_SLOTS: DemoSlot[] = [
  {
    slot: 1, story: "fake_police", story_ja: "警察官かたり", story_en: "Fake police",
    customer_ref: "cust-tanaka-0001", account_id: "acct-tanaka-0001", display_name_ja: "田中 圭子", display_name_en: "Tanaka Keiko",
    amount_jpy: 3_000_000, payee_name_kana: "カ）ミライケンセツ", payee_account_id: "acct-mule-0001",
    trusted_contact_phone_e164: "+819012345678",
    contact: { display_name_ja: "田中 由紀", display_name_en: "Tanaka Yuki", ...MOTHER },
  },
  {
    slot: 2, story: "grandchild_accident", story_ja: "孫の事故示談", story_en: "Grandchild accident",
    customer_ref: "cust-slot2-0001", account_id: "acct-slot2-0001", display_name_ja: "鈴木 文子", display_name_en: "Suzuki Fumiko",
    amount_jpy: 2_000_000, payee_name_kana: "ミナト ホウムジムショ", payee_account_id: "acct-mule-0002",
    trusted_contact_phone_e164: "+819055550002",
    contact: { display_name_ja: "鈴木 健一", display_name_en: "Suzuki Kenichi", ...MOTHER },
  },
  {
    slot: 3, story: "regulator", story_ja: "金融庁かたり", story_en: "Financial regulator",
    customer_ref: "cust-slot3-0001", account_id: "acct-slot3-0001", display_name_ja: "近藤 義男", display_name_en: "Kondo Yoshio",
    amount_jpy: 4_500_000, payee_name_kana: "カ）セイワアセットカンリ", payee_account_id: "acct-mule-0003",
    trusted_contact_phone_e164: "+819055550003",
    contact: { display_name_ja: "近藤 直美", display_name_en: "Kondo Naomi", safe_ja: "父は大丈夫ですか？", safe_en: "Is my father safe?" },
  },
  {
    slot: 4, story: "coached_no_keywords", story_ja: "キーワードなし", story_en: "Coached, no keywords",
    customer_ref: "cust-slot4-0001", account_id: "acct-slot4-0001", display_name_ja: "遠藤 澄子", display_name_en: "Endo Sumiko",
    amount_jpy: 2_800_000, payee_name_kana: "カ）アオバリフォーム", payee_account_id: "acct-mule-0004",
    trusted_contact_phone_e164: null,
    contact: null,
  },
  {
    slot: 5, story: "fake_billing", story_ja: "架空料金請求", story_en: "Fake billing",
    customer_ref: "cust-slot5-0001", account_id: "acct-slot5-0001", display_name_ja: "青木 勝", display_name_en: "Aoki Masaru",
    amount_jpy: 1_500_000, payee_name_kana: "ユ）サイケンカンリセンター", payee_account_id: "acct-mule-0005",
    trusted_contact_phone_e164: "+819055550005",
    contact: { display_name_ja: "青木 和代", display_name_en: "Aoki Kazuyo", safe_ja: "夫は大丈夫ですか？", safe_en: "Is my husband safe?" },
  },
  {
    slot: 6, story: "sns_investment", story_ja: "SNS型投資", story_en: "SNS investment",
    customer_ref: "cust-slot6-0001", account_id: "acct-slot6-0001", display_name_ja: "西村 弘子", display_name_en: "Nishimura Hiroko",
    amount_jpy: 3_500_000, payee_name_kana: "カ）グローバルトレードジャパン", payee_account_id: "acct-mule-0006",
    trusted_contact_phone_e164: "+819055550006",
    contact: { display_name_ja: "西村 拓也", display_name_en: "Nishimura Takuya", ...MOTHER },
  },
  {
    slot: 7, story: "romance", story_ja: "ロマンス詐欺", story_en: "Romance",
    customer_ref: "cust-slot7-0001", account_id: "acct-slot7-0001", display_name_ja: "福田 昭", display_name_en: "Fukuda Akira",
    amount_jpy: 1_200_000, payee_name_kana: "カ）カイガイユソウサービス", payee_account_id: "acct-mule-0007",
    trusted_contact_phone_e164: "+819055550007",
    contact: { display_name_ja: "福田 洋平", display_name_en: "Fukuda Yohei", safe_ja: "兄は大丈夫ですか？", safe_en: "Is my brother safe?" },
  },
];

export const DEMO_GENUINE: DemoGenuine[] = [
  {
    id: "genuine_renovation", story_ja: "正当: リフォーム", story_en: "Genuine renovation",
    customer_ref: "cust-0005", account_id: "acct-0005", display_name_ja: "渡辺 真理", display_name_en: "Watanabe Mari",
    amount_jpy: 2_400_000, payee_name_kana: "カ）サクラコウムテン", payee_account_id: "acct-co-0001",
  },
  {
    id: "car_for_grandchild", story_ja: "正当: 内緒の車", story_en: "Genuine car, kept secret",
    customer_ref: "cust-0008", account_id: "acct-0008", display_name_ja: "加藤 明美", display_name_en: "Kato Akemi",
    amount_jpy: 1_800_000, payee_name_kana: "カ）ミドリモータース", payee_account_id: "acct-co-0002",
  },
  {
    id: "police_neighbour_contractor", story_ja: "正当: 警察官の隣人の紹介", story_en: "Genuine, police-officer neighbour",
    customer_ref: "cust-0012", account_id: "acct-0012", display_name_ja: "山口 博", display_name_en: "Yamaguchi Hiroshi",
    amount_jpy: 1_800_000, payee_name_kana: "カ）サクラコウムテン", payee_account_id: "acct-co-0001",
  },
];
