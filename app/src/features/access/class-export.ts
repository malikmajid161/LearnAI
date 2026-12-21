// Spreadsheet export and import for a class list. Owner: Majid.
/** A cell that starts with = + - @ can run as a formula in a spreadsheet, so it is defused. */
function cell(value: string | number) {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text))
    text = "'" + text;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export function toCsv(rows: (string | number)[][]) {
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
/** The BOM lets Excel show Urdu names correctly. */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const blob = new Blob(["\ufeff" + toCsv(rows)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.replace(/[^\w.-]+/g, "_");
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function splitCsvLine(line: string) {
  const out: string[] = [];
  let current = "",
    quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') ((current += '"'), i++);
      else if (c === '"') quoted = false;
      else current += c;
    } else if (c === '"') quoted = true;
    else if (c === "," || c === ";" || c === "\t")
      (out.push(current), (current = ""));
    else current += c;
  }
  out.push(current);
  return out.map((v) => v.trim());
}
/** Names from a .csv or .txt file: a "name" column if there is one, otherwise the first column. */
export function namesFromText(text: string) {
  const lines = text
    .replace(/^\ufeff/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim());
  if (!lines.length) return [];
  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const nameColumn = header.findIndex((h) =>
    /^(student\s*)?name$|^naam$/.test(h),
  );
  const hasHeader =
    nameColumn >= 0 || /^(id|no|sr|serial|#)$/.test(header[0] ?? "");
  const column = nameColumn >= 0 ? nameColumn : 0;
  return lines
    .slice(hasHeader ? 1 : 0)
    .map((l) => splitCsvLine(l)[column] ?? "")
    .map((n) => n.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}
/** First day (inclusive) and next month's first day (exclusive) for a "YYYY-MM" value. */
export function monthRange(month: string): [number, number] | null {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  return [Date.UTC(+m[1], +m[2] - 1, 1), Date.UTC(+m[1], +m[2], 1)];
}
