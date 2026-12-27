// Draws the Chapter 8 token, probability and retrieval boards; every number comes from language.ts. Owner: Majid.
import { contentWords, decide, nextProbabilities, notices, retrieve, toIds, tokenize, unsupportedWords } from "./language";
import type { Language } from "./catalog";

const ink = "#18213b",
  muted = "#52617a",
  action = "#1263b7",
  tint = "#e5f0fc",
  warm = "#e8683a",
  good = "#2f9e55";
const SENTENCE = "the library opens at nine";
const L = {
  en: { id: "ID", ask: "When does the library open on Friday?", weak: "When does it open?", words: "Useful words", skip: "set aside", score: "score", supported: "Supported by the notice", unsupported: "Not in the notice", clarify: "Ask: which place do you mean?", retrieve: "Retrieve", generate: "Generate", find: "finds a source", write: "writes new words", label: "ID is only a label", fri: "Fridays: eight", predict: "Predict, then check", ans1: "Friday 8 to 12", ans2: "Open until 5 on Friday", after: "after", notice: { hours: "Library hours", canteen: "Canteen menu", lost: "Lost and found", rules: "Library rules" } },
  ur: { id: "آئی ڈی", ask: "جمعے کو لائبریری کب کھلتی ہے؟", weak: "یہ کب کھلتا ہے؟", words: "کام کے الفاظ", skip: "الگ رکھے", score: "نمبر", supported: "نوٹس سے ثابت", unsupported: "نوٹس میں نہیں", clarify: "پوچھیں: آپ کس جگہ کی بات کر رہے ہیں؟", retrieve: "بازیافت", generate: "جنریشن", find: "ماخذ ڈھونڈتی ہے", write: "نئے الفاظ لکھتی ہے", label: "آئی ڈی صرف لیبل ہے", fri: "جمعہ: آٹھ", predict: "اندازہ لگائیں، پھر جانچیں", ans1: "جمعہ 8 سے 12", ans2: "جمعے کو 5 بجے تک کھلی", after: "کے بعد", notice: { hours: "لائبریری کے اوقات", canteen: "کینٹین کا مینو", lost: "گمشدہ اشیاء", rules: "لائبریری کے قواعد" } },
};
const pct = (p: number) => `${Math.round(p * 100)}%`;

export function Bars({ rows, x, y, highlight, lw = 90 }: { rows: { label: string; value: number; text: string }[]; x: number; y: number; highlight?: string; lw?: number }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <g>
      {rows.map((r, i) => (
        <g key={r.label}>
          <text x={x} y={y + i * 44 + 22} fontSize="17" fontWeight="700" fill={ink}>{r.label}</text>
          <rect x={x + lw} y={y + i * 44 + 6} width="300" height="22" rx="11" fill={tint} />
          <rect x={x + lw} y={y + i * 44 + 6} width={Math.max(8, (r.value / max) * 300)} height="22" rx="11" fill={r.label === highlight ? warm : action} />
          <text x={x + lw + 310} y={y + i * 44 + 23} fontSize="16" fontWeight="700" fill={ink}>{r.text}</text>
        </g>
      ))}
    </g>
  );
}
export function Chip({ x, y, w, text, sub, tone = tint }: { x: number; y: number; w: number; text: string; sub?: string; tone?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="44" rx="12" fill={tone} stroke={action} strokeWidth="1.5" />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" fontSize="18" fontWeight="700" fill={ink}>{text}</text>
      {sub !== undefined && <text x={x + w / 2} y={y + 72} textAnchor="middle" fontSize="17" fontWeight="700" fill={action}>{sub}</text>}
    </g>
  );
}

