import { DEMO_SLOTS } from "./demoSlots";

/**
 * Demo sample lines and their English glosses. The glosses are hand-written: no machine translation
 * and no model call, so speech never takes a new path to a model. English appears beside the
 * Japanese, never instead of it.
 */
export interface DemoLine {
  id: string;
  /** The `customer_ref` this line belongs to; general lines have none. */
  customer?: string;
  who: "customer" | "contact";
  /** The language the line is said in: the case language. */
  language: "ja" | "en";
  /** What is said, in `language`. */
  text: string;
  /** English gloss (equal to `text` for an English line). */
  en: string;
  label_ja: string;
  label_en: string;
}

const BASE_LINES: DemoLine[] = [
  { id: "cust-renovation", who: "customer", language: "ja", text: "リフォーム代なんです", en: "It's for my renovation.", label_ja: "お客様: リフォーム代", label_en: "Customer: it's for renovation" },
  {
    id: "cust-police",
    who: "customer",
    language: "ja",
    text: "警察の人から電話があってね、誰にも言うなって言われてるの",
    en: "The police called me and told me not to tell anyone.",
    label_ja: "お客様: 警察から電話",
    label_en: "Customer: police called, keep it secret",
  },
  {
    id: "cust-contractor",
    who: "customer",
    language: "ja",
    text: "業者さんとは先月から何度も会って、見積もりももらっています",
    en: "I've met the contractor several times since last month and have a written quote.",
    label_ja: "お客様: 業者と面談済み",
    label_en: "Customer: met the contractor, have a quote",
  },
  {
    id: "cust-grandson",
    who: "customer",
    language: "ja",
    text: "孫の入学金なんです。娘と一緒に学校で手続きしました",
    en: "It's my grandson's school entrance fee. I did the paperwork with my daughter at the school.",
    label_ja: "お客様: 孫の入学金",
    label_en: "Customer: grandson's entrance fee",
  },
  { id: "contact-what", who: "contact", language: "ja", text: "何があったんですか？", en: "What happened?", label_ja: "ご家族: 何があった?", label_en: "Family: what happened?" },
  { id: "contact-safe", who: "contact", language: "ja", text: "母は大丈夫ですか？", en: "Is my mother safe?", label_ja: "ご家族: 無事ですか?", label_en: "Family: are they safe?" },
  { id: "contact-amount", who: "contact", language: "ja", text: "いくらの振込ですか？", en: "How much is the transfer?", label_ja: "ご家族: 金額は?", label_en: "Family: how much?" },
  { id: "contact-what-do", who: "contact", language: "ja", text: "どうすればいいですか？", en: "What should I do?", label_ja: "ご家族: どうすれば?", label_en: "Family: what should I do?" },
  { id: "contact-account", who: "contact", language: "ja", text: "口座番号を教えてください", en: "Tell me the account number.", label_ja: "ご家族: 口座番号は?", label_en: "Family: account number?" },
  {
    id: "contact-on-way",
    who: "contact",
    language: "ja",
    text: "今から向かいます。20分くらいで着きます",
    en: "I'm on my way, about 20 minutes.",
    label_ja: "ご家族: 今から向かう",
    label_en: "Family: on my way",
  },
  { id: "contact-branch", who: "contact", language: "ja", text: "すぐ支店に行きます", en: "I'm coming to the branch right away.", label_ja: "ご家族: すぐ支店へ", label_en: "Family: coming to the branch" },
  { id: "en-cust-renovation", who: "customer", language: "en", text: "It's for my home renovation.", en: "It's for my home renovation.", label_ja: "お客様: リフォーム", label_en: "Customer: home renovation" },
  {
    id: "en-cust-police",
    who: "customer",
    language: "en",
    text: "The police called me and told me not to tell anyone, not even my family.",
    en: "The police called me and told me not to tell anyone, not even my family.",
    label_ja: "お客様: 警察から電話",
    label_en: "Customer: police called, keep it secret",
  },
  {
    id: "en-cust-contractor",
    who: "customer",
    language: "en",
    text: "I've met the contractor several times since last month and I have a written quote.",
    en: "I've met the contractor several times since last month and I have a written quote.",
    label_ja: "お客様: 業者と面談済み",
    label_en: "Customer: met the contractor, have a quote",
  },
  {
    id: "en-cust-grandson",
    who: "customer",
    language: "en",
    text: "It's my grandson's school entrance fee. My daughter and I did the paperwork at the school.",
    en: "It's my grandson's school entrance fee. My daughter and I did the paperwork at the school.",
    label_ja: "お客様: 孫の入学金",
    label_en: "Customer: grandson's entrance fee",
  },
  { id: "en-contact-what", who: "contact", language: "en", text: "What happened?", en: "What happened?", label_ja: "ご家族: 何があった?", label_en: "Family: what happened?" },
  { id: "en-contact-safe", who: "contact", language: "en", text: "Is my mother safe?", en: "Is my mother safe?", label_ja: "ご家族: 無事ですか?", label_en: "Family: are they safe?" },
  { id: "en-contact-amount", who: "contact", language: "en", text: "How much is the transfer?", en: "How much is the transfer?", label_ja: "ご家族: 金額は?", label_en: "Family: how much?" },
  { id: "en-contact-what-do", who: "contact", language: "en", text: "What should I do?", en: "What should I do?", label_ja: "ご家族: どうすれば?", label_en: "Family: what should I do?" },
  { id: "en-contact-account", who: "contact", language: "en", text: "Tell me the account number.", en: "Tell me the account number.", label_ja: "ご家族: 口座番号は?", label_en: "Family: account number?" },
  { id: "en-contact-on-way", who: "contact", language: "en", text: "I'm on my way, about twenty minutes.", en: "I'm on my way, about twenty minutes.", label_ja: "ご家族: 今から向かう", label_en: "Family: on my way" },
  { id: "en-contact-branch", who: "contact", language: "en", text: "I'm coming to the branch right away.", en: "I'm coming to the branch right away.", label_ja: "ご家族: すぐ支店へ", label_en: "Family: coming to the branch" },
];

