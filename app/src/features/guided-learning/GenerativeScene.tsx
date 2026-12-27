// Draws the Chapter 9 generator, prompt checklist and invitation boards; numbers come from generative.ts. Owner: Majid.
import { brief, draftProblems, eventLines, factCard, factProblems, generate, privateDetails, promptChecks, promptScore, promptSteps } from "./generative";
import type { Language } from "./catalog";

const ink = "#18213b",
  muted = "#52617a",
  action = "#1263b7",
  tint = "#e5f0fc",
  warm = "#e8683a",
  good = "#2f9e55";
const L = {
  en: { fact: "Fact card", ok: "matches", bad: "wrong", seed: "seed", classify: "Classifier", generate: "Generator", pick: "picks a label from a list", build: "builds new text", predict: "Predict, then check", score: "score", audience: "Audience", purpose: "Purpose", format: "Format", limits: "Limits", priv: "Remove private details", rubric: "Checks the prompt", result: "Check the result against the brief", brief: "Brief", draft: "Saved draft", unsupported: "Not in the brief", picture: "Saved example picture", defect: "Misspelled word", record: "Provenance record", fields: ["Tool", "Prompt version", "Date", "Changed", "Checked by"], notFresh: "Saved example, not a fresh generation", share: "Check before sharing" },
  ur: { fact: "فیکٹ کارڈ", ok: "ملتا ہے", bad: "غلط", seed: "سیڈ", classify: "کلاسیفائر", generate: "جنریٹر", pick: "فہرست سے لیبل چنتا ہے", build: "نیا متن بناتا ہے", predict: "اندازہ لگائیں، پھر جانچیں", score: "اسکور", audience: "سامعین", purpose: "مقصد", format: "شکل", limits: "حدود", priv: "نجی معلومات ہٹائیں", rubric: "پرامپٹ کو جانچتی ہے", result: "نتیجے کو ہدایت سے ملائیں", brief: "ہدایت", draft: "محفوظ مسودہ", unsupported: "ہدایت میں نہیں", picture: "محفوظ مثال کی تصویر", defect: "غلط لکھا لفظ", record: "ماخذ کا ریکارڈ", fields: ["ٹول", "پرامپٹ ورژن", "تاریخ", "کیا بدلا", "جانچنے والا"], notFresh: "محفوظ مثال، نئی جنریشن نہیں", share: "شیئر سے پہلے جانچیں" },
};
function Row({ y, text, tone = tint, stroke = action, w = 560 }: { y: number; text: string; tone?: string; stroke?: string; w?: number }) {
  return (
    <g>
      <rect x="190" y={y} width={w} height="46" rx="12" fill={tone} stroke={stroke} strokeWidth="1.5" />
      <text x="206" y={y + 30} fontSize="17" fontWeight="700" fill={ink}>{text}</text>
    </g>
  );
}

