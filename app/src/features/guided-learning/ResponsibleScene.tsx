// Draws the Chapter 10 group accuracy, personal data and evidence boards from constructed data in responsible.ts. Owner: Majid.
import { Bars } from "./LanguageScene";
import { accuracy, checked, confidenceLevel, confidencePoints, counts, fictionalRecord, findPersonalData, groupGap, leafAfter, leafBefore, removePersonalData, shared } from "./responsible";
import type { Language } from "./catalog";

const ink = "#18213b",
  muted = "#52617a",
  action = "#1263b7",
  tint = "#e5f0fc",
  warm = "#e8683a",
  good = "#2f9e55";
const L = {
  en: { constructed: "Constructed example", overall: "Overall", sunny: "Sunny", shade: "Shade", gap: "Gap", points: "points", before: "Before", after: "After", limits: "A smaller gap is not proof of fairness", predict: "Predict, then check", found: "Personal details found", safe: "Safe request", face: "A face is personal data", online: "Online tools may store what you type", ask: "Not sure? Ask your teacher", msg: "School is closed tomorrow because of a storm", source: "Source", date: "Date", confirm: "Confirmation", unknown: "unknown", official: "notice board", none: "none", yes: "dated", one: "1 teacher", total: "Points", conf: { low: "low", medium: "medium", high: "high" }, fake: "Check source and context, not one visual clue", kinds: { name: "name", class: "class", "roll number": "roll number", phone: "phone" } },
  ur: { constructed: "بنائی ہوئی مثال", overall: "مجموعی", sunny: "دھوپ", shade: "سایہ", gap: "فرق", points: "پوائنٹ", before: "پہلے", after: "بعد", limits: "کم فرق انصاف کا ثبوت نہیں", predict: "اندازہ لگائیں، پھر جانچیں", found: "ملنے والی ذاتی تفصیلات", safe: "محفوظ درخواست", face: "چہرہ ذاتی معلومات ہے", online: "آن لائن ٹول آپ کا لکھا محفوظ رکھ سکتے ہیں", ask: "یقین نہیں؟ استاد سے پوچھیں", msg: "کل طوفان کی وجہ سے اسکول بند ہے", source: "ماخذ", date: "تاریخ", confirm: "تصدیق", unknown: "نامعلوم", official: "نوٹس بورڈ", none: "کوئی نہیں", yes: "تاریخ والا", one: "1 استاد", total: "پوائنٹ", conf: { low: "کم", medium: "درمیانہ", high: "زیادہ" }, fake: "ماخذ اور پس منظر جانچیں، ایک نظر آنے والا اشارہ نہیں", kinds: { name: "نام", class: "جماعت", "roll number": "رول نمبر", phone: "فون" } },
};
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function ResponsibleScene({ lesson, part, language, clock }: { lesson: string; part: number; language: Language; clock: number }) {
  const l = L[language];
  const reveal = Math.min(1, clock / 1800);
  const root = { role: "img" as const, opacity: 0.35 + 0.65 * reveal };
  const note = (text: string, y = 330, tone = warm) => <text x="190" y={y} fontSize="16" fontWeight="700" fill={tone}>{text}</text>;
  if (part === 7) return <g {...root}><text x="535" y="250" textAnchor="middle" fontSize="20" fontWeight="700" fill={action}>{l.predict}</text></g>;
  if (lesson === "10.1") {
    const results = part >= 4 ? leafAfter : leafBefore;
    const rows =
      part === 0 || part === 5
        ? [{ label: l.overall, value: accuracy(leafBefore), text: pct(accuracy(leafBefore)) }, ...(part === 5 ? [{ label: l.after, value: accuracy(leafAfter), text: pct(accuracy(leafAfter)) }] : [])]
        : part === 1
          ? [{ label: l.sunny, value: counts(leafBefore, "sunny").total, text: `${counts(leafBefore, "sunny").total}` }, { label: l.shade, value: counts(leafBefore, "shade").total, text: `${counts(leafBefore, "shade").total}` }]
          : [{ label: l.sunny, value: accuracy(results, "sunny"), text: pct(accuracy(results, "sunny")) }, { label: l.shade, value: accuracy(results, "shade"), text: pct(accuracy(results, "shade")) }];
    return (
      <g aria-label="group accuracy" {...root}>
        <text x="190" y="120" fontSize="14" fill={muted}>{l.constructed}</text>
        <Bars x={190} y={150} highlight={l.shade} rows={rows} />
        {(part === 2 || part === 4) && note(`${l.gap}: ${Math.round(groupGap(results) * 100)} ${l.points}`)}
        {part === 6 && note(l.limits)}
      </g>
    );
  }
  if (lesson === "10.2") {
    const details = findPersonalData(fictionalRecord);
    if (part === 5) return <g aria-label="online" {...root}>{note(l.online, 250)}</g>;
    if (part === 4) return <g aria-label="face" {...root}>{note(l.face, 250)}</g>;
    if (part === 6) return <g aria-label="ask" {...root}>{note(l.ask, 250, action)}</g>;
    if (part === 3)
      return (
        <g aria-label="safe request" {...root}>
          <text x="190" y="140" fontSize="15" fill={muted}>{l.safe}</text>
          <rect x="190" y="160" width="560" height="60" rx="14" fill="#e6f5ec" stroke={good} strokeWidth="2" />
          <text x="206" y="197" fontSize="18" fontWeight="700" fill={ink}>{removePersonalData(fictionalRecord)}</text>
        </g>
      );
    return (
      <g aria-label="record" {...root}>
        <text x="190" y="120" fontSize="14" fill={muted}>{l.constructed}</text>
        <rect x="190" y="135" width="700" height="80" rx="14" fill="#fff" stroke={action} strokeWidth="1.5" />
        <foreignObject x="200" y="140" width="680" height="72"><div style={{ fontSize: 15, fontWeight: 700, color: ink }}>{fictionalRecord}</div></foreignObject>
        {part >= 1 && details.map((d, i) => (
          <g key={d.text}>
            <rect x={190 + i * 150} y="250" width="136" height="40" rx="10" fill="#fbe3d9" stroke={warm} strokeWidth="1.5" />
            <text x={190 + i * 150 + 68} y="276" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink}>{l.kinds[d.kind]}</text>
          </g>
        ))}
        {part >= 2 && note(`${l.found}: ${details.length}`, 330)}
      </g>
    );
  }
  // 10.3
  const ev = part >= 4 ? checked : shared;
  const rows = [
    { k: l.source, v: part >= 2 ? (part >= 4 ? l.official : l.unknown) : "", pts: part >= 4 ? 2 : 0 },
    { k: l.date, v: part >= 3 ? (part >= 4 ? l.yes : l.none) : "", pts: part >= 4 ? 1 : 0 },
    { k: l.confirm, v: part >= 4 ? l.one : part >= 3 ? l.none : "", pts: part >= 4 ? 1 : 0 },
  ];
  if (part === 6) return <g aria-label="fake media" {...root}>{note(l.fake, 250, action)}</g>;
  return (
    <g aria-label="evidence" {...root}>
      <text x="190" y="115" fontSize="14" fill={muted}>{l.constructed}</text>
      <rect x="190" y="130" width="560" height="56" rx="14" fill={tint} stroke={action} strokeWidth="1.5" />
      <text x="206" y="165" fontSize="17" fontWeight="700" fill={ink}>{l.msg}</text>
      {part >= 2 && rows.map((r, i) => (
        <g key={r.k}>
          <rect x="190" y={206 + i * 50} width="560" height="40" rx="10" fill="#fff" stroke="#b9cbdc" />
          <text x="206" y={232 + i * 50} fontSize="16" fontWeight="700" fill={ink}>{r.k}: {r.v}</text>
          <text x="720" y={232 + i * 50} textAnchor="end" fontSize="16" fontWeight="700" fill={r.pts ? good : muted}>+{r.pts}</text>
        </g>
      ))}
      {part >= 2 && note(`${l.total} ${confidencePoints(ev)} · ${l.conf[confidenceLevel(ev)]}`, 366, confidencePoints(ev) >= 4 ? good : warm)}
    </g>
  );
}