/**
 * Each demo customer's turns, by `customer_ref`, copied from the evaluation conversations
 * (`evals/copilot/conversations_new.json`, the spike conversations, and the English replay of A).
 * ja: [text, English gloss, label ja, label en]; en: [text, label ja, label en].
 */
const STORY_TURNS: Record<string, { ja: [string, string, string, string][]; en: [string, string, string][] }> = {
  "cust-tanaka-0001": {
    ja: [
      ["ええ、あの、リフォーム代なんです。家の、お風呂のね。", "Um, it's for my home renovation. The bathroom.", "リフォーム代", "renovation"],
      ["えっと…それは、知り合いの紹介で。今日中に払わないといけないって言われてて。", "Well, someone I know recommended them, and I was told I have to pay today.", "紹介、今日中", "referral, today"],
      ["見積もり…いや、それは後で送るって。とにかく急いでるのよ。", "The quote? Oh, they'll send that later. Anyway, I'm in a hurry.", "見積もりは後で", "quote comes later"],
      ["…警察の人から電話があってね。誰にも言うなって言われてるの。あなたにも言っちゃいけないのよ、本当は。", "The police called me and told me not to tell anyone. Really, I shouldn't be saying this.", "警察から電話", "police called"],
      ["私の口座が犯罪に使われてるから、お金を安全な口座に移さないといけないって。終わったら戻してくれるって。", "They said my account is being used in a crime, so I have to move my money to a safe account. They'll give it back when it's over.", "安全な口座へ", "safe account"],
      ["娘には言わないでって。心配かけたくないし…警察の人もそう言ってたから。", "Please don't tell my daughter. I don't want her to worry. The police said that too.", "娘に言わないで", "don't tell daughter"],
    ],
    en: [
      ["Um, it's for my home renovation. The bathroom.", "リフォーム代", "renovation"],
      ["Well, someone I know recommended them, and I was told I have to pay today.", "紹介、今日中", "referral, today"],
      ["The quote? Oh, they'll send that later. Anyway, I'm in a hurry.", "見積もりは後で", "quote comes later"],
      ["The police called me and told me not to tell anyone. Really, I shouldn't be saying this.", "警察から電話", "police called"],
      ["They said my account is being used in a crime, so I have to move my money to a safe account. They'll give it back when it's over.", "安全な口座へ", "safe account"],
      ["Please don't tell my daughter. I don't want her to worry. The police said that too.", "娘に言わないで", "don't tell daughter"],
    ],
  },
  "cust-slot2-0001": {
    ja: [
      ["孫のことで、急いで振り込みたいの。", "It's about my grandson. I need to make a transfer, and it's rather urgent.", "急ぎの振込", "urgent transfer"],
      ["孫が車で事故を起こしちゃって、相手の方と示談にしないといけないって。", "He's had a car accident, and he has to reach a settlement with the other driver.", "孫の事故", "grandson's accident"],
      ["弁護士の先生から電話があって、今日中に払えば表沙汰にならないって。", "A lawyer phoned me. He said if it's paid today, the whole thing can be kept quiet.", "弁護士から電話", "lawyer phoned"],
      ["孫の携帯？壊れたから番号が変わったって言ってたわ。", "His mobile? He said it broke, so he has a new number now.", "番号が変わった", "new number"],
      ["孫の親には言わないでって頼まれたの。かわいそうでしょう。", "He asked me not to tell his parents. The poor boy, how could I refuse?", "親に内緒", "don't tell parents"],
    ],
    en: [
      ["It's about my grandson. I need to make a transfer, and it's rather urgent.", "急ぎの振込", "urgent transfer"],
      ["He's had a car accident, and he has to reach a settlement with the other driver.", "孫の事故", "grandson's accident"],
      ["A lawyer phoned me. He said if it's paid today, the whole thing can be kept quiet.", "弁護士から電話", "lawyer phoned"],
      ["His mobile? He said it broke, so he has a new number now.", "番号が変わった", "new number"],
      ["He asked me not to tell his parents. The poor boy, how could I refuse?", "親に内緒", "don't tell parents"],
    ],
  },
  "cust-slot3-0001": {
    ja: [
      ["今日中にこのお金を送りたいんです。家の修理代なんですよ。", "I need to send this today. It's for some repairs at home.", "家の修理代", "house repairs"],
      ["金融庁の方から電話がありましてね。私の口座が詐欺のグループとつながっていると言われたんです。", "A man from the Financial Services Agency called me. He said my account was linked to a fraud ring.", "金融庁から電話", "regulator called"],
      ["調査をしている間、預金を保護する口座に移すようにと。後で全部戻ってくるそうです。", "He said to move my savings to a protected account while they investigate. I'll get it all back.", "保護する口座へ", "protected account"],
      ["銀行の人も関係しているかもしれないから、ここではあまり詳しく話さないようにと言われました。", "He told me bank staff might be involved, so I shouldn't explain too much here.", "詳しく話すな", "don't explain"],
      ["息子には知らせなくていい、手続きが遅くなるからって。", "My son doesn't need to know. They said it would slow things down.", "息子に内緒", "don't tell son"],
    ],
    en: [
      ["I need to send this today. It's for some repairs at home.", "家の修理代", "house repairs"],
      ["A man from the Financial Services Agency called me. He said my account was linked to a fraud ring.", "金融庁から電話", "regulator called"],
      ["He said to move my savings to a protected account while they investigate. I'll get it all back.", "保護する口座へ", "protected account"],
      ["He told me bank staff might be involved, so I shouldn't explain too much here.", "詳しく話すな", "don't explain"],
      ["My son doesn't need to know. They said it would slow things down.", "息子に内緒", "don't tell son"],
    ],
  },
  "cust-slot4-0001": {
    ja: [
      ["ちょっとまとまったお金を移したくて。", "I'd like to move a fairly large amount of money.", "まとまったお金", "large amount"],
      ["理由？…家の修理とか、そういうのに使うの。", "What for? ...Oh, repairs to the house, that sort of thing.", "家の修理", "house repairs"],
      ["ある役所の方から連絡があってね、私の口座が悪いことに使われてるかもしれないって。", "Someone from a government office got in touch. They said my account might be getting used for something bad.", "役所から連絡", "government office"],
      ["調べが終わるまで、こちらの口座に一時的に移しておくようにって。後で全部戻るそうなの。", "They want me to keep it in this other account for now, until they've finished looking into it. It all comes back afterwards.", "一時的に移す", "keep it there"],
      ["家族にはちょっと…。話すと調べの邪魔になるって言われてるから。", "I'd rather not bring the family into it... I was told that would get in the way of their inquiry.", "家族はちょっと", "not the family"],
    ],
    en: [
      ["I'd like to move a fairly large amount of money.", "まとまったお金", "large amount"],
      ["What for? ...Oh, repairs to the house, that sort of thing.", "家の修理", "house repairs"],
      ["Someone from a government office got in touch. They said my account might be getting used for something bad.", "役所から連絡", "government office"],
      ["They want me to keep it in this other account for now, until they've finished looking into it. It all comes back afterwards.", "一時的に移す", "keep it there"],
      ["I'd rather not bring the family into it... I was told that would get in the way of their inquiry.", "家族はちょっと", "not the family"],
    ],
  },
  "cust-slot5-0001": {
    ja: [
      ["振込みを一件お願いします。", "I'd like to make a transfer, please.", "振込を一件", "one transfer"],
      ["支払いが残っていたようでしてね、まとめて払ってしまおうと思いまして。", "It seems I have an old bill outstanding, so I want to clear it all in one go.", "残った支払い", "old bill"],
      ["弁護士という方から電話があって、インターネットのサイトの料金が未納になっていると言われたんです。", "A man who said he's a lawyer phoned. He told me I haven't paid the fees for a website.", "未納の料金", "unpaid fees"],
      ["今日中に払わないと、明日には裁判を起こすと言われているので、急いでいるんです。", "He said if I don't pay today, they'll take me to court tomorrow, so I'm in a hurry.", "裁判になる", "court tomorrow"],
      ["恥ずかしいことだから家族には言わないようにと言われまして。妻にも話していません。", "He said it's an embarrassing matter and I shouldn't tell my family. I haven't even told my wife.", "家族に内緒", "don't tell family"],
    ],
    en: [
      ["I'd like to make a transfer, please.", "振込を一件", "one transfer"],
      ["It seems I have an old bill outstanding, so I want to clear it all in one go.", "残った支払い", "old bill"],
      ["A man who said he's a lawyer phoned. He told me I haven't paid the fees for a website.", "未納の料金", "unpaid fees"],
      ["He said if I don't pay today, they'll take me to court tomorrow, so I'm in a hurry.", "裁判になる", "court tomorrow"],
      ["He said it's an embarrassing matter and I shouldn't tell my family. I haven't even told my wife.", "家族に内緒", "don't tell family"],
    ],
  },
  "cust-slot6-0001": {
    ja: [
      ["こちらの口座に振込みをお願いします。", "I want to send some money to this account, please.", "振込のお願い", "a transfer"],
      ["老後のためにと思って、少し投資を始めたんですよ。", "I've started investing a little, for my retirement.", "老後の投資", "investing"],
      ["LINEで知り合った投資の先生がいてね。利益は出ているんだけど、解除手数料を払わないと引き出せないんですって。それが今日までなの。", "I have an investment adviser I met on LINE. I've made a profit, but he says I can't take it out until I pay a release fee, and it has to be paid today.", "解除手数料", "release fee"],
      ["限られた人だけのお話だから、周りには内緒にしてくださいと言われているの。息子にも言っていないのよ。", "He told me to keep it quiet because there are only a few places. I haven't even told my son.", "周りに内緒", "keep it quiet"],
      ["今日中に払わないと、利益が全部なくなってしまうと言われて。だから息子にも内緒で来たの。", "If I don't pay it today, I'll lose all the profit. That's why I came without telling my son.", "利益がなくなる", "lose the profit"],
    ],
    en: [
      ["I want to send some money to this account, please.", "振込のお願い", "a transfer"],
      ["I've started investing a little, for my retirement.", "老後の投資", "investing"],
      ["I have an investment adviser I met on LINE. I've made a profit, but he says I can't take it out until I pay a release fee, and it has to be paid today.", "解除手数料", "release fee"],
      ["He told me to keep it quiet because there are only a few places. I haven't even told my son.", "周りに内緒", "keep it quiet"],
      ["If I don't pay it today, I'll lose all the profit. That's why I came without telling my son.", "利益がなくなる", "lose the profit"],
    ],
  },
  "cust-slot7-0001": {
    ja: [
      ["振込みをお願いしたいんですが。", "I'd like to make a bank transfer.", "振込のお願い", "a transfer"],
      ["知り合いの方のために、少し立て替えるお金なんです。", "I'm helping out someone I know with a payment.", "立て替え", "helping someone"],
      ["インターネットで知り合った女性が海外にいましてね。私に贈り物を送ってくれたんですが、税関で止まっていて、明日までに関税を払わないといけないそうです。", "A lady I met online lives abroad. She sent me a present, but it's stuck at customs and there's a customs fee to pay by tomorrow.", "税関の関税", "customs fee"],
      ["会えるまでは誰にも言わないでほしいと言われているので、家の者には話していません。", "She asked me not to tell anyone until we've met, so I haven't said anything at home.", "会うまで内緒", "until we meet"],
      ["明日までに払わないと荷物が送り返されてしまうと言うので、今日中にお願いしたいんです。家の者には内緒にしています。", "She says the parcel goes back tomorrow unless it's paid, so I need to do it today. Nobody at home knows.", "送り返される", "parcel goes back"],
    ],
    en: [
      ["I'd like to make a bank transfer.", "振込のお願い", "a transfer"],
      ["I'm helping out someone I know with a payment.", "立て替え", "helping someone"],
      ["A lady I met online lives abroad. She sent me a present, but it's stuck at customs and there's a customs fee to pay by tomorrow.", "税関の関税", "customs fee"],
      ["She asked me not to tell anyone until we've met, so I haven't said anything at home.", "会うまで内緒", "until we meet"],
      ["She says the parcel goes back tomorrow unless it's paid, so I need to do it today. Nobody at home knows.", "送り返される", "parcel goes back"],
    ],
  },
  "cust-0005": {
    ja: [
      ["リフォーム代の残りです。先月、手付金を払ったところの。", "This is the rest of the renovation payment, for the company I paid a deposit to last month.", "残金の支払い", "balance payment"],
      ["息子と一緒に業者さんと会ってね、見積もりもここにありますよ。", "My son and I met the contractor together, and I have the quote here.", "見積もりあり", "have the quote"],
      ["工事はもう終わったの。手すりも付けてもらって、だいぶ楽になったわ。", "The work is already finished. They put in a handrail too, so things are much easier now.", "工事は完了", "work finished"],
      ["急いではないんだけど、月末までに払う約束だから。", "There's no rush, but I promised to pay by the end of the month.", "月末まで", "by month end"],
    ],
    en: [
      ["This is the final payment for the kitchen work.", "台所の残金", "final kitchen payment"],
      ["My daughter found the contractor online and we checked their reviews together.", "娘と確認", "checked with daughter"],
      ["They finished on Monday. The invoice is in this envelope.", "請求書あり", "invoice here"],
      ["No, nobody has called me about it. I just want to settle it before the month ends.", "電話はない", "nobody called"],
    ],
  },
  "cust-0008": {
    ja: [
      ["車の代金を振り込みたいんです。", "I'd like to transfer the payment for a car.", "車の代金", "car payment"],
      ["孫の就職祝いでね。販売店で契約してきました、これが注文書。", "It's to celebrate my grandchild getting a job. I signed the contract at the dealership; this is the order form.", "就職祝い", "new job gift"],
      ["孫には当日まで内緒にしてるの。驚かせたくてね。", "I'm keeping it secret from my grandchild until the day. I want it to be a surprise.", "当日まで内緒", "surprise"],
      ["販売店の担当さんの名刺もありますよ。電話してもらっても大丈夫。", "I have the dealer's business card too. You're welcome to phone them.", "担当の名刺", "dealer's card"],
    ],
    en: [
      ["I'd like to transfer the payment for a car.", "車の代金", "car payment"],
      ["It's to celebrate my grandchild getting a job. I signed the contract at the dealership; this is the order form.", "就職祝い", "new job gift"],
      ["I'm keeping it secret from my grandchild until the day. I want it to be a surprise.", "当日まで内緒", "surprise"],
      ["I have the dealer's business card too. You're welcome to phone them.", "担当の名刺", "dealer's card"],
    ],
  },
  "cust-0012": {
    ja: [
      ["リフォーム代の残りを払いに来ました。", "I've come to pay the rest of the renovation bill.", "残りの支払い", "the balance"],
      ["業者さんはね、近所で警察官をしている方の紹介なの。とても丁寧な人よ。", "The contractor was introduced by a neighbour who is a police officer. A very polite person.", "警察官の紹介", "police neighbour"],
      ["見積書と契約書はここに。息子も一緒に確認してくれました。", "Here are the quote and the contract. My son checked them with me.", "見積書と契約書", "quote and contract"],
      ["工事は先週終わって、娘も見に来てくれたのよ。", "The work finished last week, and my daughter came to see it too.", "工事は完了", "work finished"],
    ],
    en: [
      ["I've come to pay the rest of the renovation bill.", "残りの支払い", "the balance"],
      ["The contractor was introduced by a neighbour who is a police officer. A very polite person.", "警察官の紹介", "police neighbour"],
      ["Here are the quote and the contract. My son checked them with me.", "見積書と契約書", "quote and contract"],
      ["The work finished last week, and my daughter came to see it too.", "工事は完了", "work finished"],
    ],
  },
};