export function GenerativeScene({ lesson, part, language, clock }: { lesson: string; part: number; language: Language; clock: number }) {
  const l = L[language];
  const reveal = Math.min(1, clock / 1800);
  const root = { role: "img" as const, opacity: 0.35 + 0.65 * reveal };
  const predict = (
    <g {...root}>
      <text x="535" y="250" textAnchor="middle" fontSize="20" fontWeight="700" fill={action}>{l.predict}</text>
    </g>
  );
  if (lesson === "9.1") {
    if (part === 7) return predict;
    if (part === 0) return <g aria-label="examples" {...root}>{eventLines.slice(0, 6).map((t, i) => <Row key={t} y={118 + i * 52} text={t} />)}</g>;
    if (part === 1) return <g aria-label="patterns" {...root}>{["the science fair starts on …", "the book fair is in …", "… on thursday at …"].map((t, i) => <Row key={t} y={150 + i * 62} text={t} />)}</g>;
    if (part === 6)
      return (
        <g aria-label="classify or generate" {...root}>
          {[[l.classify, l.pick, 190], [l.generate, l.build, 450]].map(([a, b, x]) => (
            <g key={String(a)}>
              <rect x={Number(x)} y="170" width="230" height="130" rx="18" fill={tint} stroke={action} strokeWidth="1.5" />
              <text x={Number(x) + 115} y="225" textAnchor="middle" fontSize="22" fontWeight="700" fill={ink}>{a}</text>
              <text x={Number(x) + 115} y="262" textAnchor="middle" fontSize="15" fill={muted}>{b}</text>
            </g>
          ))}
        </g>
      );
    const seeds = part === 2 ? [7] : [7, 4, 8];
    return (
      <g aria-label="generated lines" {...root}>
        {seeds.map((s, i) => {
          const line = generate(s),
            bad = factProblems(line);
          return (
            <g key={s}>
              <Row y={130 + i * 62} text={`${l.seed} ${s}: ${line}`} w={400} tone={part >= 4 ? (bad.length ? "#fbe3d9" : "#e6f5ec") : tint} stroke={part >= 4 ? (bad.length ? warm : good) : action} />
              {part >= 4 && <text x="604" y={160 + i * 62} fontSize="16" fontWeight="700" fill={bad.length ? warm : good}>{bad.length ? `${l.bad}: ${[...new Set(bad)].join(", ")}` : l.ok}</text>}
            </g>
          );
        })}
        {part >= 4 && <text x="190" y="360" fontSize="16" fontWeight="700" fill={muted}>{l.fact}: {factCard.event}, {factCard.day}, {factCard.time}, {factCard.place}</text>}
      </g>
    );
  }
  if (lesson === "9.2") {
    if (part === 7) return predict;
    const version = [0, 0, 1, 2, 4, 4, 4][part] ?? 0,
      prompt = promptSteps[version],
      checks = promptChecks(prompt);
    if (part === 5) {
      const sample = "call me on 0300-1234567";
      return (
        <g aria-label="private details" {...root}>
          <Row y={170} text={sample} tone="#fbe3d9" stroke={warm} w={420} />
          <text x="190" y="250" fontSize="17" fontWeight="700" fill={warm}>{l.priv}: {privateDetails(sample).length}</text>
        </g>
      );
    }
    if (part === 6)
      return (
        <g aria-label="rubric" {...root}>
          <Row y={150} text={l.rubric} w={300} />
          <Row y={220} text={l.result} w={440} tone="#fff4d6" stroke={warm} />
        </g>
      );
    return (
      <g aria-label="prompt checklist" {...root}>
        <rect x="190" y="120" width="620" height="80" rx="14" fill="#fff" stroke={action} strokeWidth="1.5" />
        <foreignObject x="200" y="126" width="600" height="70"><div style={{ fontSize: 15, fontWeight: 700, color: ink }}>{prompt}</div></foreignObject>
        {(["audience", "purpose", "format", "constraints"] as const).map((k, i) => (
          <g key={k}>
            <rect x={190 + i * 156} y="230" width="140" height="46" rx="12" fill={checks[k] ? "#e6f5ec" : "#f1f3f7"} stroke={checks[k] ? good : "#b9cbdc"} strokeWidth="1.5" />
            <text x={190 + i * 156 + 70} y="259" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink}>{[l.audience, l.purpose, l.format, l.limits][i]}</text>
          </g>
        ))}
        <text x="190" y="320" fontSize="20" fontWeight="700" fill={action}>{l.score} {promptScore(prompt)} / 4</text>
      </g>
    );
  }
  // 9.3
  if (part === 7) return predict;
  const draft = "Science Fair, Thursday, 10 am, Main Hall. Free entry for all.",
    issues = draftProblems(draft);
  if (part === 0)
    return (
      <g aria-label="brief" {...root}>
        <rect x="190" y="130" width="500" height="150" rx="16" fill={tint} stroke={action} strokeWidth="1.5" />
        <text x="210" y="165" fontSize="16" fontWeight="700" fill={muted}>{l.brief}</text>
        <text x="210" y="205" fontSize="19" fontWeight="700" fill={ink}>{brief.event} · {brief.day} · {brief.time} · {brief.place}</text>
        <text x="210" y="250" fontSize="15" fill={warm}>{l.notFresh}</text>
      </g>
    );
  if (part === 3)
    return (
      <g aria-label="picture" {...root}>
        <rect x="190" y="120" width="360" height="230" rx="16" fill="#eef4fb" stroke={action} strokeWidth="1.5" />
        <rect x="230" y="150" width="280" height="50" rx="10" fill="#fff" stroke={warm} strokeWidth="3" />
        <text x="370" y="184" textAnchor="middle" fontSize="22" fontWeight="700" fill={ink}>SCEINCE FAIR</text>
        <circle cx="300" cy="270" r="40" fill="#cfe2f7" /><rect x="360" y="240" width="100" height="70" rx="10" fill="#cfe2f7" />
        <text x="580" y="184" fontSize="16" fontWeight="700" fill={warm}>{l.defect}</text>
        <text x="580" y="215" fontSize="14" fill={muted}>{l.picture}</text>
      </g>
    );
  if (part === 5)
    return (
      <g aria-label="provenance" {...root}>
        <text x="190" y="140" fontSize="16" fontWeight="700" fill={muted}>{l.record}</text>
        {l.fields.map((f, i) => <Row key={f} y={152 + i * 38} text={f + ":"} w={420} />).map((n, i) => <g key={i} transform="scale(1,0.8) translate(0,38)">{n}</g>)}
      </g>
    );
  if (part === 6) return <g aria-label="check before sharing" {...root}><Row y={180} text={l.share} w={420} tone="#fff4d6" stroke={warm} /></g>;
  const fixed = part === 4;
  return (
    <g aria-label="draft" {...root}>
      <rect x="190" y="130" width="560" height="130" rx="16" fill="#fff" stroke={action} strokeWidth="1.5" />
      <text x="210" y="165" fontSize="16" fontWeight="700" fill={muted}>{l.draft}</text>
      <text x="210" y="205" fontSize="19" fontWeight="700" fill={ink}>Science Fair, Thursday, 10 am, Main Hall.</text>
      {!fixed && <text x="210" y="240" fontSize="19" fontWeight="700" fill={part >= 2 ? warm : ink} textDecoration={part >= 2 ? "line-through" : undefined}>Free entry for all.</text>}
      {part >= 2 && !fixed && <text x="450" y="240" fontSize="15" fontWeight="700" fill={warm}>{l.unsupported} ({issues.length})</text>}
    </g>
  );
}