export function LanguageScene({ lesson, part, language, clock }: { lesson: string; part: number; language: Language; clock: number }) {
  const l = L[language];
  const reveal = Math.min(1, clock / 1800);
  const root = { role: "img" as const, opacity: 0.35 + 0.65 * reveal };
  if (lesson === "8.1") {
    const tokens = tokenize(SENTENCE),
      ids = toIds(SENTENCE);
    if (part <= 3)
      return (
        <g aria-label="tokens" {...root}>
          {part === 0 && <text x="535" y="250" textAnchor="middle" fontSize="30" fontWeight="700" fill={ink}>{SENTENCE}</text>}
          {part >= 1 && tokens.map((t, i) => <Chip key={t} x={190 + i * 140} y={190} w={124} text={t} sub={part >= 2 ? `${l.id} ${ids[i]}` : undefined} tone={part === 3 && t === "nine" ? "#fbe3d9" : tint} />)}
          {part === 3 && <text x="535" y="340" textAnchor="middle" fontSize="18" fontWeight="700" fill={warm}>{l.label}</text>}
        </g>
      );
    if (part === 7)
      return (
        <g aria-label="predict" {...root}>
          <Chip x={300} y={200} w={150} text="library" />
          <text x="490" y="230" fontSize="28" fill={muted}>→</text>
          <rect x="520" y="200" width="150" height="44" rx="12" fill="#fff" stroke={warm} strokeDasharray="6 5" strokeWidth="2" />
          <text x="595" y="230" textAnchor="middle" fontSize="22" fontWeight="700" fill={warm}>?</text>
          <text x="535" y="320" textAnchor="middle" fontSize="18" fontWeight="700" fill={action}>{l.predict}</text>
        </g>
      );
    const word = part === 6 ? "at" : "library",
      probs = nextProbabilities(word),
      total = probs.reduce((a, b) => a + b.count, 0);
    return (
      <g aria-label="next word" {...root}>
        <text x="190" y="140" fontSize="17" fill={muted}>{l.after} “{word}”</text>
        <Bars
          x={190}
          y={160}
          highlight={part === 6 ? "nine" : undefined}
          rows={probs.slice(0, 5).map((p) => ({ label: p.next, value: p.count, text: part === 4 ? `${p.count} / ${total}` : pct(p.probability) }))}
        />
        {part === 6 && <text x="420" y="410" fontSize="17" fontWeight="700" fill={warm}>{l.fri}</text>}
      </g>
    );
  }
  const q = part === 5 ? "when does it open" : "when does the library open on friday";
  const scores = retrieve(q);
  if (part === 0)
    return (
      <g aria-label="question" {...root}>
        <rect x="200" y="180" width="480" height="70" rx="20" fill={tint} stroke={action} strokeWidth="1.5" />
        <text x="440" y="223" textAnchor="middle" fontSize="20" fontWeight="700" fill={ink}>{l.ask}</text>
      </g>
    );
  if (part === 1) {
    const words = contentWords(q);
    return (
      <g aria-label="words" {...root}>
        <text x="190" y="150" fontSize="16" fontWeight="700" fill={muted}>{l.words}</text>
        {words.map((w, i) => <Chip key={w} x={190 + i * 150} y={170} w={130} text={w} />)}
        {tokenize(q).filter((w) => !words.includes(w)).map((w, i) => (
          <g key={w} opacity="0.55"><Chip x={190 + i * 110} y={290} w={90} text={w} tone="#f1f3f7" /></g>
        ))}
        <text x="190" y="370" fontSize="15" fill={muted}>{l.skip}</text>
      </g>
    );
  }
  if (part === 2 || part === 3 || part === 5) {
    const status = decide(q);
    return (
      <g aria-label="retrieval" {...root}>
        <Bars x={192} y={130} lw={160} highlight={status.source} rows={scores.map((s) => ({ label: l.notice[s.id as keyof typeof l.notice], value: s.score, text: `${l.score} ${s.score}` }))} />
        {part === 3 && (
          <g>
            <rect x="190" y="330" width="440" height="52" rx="14" fill="#e6f5ec" stroke={good} strokeWidth="2" />
            <text x="410" y="363" textAnchor="middle" fontSize="19" fontWeight="700" fill={ink}>{l.ans1} · {l.supported}</text>
          </g>
        )}
        {part === 5 && status.action === "clarify" && (
          <g>
            <rect x="190" y="330" width="500" height="52" rx="14" fill="#fff4d6" stroke={warm} strokeWidth="2" />
            <text x="440" y="363" textAnchor="middle" fontSize="18" fontWeight="700" fill={ink}>{l.clarify}</text>
          </g>
        )}
      </g>
    );
  }
  if (part === 4) {
    const missing = unsupportedWords("open until 5 on friday", notices[0].text);
    return (
      <g aria-label="unsupported" {...root}>
        <rect x="190" y="190" width="500" height="64" rx="16" fill="#fbe3d9" stroke={warm} strokeWidth="2" />
        <text x="440" y="230" textAnchor="middle" fontSize="20" fontWeight="700" fill={ink}>{l.ans2}</text>
        <text x="440" y="300" textAnchor="middle" fontSize="17" fontWeight="700" fill={warm}>{l.unsupported}: {missing.includes("5") ? "5" : ""}</text>
      </g>
    );
  }
  if (part === 6)
    return (
      <g aria-label="retrieve or generate" {...root}>
        {[[l.retrieve, l.find, 190], [l.generate, l.write, 450]].map(([a, b, x]) => (
          <g key={String(a)}>
            <rect x={Number(x)} y="170" width="230" height="130" rx="18" fill={tint} stroke={action} strokeWidth="1.5" />
            <text x={Number(x) + 115} y="225" textAnchor="middle" fontSize="22" fontWeight="700" fill={ink}>{a}</text>
            <text x={Number(x) + 115} y="262" textAnchor="middle" fontSize="16" fill={muted}>{b}</text>
          </g>
        ))}
      </g>
    );
  return (
    <g aria-label="predict" {...root}>
      <text x="535" y="250" textAnchor="middle" fontSize="20" fontWeight="700" fill={action}>{l.predict}</text>
    </g>
  );
}