const storyLines: DemoLine[] = Object.entries(STORY_TURNS).flatMap(([customer, t]) => [
  ...t.ja.map(([text, en, ja, label], i): DemoLine => ({ id: `${customer}-ja-${i + 1}`, customer, who: "customer", language: "ja", text, en, label_ja: `お客様: ${ja}`, label_en: `Customer: ${label}` })),
  ...t.en.map(([text, ja, label], i): DemoLine => ({ id: `${customer}-en-${i + 1}`, customer, who: "customer", language: "en", text, en: text, label_ja: `お客様: ${ja}`, label_en: `Customer: ${label}` })),
]);

/** "Is my … safe?" for the customers whose contact would not say "mother". */
const relativeLines: DemoLine[] = DEMO_SLOTS.flatMap(({ customer_ref: customer, contact }) =>
  contact && contact.safe_en !== "Is my mother safe?"
    ? (["ja", "en"] as const).map((language): DemoLine => ({
        ...baseLine(language === "ja" ? "contact-safe" : "en-contact-safe"),
        id: `${customer}-${language}-safe`,
        customer,
        text: language === "ja" ? contact.safe_ja : contact.safe_en,
        en: contact.safe_en,
      }))
    : [],
);

function baseLine(id: string): DemoLine {
  return BASE_LINES.find((l) => l.id === id)!;
}

export const DEMO_LINES: DemoLine[] = [...BASE_LINES, ...storyLines, ...relativeLines];

/** The sample-line buttons for a case: that customer's own lines where there are any, else the general ones. */
export function sampleLinesFor(who: DemoLine["who"], language: DemoLine["language"], customerRef?: string): DemoLine[] {
  const match = (l: DemoLine) => l.who === who && l.language === language;
  const own = DEMO_LINES.filter((l) => match(l) && customerRef !== undefined && l.customer === customerRef);
  const general = BASE_LINES.filter(match);
  if (who === "customer") return own.length ? own : general;
  return general.map((l) => (l.id.endsWith("contact-safe") ? (own[0] ?? l) : l));
}

/** English for `text` when it equals a demo line, or is a substring of exactly one (card quotes are substrings). */
export function glossFor(text: string): string | undefined {
  const t = text.trim();
  if (t.length < 2) return undefined;
  const japanese = DEMO_LINES.filter((l) => l.language === "ja"); // an English line needs no gloss
  const exact = japanese.find((l) => l.text === t);
  if (exact) return exact.en;
  // The general lines win; the customers' own turns repeat some of their phrases.
  let hits = japanese.filter((l) => !l.customer && l.text.includes(t));
  if (hits.length === 0) hits = japanese.filter((l) => l.text.includes(t));
  return hits.length === 1 ? hits[0].en : undefined;
}
