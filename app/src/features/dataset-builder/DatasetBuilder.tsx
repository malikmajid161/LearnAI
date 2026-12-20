import { ProjectLibrary } from "../training-lab/ProjectLibrary";
import { GroqLab } from "../training-lab/GroqLab";
import { DatasetFlow } from "./DatasetFlow";
import { useEffect, useMemo, useRef, useState } from "react";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import {
  cleanName,
  fileProblem,
} from "../../../../packages/widgets/dataset-builder/src/index";
import {
  listDatasets,
  saveDataset,
  deleteDataset,
  selectTrainingDataset,
  shrink,
  SAMPLE_SETS,
  makeSample,
  variants,
} from "./store";
import {
  assignTable,
  categoryCounts,
  changeCollection,
  collectionIssues,
  CSV_BYTES,
  CSV_ROWS,
  EXAMPLE_LIMIT,
  exportCSV,
  makeCollection,
  practiceCSV,
  splitCollection,
  type Collection,
  type DataKind,
  type Example,
} from "./collection";
import { readSound } from "./audio";
import { DataGuide } from "./DataGuide";
import "../guided-learning/model-lab.css";
import "./dataset-builder.css";

export function DataIcon({ kind }: { kind: DataKind }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      {kind === "images" ? (
        <>
          <rect x="4" y="5" width="24" height="22" rx="4" />
          <circle cx="11" cy="12" r="2" />
          <path d="m5 24 8-8 5 5 4-5 6 8" />
        </>
      ) : kind === "audio" ? (
        <path
          d="M5 13v6m5-12v18m6-22v26m6-22v18m5-12v6"
          strokeLinecap="round"
        />
      ) : kind === "text" ? (
        <>
          <rect x="5" y="3" width="22" height="26" rx="4" />
          <path d="M10 10h12M10 16h12M10 22h7" />
        </>
      ) : (
        <>
          <rect x="3" y="5" width="26" height="22" rx="3" />
          <path d="M3 12h26M3 19h26M12 5v22M21 5v22" />
        </>
      )}
    </svg>
  );
}
export function DatasetBuilder() {
  const { language } = useInterfaceLanguage(),
    ur = language === "ur";
  const t = (en: string, text: string) => (ur ? text : en);
  const [all, setAll] = useState<Collection[] | null>(null),
    [openId, setOpenId] = useState("");
  const [quickFlow, setQuickFlow] = useState(false);
  const [kind, setKind] = useState<DataKind>("images"),
    [step, setStep] = useState(1),
    [name, setName] = useState("");
  const [category, setCategory] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [dragging, setDragging] = useState("");
  const [movingId, setMovingId] = useState("");
  const [lastMovedId, setLastMovedId] = useState("");
  const [feedbackLabel, setFeedbackLabel] = useState("");
  const [feedbackAction, setFeedbackAction] = useState<"upload" | "move">("upload");
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const [feedbackTone, setFeedbackTone] = useState<"info" | "success" | "error" | "warning">("info");
  const [text, setText] = useState<Record<string, string>>({}),
    [sampleRows, setSampleRows] = useState(60);
  useEffect(() => {
    if (message && feedbackLabel) feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [message, feedbackLabel]);
  const [draft, setDraft] = useState<{
      columns: string[];
      rows: string[][];
    } | null>(null),
    [target, setTarget] = useState(0),
    [features, setFeatures] = useState<number[]>([]);
  const picker = useRef<HTMLInputElement>(null),
    pickFor = useRef(""),
    moving = useRef(""),
    moveDropped = useRef(false),
    lock = useRef(false),
    parser = useRef<Worker | null>(null),
    panel = useRef<HTMLElement>(null),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    void listDatasets()
      .then((list) => {
        setAll(list);
        // First visit: open a ready-made practice set so nothing has to be imported (FR-DSB-002).
        let seen = false;
        try {
          seen = localStorage.getItem("learnai.dataset.sampled") === "1";
          if (!list.length && !seen) localStorage.setItem("learnai.dataset.sampled", "1");
        } catch {
          /* Without storage the sample is simply offered again. */
        }
        if (!list.length && !seen && mounted.current) void sample("shapes");
      })
      .catch(() => {
        setAll([]);
        setMessage(
          t(
            "Storage is unavailable. Your data has not been saved.",
            "ذخیرہ دستیاب نہیں۔ آپ کا ڈیٹا محفوظ نہیں ہوا۔",
          ),
        );
      });
    return () => {
      mounted.current = false;
      parser.current?.terminate();
    };
  }, []);
  const current = all?.find((dataset) => dataset.id === openId) ?? null;
  const counts = useMemo(
    () => (current ? categoryCounts(current) : {}),
    [current],
  );
  const issues = useMemo(
    () => (current ? collectionIssues(current) : []),
    [current],
  );
  const ready = Boolean(current && !issues.length),
    count = current?.examples.length ?? 0;
  const sizes = { train: 0, validation: 0, test: 0 };
  for (const example of current?.examples ?? [])
    if (example.split) sizes[example.split]++;
  const CATEGORY_COLOURS = ["#e5484d", "#3e63dd", "#30a46c", "#f5a524", "#8e4ec6", "#12a594"];
  const kinds: { id: DataKind; name: string; help: string }[] = [
    {
      id: "images",
      name: t("Pictures", "تصاویر"),
      help: t(
        "Objects, plants, drawings or your own photos",
        "اشیا، پودے، ڈرائنگ یا اپنی تصاویر",
      ),
    },
    {
      id: "table",
      name: t("CSV / table", "CSV / جدول"),
      help: t(
        "Rows of numbers and category information",
        "نمبروں اور زمروں کی قطاریں",
      ),
    },
    {
      id: "text",
      name: t("Text", "متن"),
      help: t(
        "Sentences, messages or short descriptions",
        "جملے، پیغامات یا مختصر تفصیلات",
      ),
    },
    {
      id: "audio",
      name: t("Sounds", "آوازیں"),
      help: t("Your own short sound recordings", "اپنی مختصر صوتی ریکارڈنگ"),
    },
  ];
  const title = (value: DataKind) =>
    kinds.find((type) => type.id === value)!.name;
  const acquire = (label = "", action: "upload" | "move" = "upload") => {
    if (lock.current) return false;
    setFeedbackLabel(label);
    setFeedbackAction(action);
    setFeedbackTone("info");
    setMessage("");
    lock.current = true;
    setBusy(true);
    return true;
  };
  const release = () => {
    lock.current = false;
    if (mounted.current) setBusy(false);
  };
  const go = (value: number) => {
    setStep(value);
    setFeedbackLabel("");
    setMessage("");
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  };
  const error = (code: string) =>
    (
      ({
        "csv-size": t(
          "CSV limit: 20 MB. Nothing was imported.",
          "CSV کی حد: ۲۰ MB۔ کچھ درآمد نہیں ہوا۔",
        ),
        "csv-rows": t(
          "CSV limit: 100,000 data rows. No rows were silently skipped.",
          "CSV کی حد: ۱۰۰٬۰۰۰ قطاریں۔ کوئی قطار خاموشی سے نہیں چھوڑی گئی۔",
        ),
        "csv-header": t(
          "Use 2–24 different column headings in the first row.",
          "پہلی قطار میں ۲–۲۴ مختلف کالم عنوان دیں۔",
        ),
        "csv-columns": t(
          "Use up to 24 columns; each cell can contain up to 4,000 characters.",
          "۲۴ تک کالم رکھیں؛ فی خانہ ۴٬۰۰۰ تک حروف۔",
        ),
        "csv-cells": t(
          "Fix empty cells or rows with missing columns, then upload again.",
          "خالی خانے یا کم کالموں والی قطاریں درست کرکے دوبارہ اپ لوڈ کریں۔",
        ),
        "csv-quotes": t(
          "Some quoted cells are not closed. Save as CSV again from your spreadsheet.",
          "کچھ اقتباسی خانے بند نہیں۔ اپنی شیٹ سے دوبارہ CSV محفوظ کریں۔",
        ),
        "csv-target": t(
          "Choose an answer column with 2–20 categories and 1–12 input columns. Avoid names and unique IDs.",
          "۲–۲۰ زمروں والا جواب کا کالم اور ۱–۱۲ ان پٹ کالم چنیں۔ نام اور منفرد آئی ڈی نہ چنیں۔",
        ),
        "audio-duration": t(
          "Sound clips must be 0.1–10 seconds. Longer clips are rejected, not silently cut.",
          "آواز ۰٫۱–۱۰ سیکنڈ ہو۔ لمبی آواز اجازت کے بغیر کاٹی نہیں جاتی۔",
        ),
        "audio-size": t(
          "Each sound file must be under 8 MB.",
          "ہر آواز کی فائل ۸ MB سے چھوٹی ہو۔",
        ),
      }) as Record<string, string>
    )[code] ??
    t(
      "Could not use that file. Check its type and the limits shown in the upload box.",
      "یہ فائل استعمال نہیں ہوئی۔ اپ لوڈ خانے میں دی گئی قسم اور حد دیکھیں۔",
    );
  const explain = (issue: string) =>
    (
      ({
        categories: t(
          "Add at least two categories so the model has a choice.",
          "کم از کم دو زمرے بنائیں تاکہ ماڈل کے پاس انتخاب ہو۔",
        ),
        examples: t(
          "Add at least 5 examples per category. Aim for 20–30 varied examples to start.",
          "ہر زمرے میں کم از کم ۵ مثالیں دیں۔ آغاز میں ۲۰–۳۰ مختلف مثالیں بہتر ہیں۔",
        ),
        "too-many-categories": t(
          "Use up to 20 answer categories.",
          "۲۰ تک جوابی زمرے رکھیں۔",
        ),
        split: t(
          "Make separate training, validation and test parts.",
          "ٹریننگ، ویلیڈیشن اور ٹیسٹ کے الگ حصے بنائیں۔",
        ),
        features: t(
          "Choose the input columns, keeping the answer column separate.",
          "جواب کے کالم کو الگ رکھ کر ان پٹ کالم چنیں۔",
        ),
        "related-labels": t(
          "Related copies have different labels. Check the family and use one correct category, or remove incorrect copies.",
          "متعلقہ نقلوں کے لیبل مختلف ہیں۔ ان کا ایک درست زمرہ رکھیں یا غلط نقلیں ہٹائیں۔",
        ),
      }) as Record<string, string>
    )[issue] ??
    (issue === "independent"
      ? t(
          "Add genuinely different examples. Related copies must stay in the same partition.",
          "واقعی مختلف مثالیں دیں۔ متعلقہ نقلیں ایک ہی حصے میں رہتی ہیں۔",
        )
      : error(issue));
  async function save(next: Collection, fresh = false) {
    try {
      await saveDataset(next);
      if (mounted.current)
        setAll((list) =>
          fresh
            ? [...(list ?? []), next]
            : (list ?? []).map((dataset) =>
                dataset.id === next.id ? next : dataset,
              ),
        );
      return true;
    } catch {
      setFeedbackTone("error");
      setMessage(
        t(
          "Could not save. Your previous data is unchanged. Free some device storage and try again.",
          "محفوظ نہیں ہو سکا۔ پچھلا ڈیٹا برقرار ہے۔ جگہ خالی کرکے دوبارہ کوشش کریں۔",
        ),
      );
      return false;
    }
  }
  async function create(event: React.FormEvent) {
    event.preventDefault();
    const label = cleanName(name);
    if (!label)
      return setMessage(
        t(
          "Give your dataset a name (1–40 characters).",
          "ڈیٹا سیٹ کا نام دیں (۱–۴۰ حروف)۔",
        ),
      );
    if (
      all?.some((dataset) => dataset.name.toLowerCase() === label.toLowerCase())
    )
      return setMessage(
        t(
          "Choose a different name; this one is already saved.",
          "دوسرا نام چنیں؛ یہ پہلے سے محفوظ ہے۔",
        ),
      );
    if (!acquire()) return;
    try {
      const dataset = makeCollection(label, kind);
      if (await save(dataset, true)) {
        setOpenId(dataset.id);
        setDraft(null);
        setName("");
        go(2);
      }
    } finally {
      release();
    }
  }
  async function sample(id: string) {
    if (!acquire()) return;
    try {
      const made = makeSample(id),
        base =
          id === "shapes"
            ? t("Practice shapes", "مشق کی شکلیں")
            : t("Practice patterns", "مشق کے نمونے");
      let label = base,
        number = 2;
      while (all?.some((dataset) => dataset.name === label))
        label = base + " " + number++;
      const dataset: Collection = {
        ...makeCollection(label, "images"),
        categories: made.categories,
        examples: made.images,
      };
      if (await save(dataset, true)) {
        setOpenId(dataset.id);
        setDraft(null);
        go(2);
      }
    } catch {
      setMessage(
        t(
          "Could not create the sample. Try again.",
          "نمونہ نہیں بن سکا۔ دوبارہ کوشش کریں۔",
        ),
      );
    } finally {
      release();
    }
  }
  async function addCategory(event: React.FormEvent) {
    event.preventDefault();
    if (!current || !acquire()) return;
    try {
      const label = cleanName(category);
      if (
        !label ||
        current.categories.some(
          (value) => value.toLowerCase() === label.toLowerCase(),
        )
      ) {
        setMessage(
          t(
            "Use a new category name, such as Healthy or Dry.",
            "نیا زمرہ دیں، جیسے صحت مند یا خشک۔",
          ),
        );
        return;
      }
      if (current.categories.length >= 20) {
        setMessage(explain("too-many-categories"));
        return;
      }
      if (
        await save(
          changeCollection(current, {
            categories: [...current.categories, label],
          }),
        )
      ) {
        setCategory("");
        setMessage("");
      }
    } finally {
      release();
    }
  }
  async function addFiles(label: string, files: File[]) {
    if (!current || !files.length || !acquire(current.kind === "table" ? "" : label)) return;
    const added: Example[] = [];
    let rejected = 0;
    try {
      if (current.kind === "table") {
        setDraft(null);
        const file = files[0];
        if (files.length !== 1 || !/\.(csv|tsv)$/i.test(file.name)) {
          setMessage(error("csv-file"));
          return;
        }
        if (file.size > CSV_BYTES) {
          setMessage(error("csv-size"));
          return;
        }
        parser.current?.terminate();
        const parsed = await new Promise<{
          columns: string[];
          rows: string[][];
        }>((resolve, reject) => {
          const worker = new Worker(
            new URL("./csv-worker.ts", import.meta.url),
            { type: "module" },
          );
          parser.current = worker;
          worker.onmessage = (event) => {
            worker.terminate();
            parser.current = null;
            event.data.type === "parsed"
              ? resolve(event.data)
              : reject(Error(event.data.reason));
          };
          worker.onerror = () => {
            worker.terminate();
            parser.current = null;
            reject(Error("csv-file"));
          };
          worker.postMessage(file);
        });
        if (!mounted.current) return;
        setDraft(parsed);
        setTarget(parsed.columns.length - 1);
        setFeatures(
          parsed.columns
            .map((_, index) => index)
            .slice(0, -1)
            .slice(0, 12),
        );
        setMessage(
          t(
            `Read ${parsed.rows.length.toLocaleString()} rows. Now choose the answer column.`,
            `${parsed.rows.length.toLocaleString()} قطاریں پڑھی گئیں۔ اب جواب کا کالم چنیں۔`,
          ),
        );
        return;
      }
      for (const file of files) {
        if (current.examples.length + added.length >= EXAMPLE_LIMIT) {
          rejected++;
          continue;
        }
        try {
          if (current.kind === "images") {
            if (fileProblem(file)) throw Error("file");
            const data = await shrink(file);
            if (!data) throw Error("file");
            added.push({
              id: crypto.randomUUID(),
              label,
              name: file.name.slice(0, 60),
              data,
            });
          } else if (current.kind === "audio")
            added.push({
              id: crypto.randomUUID(),
              label,
              name: file.name.slice(0, 60),
              ...(await readSound(file)),
            });
          else {
            if (file.size > 8_000_000 || !/\.txt$/i.test(file.name))
              throw Error("file");
            const lines = (await file.text())
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean);
            if (
              lines.some((line) => line.length > 2000) ||
              lines.length + current.examples.length + added.length >
                EXAMPLE_LIMIT
            )
              throw Error("file");
            added.push(
              ...lines.map((line) => ({
                id: crypto.randomUUID(),
                label,
                name: line.slice(0, 60),
                text: line,
              })),
            );
          }
        } catch (failure) {
          rejected++;
          setFeedbackTone("error");
          setMessage(
            error(failure instanceof Error ? failure.message : "file"),
          );
        }
      }
      if (
        added.length &&
        !(await save(
          changeCollection(current, {
            examples: [...current.examples, ...added],
          }),
        ))
      )
        return;
      if (added.length) {
        setFeedbackTone(rejected ? "warning" : "success");
        setMessage(
          t(
            `${added.length} examples saved.${rejected ? ` ${rejected} files were not added; check the format and limits.` : ""}`,
            `${added.length} مثالیں محفوظ۔${rejected ? ` ${rejected} فائلیں شامل نہیں ہوئیں؛ قسم اور حد دیکھیں۔` : ""}`,
          ),
        );
      } else if (rejected && !added.length) {
        setFeedbackTone("error");
        setMessage(t("No files were added. Check the file type, size and dataset limit shown here.", "کوئی فائل شامل نہیں ہوئی۔ یہاں دی گئی فائل کی قسم، سائز اور ڈیٹا سیٹ کی حد جانچیں۔"));
      }
    } catch (failure) {
      setFeedbackTone("error");
      setMessage(error(failure instanceof Error ? failure.message : "file"));
    } finally {
      release();
    }
  }
  async function addText(label: string) {
    if (!current || !acquire()) return;
    try {
      const lines = (text[label] ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (
        !lines.length ||
        lines.some((line) => line.length > 2000) ||
        lines.length + count > EXAMPLE_LIMIT
      ) {
        setMessage(
          t(
            "Write one example per line: up to 2,000 characters each, 600 examples per dataset.",
            "ہر سطر ایک مثال: فی مثال ۲٬۰۰۰ حروف، فی ڈیٹا سیٹ ۶۰۰ مثالیں۔",
          ),
        );
        return;
      }
      if (
        await save(
          changeCollection(current, {
            examples: [
              ...current.examples,
              ...lines.map((line) => ({
                id: crypto.randomUUID(),
                label,
                name: line.slice(0, 60),
                text: line,
              })),
            ],
          }),
        )
      ) {
        setText((value) => ({ ...value, [label]: "" }));
        setMessage(
          t(`${lines.length} examples saved.`, `${lines.length} مثالیں محفوظ۔`),
        );
      }
    } finally {
      release();
    }
  }
  function download(content: string, filename: string) {
    const plain = new Blob([content], { type: "text/csv;charset=utf-8" });
    if (plain.size > CSV_BYTES) {
      setMessage(
        t(
          "This CSV export exceeds 20 MB. Remove unused columns in your spreadsheet before importing again; no rows were removed here.",
          "یہ CSV برآمد ۲۰ MB سے بڑی ہے۔ دوبارہ درآمد سے پہلے شیٹ کے غیر ضروری کالم ہٹائیں؛ یہاں کوئی قطار نہیں ہٹائی گئی۔",
        ),
      );
      return;
    }
    const blob =
      plain.size + 3 <= CSV_BYTES
        ? new Blob(["\uFEFF", plain], { type: plain.type })
        : plain;
    const url = URL.createObjectURL(blob),
      anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function moveExample(id: string, label: string) {
    if (!current || !acquire(label, "move")) return;
    try {
      const example = current.examples.find((item) => item.id === id);
      if (!example || !current.categories.includes(label)) {
        setFeedbackTone("error");
        setMessage(t("That picture could not be moved. Pick it up again.", "یہ تصویر منتقل نہیں ہوئی۔ اسے دوبارہ اٹھائیں۔"));
        return;
      }
      if (example.label === label) {
        setMessage(t(`Already in “${label}”. Drop it in a different category to move it.`, `یہ پہلے ہی “${label}” میں ہے۔ منتقل کرنے کے لیے دوسرے زمرے میں چھوڑیں۔`));
        return;
      }
      if (!(await save(
        changeCollection(current, {
          examples: current.examples.map((item) =>
            item.id === id ? { ...item, label } : item,
          ),
        }),
      ))) return;
      setFeedbackTone("success");
      setLastMovedId(id);
      setMessage(
        t(
          `Moved “${example.name}” from “${example.label}” to “${label}”. Saved; both counts are updated.`,
          `“${example.name}” کو “${example.label}” سے “${label}” میں منتقل کر کے محفوظ کیا۔ دونوں کی تعداد درست ہو گئی۔`,
        ),
      );
    } finally {
      moving.current = "";
      setMovingId("");
      release();
    }
  }
  const chooseFiles = (label: string) => {
    pickFor.current = label;
    picker.current?.click();
  };
  const selectPicture = (example: Example) => {
    if (busy) return;
    moving.current = example.id;
    setMovingId(example.id);
    setFeedbackLabel(example.label);
    setFeedbackAction("move");
    setFeedbackTone("info");
    setMessage(t(`Selected “${example.name}”. Now choose the empty move area in another category.`, `“${example.name}” منتخب ہے۔ اب دوسرے زمرے کی خالی منتقل کرنے والی جگہ چنیں۔`));
  };
  const categoryFeedback = (label: string) => feedbackLabel === label ? <>
    {busy && <p className="dataset-card-feedback" role="status">{t("Saving changes in this category…", "اس زمرے میں تبدیلیاں محفوظ ہو رہی ہیں…")}</p>}
    {message && <p ref={feedbackRef} className="dataset-card-feedback" data-tone={feedbackTone} role={feedbackTone === "error" ? "alert" : "status"}>{feedbackTone === "success" ? "✓ " : feedbackTone === "error" ? "⚠ " : ""}{message}</p>}
  </> : null;
  const dropzone = (label: string) => (
    <button
      type="button"
      className={`dataset-dropzone ${dragging === label ? "is-dragging" : ""}`}
      disabled={busy}
      onClick={() => chooseFiles(label)}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = moving.current ? "move" : "copy";
        setDragging(label);
      }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(""); }}
      onDrop={(event) => {
        if (!event.dataTransfer.files.length) return; // a picture being moved: the box handles it
        event.preventDefault();
        event.stopPropagation();
        setDragging("");
        void addFiles(label, Array.from(event.dataTransfer.files));
      }}
    >
      <span className="dataset-upload-icon" aria-hidden="true">
        ↥
      </span>
      <strong>
        {movingId && current?.kind === "images"
          ? t(`Release to move into “${label}”`, `“${label}” میں منتقل کرنے کے لیے چھوڑیں`)
          : current?.kind === "table"
          ? t("Drop your CSV here", "اپنی CSV یہاں چھوڑیں")
          : current?.kind === "images" ? t(`Add pictures to “${label}”`, `“${label}” میں تصاویر شامل کریں`) : t("Drop files here", "فائلیں یہاں چھوڑیں")}
      </strong>
      <span>
        {movingId ? t("This moves the picture, without making a copy.", "اس سے تصویر منتقل ہوگی، نقل نہیں بنے گی۔") : t("Drop files from your computer, or click to choose", "کمپیوٹر سے فائلیں یہاں چھوڑیں یا چننے کے لیے دبائیں")}
      </span>
      <small>
        {current?.kind === "images"
          ? t(
              "PNG, JPG or WebP · up to 8 MB each",
              "PNG، JPG یا WebP · فی فائل ۸ MB تک",
            )
          : current?.kind === "audio"
            ? t(
                "WAV, MP3 or OGG · 0.1–10 seconds · up to 8 MB",
                "WAV، MP3 یا OGG · ۰٫۱–۱۰ سیکنڈ · ۸ MB تک",
              )
            : current?.kind === "table"
              ? t(
                  "CSV / TSV · 20 MB · 100,000 rows · 24 columns",
                  "CSV / TSV · ۲۰ MB · ۱۰۰٬۰۰۰ قطاریں · ۲۴ کالم",
                )
              : t(
                  "TXT · one example per line · up to 8 MB",
                  "TXT · ہر سطر ایک مثال · ۸ MB تک",
                )}
      </small>
    </button>
  );
  if (all === null)
    return (
      <div className="app-shell course-shell">
        <CourseHeader />
        <main className="course-main">
          <p role="status">
            {t("Opening your datasets…", "آپ کے ڈیٹا سیٹ کھول رہے ہیں…")}
          </p>
        </main>
      </div>
    );
  return (
    <div
      className="app-shell course-shell"
      dir={ur ? "rtl" : "ltr"}
      lang={language}
    >
      <CourseHeader />
      <main className="course-main model-lab dataset-builder">
        <CourseBack href="#/home" />
        <header className="dataset-intro">
          <div>
            <p className="dataset-eyebrow">
              {t("YOUR DATA → YOUR MODEL", "آپ کا ڈیٹا ← آپ کا ماڈل")}
            </p>
            <h1>{t("Dataset Builder", "ڈیٹا سیٹ بلڈر")}</h1>
            <p>
              {t(
                "Teach a model with your own examples. We will guide you one step at a time.",
                "اپنی مثالوں سے ماڈل کو سکھائیں۔ ہر قدم پر رہنمائی ملے گی۔",
              )}
            </p>
          </div>
          <div className="dataset-intro-art" aria-hidden="true">
            {kinds.map((type) => (
              <span key={type.id}>
                <DataIcon kind={type.id} />
              </span>
            ))}
          </div>
        </header>
        <DataGuide />
        <ProjectLibrary onSaved={dataset => { setAll(items => [dataset, ...(items ?? []).filter(item => item.id !== dataset.id)]); setOpenId(dataset.id); setKind(dataset.kind); setName(dataset.name); setQuickFlow(true); }} />
        <GroqLab onSaved={dataset => { setAll(items => [dataset, ...(items ?? []).filter(item => item.id !== dataset.id)]); setOpenId(dataset.id); setKind(dataset.kind); setName(dataset.name); setQuickFlow(true); }} />
        <button type="button" className="dataset-primary" aria-expanded={quickFlow} onClick={() => setQuickFlow(value => !value)}>{t("Import files or use drag & drop", "فائلیں لائیں یا کھینچ کر ڈیٹا سیٹ بنائیں")}</button>
        {quickFlow && <DatasetFlow datasets={all ?? []} current={(all ?? []).find(item => item.id === openId) ?? null} onNew={() => { setOpenId(""); setStep(1); }} onOpen={dataset => { setAll(items => [dataset, ...(items ?? []).filter(item => item.id !== dataset.id)]); setOpenId(dataset.id); setKind(dataset.kind); setName(dataset.name); }} />}
        <nav aria-label={t("Dataset steps", "ڈیٹا سیٹ کے مراحل")}>
          <ol className="dataset-builder-steps">
            {[
              t("Choose your data", "ڈیٹا چنیں"),
              t("Add examples", "مثالیں دیں"),
              t("Check & split", "جانچیں اور بانٹیں"),
              t("Ready to train", "ٹریننگ کے لیے تیار"),
            ].map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  disabled={
                    busy ||
                    (index > 0 && !current) ||
                    (index >= 2 && Boolean(draft)) ||
                    (index === 3 && !ready)
                  }
                  aria-current={step === index + 1 ? "step" : undefined}
                  onClick={() => go(index + 1)}
                >
                  <span>{index + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        {current && (
          <div className="dataset-current">
            <span>
              <DataIcon kind={current.kind} />
              <bdi>{current.name}</bdi>
            </span>
            <span>
              {title(current.kind)} · {count.toLocaleString()}{" "}
              {t("examples", "مثالیں")} · {t("Saved", "محفوظ")} v
              {current.version}
            </span>
          </div>
        )}
        {message && !(step === 2 && current?.categories.includes(feedbackLabel)) && (
          <p className="dataset-builder-message" role="status">
            {message}
          </p>
        )}
        {busy && !feedbackLabel && (
          <p role="status">
            {t(
              "Working… please wait. Your last saved version is kept safe.",
              "کام جاری ہے… انتظار کریں۔ آخری محفوظ ورژن برقرار ہے۔",
            )}
          </p>
        )}
        <section
          ref={panel}
          tabIndex={-1}
          className="dataset-panel"
          aria-label={t(`Step ${step}`, `مرحلہ ${step}`)}
        >
          {step === 1 && (
            <>
              <div className="dataset-panel-heading">
                <span className="dataset-step-number">1</span>
                <div>
                  <h2>
                    {t(
                      "What would you like to teach it?",
                      "آپ اسے کیا سکھانا چاہتے ہیں؟",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Choose a data type, then give your collection a name.",
                      "ڈیٹا کی قسم چنیں، پھر مجموعے کا نام دیں۔",
                    )}
                  </p>
                </div>
              </div>
              {all.length > 0 && (
                <label className="dataset-saved-picker">
                  {t(
                    "Or continue a saved dataset",
                    "یا محفوظ ڈیٹا سیٹ جاری رکھیں",
                  )}
                  <select
                    aria-label={t(
                      "Or continue a saved dataset",
                      "یا محفوظ ڈیٹا سیٹ جاری رکھیں",
                    )}
                    disabled={busy}
                    value={openId}
                    onChange={(event) => {
                      setOpenId(event.target.value);
                      setDraft(null);
                      if (event.target.value) go(2);
                    }}
                  >
                    <option value="">
                      {t("Choose a saved dataset…", "محفوظ ڈیٹا سیٹ چنیں…")}
                    </option>
                    {all.map((dataset) => (
                      <option key={dataset.id} value={dataset.id}>
                        {dataset.name} · {title(dataset.kind)} ·{" "}
                        {dataset.examples.length.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="dataset-type-grid">
                {kinds.map((type) => (
                  <button
                    type="button"
                    key={type.id}
                    disabled={busy}
                    aria-pressed={kind === type.id}
                    className="dataset-type-card"
                    onClick={() => setKind(type.id)}
                  >
                    <DataIcon kind={type.id} />
                    <strong>{type.name}</strong>
                    <span>{type.help}</span>
                    <span className="dataset-type-choice" aria-hidden="true">
                      {kind === type.id ? "✓" : "+"}
                    </span>
                  </button>
                ))}
              </div>
              <form
                className="dataset-builder-row"
                onSubmit={(event) => void create(event)}
              >
                <label>
                  {t("Dataset name", "ڈیٹا سیٹ کا نام")}
                  <input
                    value={name}
                    maxLength={40}
                    disabled={busy}
                    placeholder={t(
                      "e.g. Healthy and dry leaves",
                      "مثلاً صحت مند اور خشک پتے",
                    )}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <button className="primary" disabled={busy}>
                  {t("Create & continue", "بنائیں اور آگے چلیں")}{" "}
                  <span aria-hidden="true">{ur ? "←" : "→"}</span>
                </button>
              </form>
              <p className="dataset-privacy">
                {t(
                  "Your datasets and training stay on this device. Use objects or made-up data, not personal details.",
                  "آپ کا ڈیٹا اور ٹریننگ اسی ڈیوائس پر رہتے ہیں۔ اشیا یا فرضی ڈیٹا استعمال کریں، ذاتی تفصیلات نہیں۔",
                )}
              </p>
              {kind === "images" && (
                <details className="dataset-samples" open>
                  <summary>
                    {t(
                      "Just exploring? Try generated practice pictures",
                      "صرف سمجھنا ہے؟ ایپ کی بنائی مشق کی تصاویر آزمائیں",
                    )}
                  </summary>
                  <p>
                    {t(
                      "These are generated drawings for practice. Your own supported photos work too.",
                      "یہ مشق کی ڈرائنگ ہیں۔ اپنی تصاویر بھی استعمال کر سکتے ہیں۔",
                    )}
                  </p>
                  <div className="dataset-builder-actions">
                    {SAMPLE_SETS.map((set) => (
                      <button
                        key={set.id}
                        type="button"
                        disabled={busy}
                        onClick={() => void sample(set.id)}
                      >
                        {ur ? set.ur : set.en}
                      </button>
                    ))}
                  </div>
                </details>
              )}
            </>
          )}
          {step === 2 && current && (
            <>
              <div className="dataset-panel-heading">
                <span className="dataset-step-number">2</span>
                <div>
                  <h2>
                    {t(
                      "Add examples the model can learn from",
                      "سیکھنے کے لیے مثالیں دیں",
                    )}
                  </h2>
                  <p>
                    {current.kind === "table"
                      ? t(
                          "Download an example if needed, upload a CSV, then choose the answer column.",
                          "ضرورت ہو تو نمونہ ڈاؤن لوڈ کریں، CSV اپ لوڈ کریں، پھر جواب کا کالم چنیں۔",
                        )
                      : t(
                          "Make a category for each answer, then put matching examples inside it.",
                          "ہر جواب کا زمرہ بنائیں، پھر اس میں متعلقہ مثالیں رکھیں۔",
                        )}
                  </p>
                </div>
              </div>
              <input
                ref={picker}
                type="file"
                hidden
                multiple={current.kind !== "table"}
                accept={
                  current.kind === "images"
                    ? "image/png,image/jpeg,image/webp"
                    : current.kind === "audio"
                      ? ".wav,.mp3,.ogg,audio/wav,audio/mpeg,audio/ogg"
                      : current.kind === "table"
                        ? ".csv,.tsv,text/csv,text/tab-separated-values"
                        : ".txt,text/plain"
                }
                onChange={(event) => {
                  const files = Array.from(event.currentTarget.files ?? []);
                  event.currentTarget.value = "";
                  void addFiles(pickFor.current, files);
                }}
              />
              {current.kind === "table" ? (
                <>
                  <div className="dataset-csv-start">
                    <div>
                      <strong>
                        {t("Need a CSV to try?", "آزمانے کے لیے CSV چاہیے؟")}
                      </strong>
                      <p>
                        {t(
                          "Generated practice measurements with Small / Large labels. Download it, then drop it below. Your own CSV works too.",
                          "چھوٹے / بڑے لیبل کے ساتھ فرضی مشقی پیمائشیں۔ ڈاؤن لوڈ کرکے نیچے ڈالیں۔ اپنی CSV بھی استعمال کر سکتے ہیں۔",
                        )}
                      </p>
                    </div>
                    <label>
                      {t("Example rows", "نمونے کی قطاریں")}
                      <select
                        aria-label={t("Example rows", "نمونے کی قطاریں")}
                        value={sampleRows}
                        onChange={(event) =>
                          setSampleRows(Number(event.target.value))
                        }
                      >
                        {[60, 1000, CSV_ROWS].map((number) => (
                          <option key={number} value={number}>
                            {number.toLocaleString()}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        download(
                          practiceCSV(sampleRows),
                          "practice-measurements.csv",
                        )
                      }
                    >
                      {t("Download example CSV", "نمونہ CSV ڈاؤن لوڈ کریں")} ↓
                    </button>
                  </div>
                  {dropzone("csv")}
                  {draft && (
                    <div className="dataset-csv-map">
                      <h3>
                        {t(
                          `${draft.rows.length.toLocaleString()} rows read — not saved yet`,
                          `${draft.rows.length.toLocaleString()} قطاریں پڑھی گئیں — ابھی محفوظ نہیں`,
                        )}
                      </h3>
                      <label>
                        {t(
                          "Answer column (category to predict)",
                          "جواب کا کالم (پیش گوئی کا زمرہ)",
                        )}
                        <select
                          aria-label={t(
                            "Answer column (category to predict)",
                            "جواب کا کالم (پیش گوئی کا زمرہ)",
                          )}
                          value={target}
                          disabled={busy}
                          onChange={(event) => {
                            const index = Number(event.target.value);
                            setTarget(index);
                            setFeatures(
                              draft.columns
                                .map((_, n) => n)
                                .filter((n) => n !== index)
                                .slice(0, 12),
                            );
                          }}
                        >
                          {draft.columns.map((column, index) => (
                            <option key={column} value={index}>
                              {column}
                            </option>
                          ))}
                        </select>
                      </label>
                      <fieldset disabled={busy}>
                        <legend>
                          {t(
                            "Choose 1–12 input columns. Leave out names, IDs and the answer.",
                            "۱–۱۲ ان پٹ کالم چنیں۔ نام، آئی ڈی اور جواب الگ رکھیں۔",
                          )}
                        </legend>
                        <div className="dataset-feature-options">
                          {draft.columns.map(
                            (column, index) =>
                              index !== target && (
                                <label key={column}>
                                  <input
                                    type="checkbox"
                                    checked={features.includes(index)}
                                    onChange={(event) =>
                                      setFeatures(
                                        event.target.checked
                                          ? [...features, index]
                                          : features.filter(
                                              (value) => value !== index,
                                            ),
                                      )
                                    }
                                  />
                                  <bdi>{column}</bdi>
                                </label>
                              ),
                          )}
                        </div>
                      </fieldset>
                      <div className="dataset-builder-actions">
                        <button
                          type="button"
                          className="primary"
                          disabled={
                            busy || !features.length || features.length > 12
                          }
                          onClick={async () => {
                            if (!acquire()) return;
                            try {
                              const next = assignTable(
                                current,
                                draft.columns,
                                draft.rows,
                                target,
                                features,
                              );
                              if (await save(next)) {
                                setDraft(null);
                                setMessage(
                                  t(
                                    "All rows saved. Check the category counts, then continue.",
                                    "تمام قطاریں محفوظ ہیں۔ زمروں کی تعداد جانچ کر آگے چلیں۔",
                                  ),
                                );
                              }
                            } catch (failure) {
                              setMessage(
                                error(
                                  failure instanceof Error
                                    ? failure.message
                                    : "csv-target",
                                ),
                              );
                            } finally {
                              release();
                            }
                          }}
                        >
                          {t(
                            "Save these columns & rows",
                            "یہ کالم اور قطاریں محفوظ کریں",
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setDraft(null);
                            setMessage("");
                          }}
                        >
                          {t("Cancel import", "درآمد منسوخ کریں")}
                        </button>
                      </div>
                    </div>
                  )}
                  {(draft || current.columns) && (
                    <div className="dataset-table-scroll" tabIndex={0}>
                      <table dir="ltr">
                        <caption>
                          {t(
                            "Preview: first 8 rows. All valid rows are saved after confirmation.",
                            "جھلک: پہلی ۸ قطاریں۔ تصدیق کے بعد تمام درست قطاریں محفوظ ہوتی ہیں۔",
                          )}
                        </caption>
                        <thead>
                          <tr>
                            {(draft?.columns ?? current.columns)!.map(
                              (column) => (
                                <th key={column}>
                                  <bdi>{column}</bdi>
                                </th>
                              ),
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {(draft
                            ? draft.rows.slice(0, 8)
                            : current.examples
                                .slice(0, 8)
                                .map((example) => example.values!)
                          ).map((row, index) => (
                            <tr key={index}>
                              {row.map((value, n) => (
                                <td key={n} title={value}>
                                  <bdi>{value}</bdi>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {count > 0 && (
                    <>
                      <div className="dataset-category-counts">
                        {current.categories.map((label) => (
                          <span key={label}>
                            <bdi>{label}</bdi>
                            <strong>{counts[label].toLocaleString()}</strong>
                            {t("rows", "قطاریں")}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          download(
                            exportCSV(
                              current.columns!,
                              current.examples.map(
                                (example) => example.values!,
                              ),
                            ),
                            current.name + ".csv",
                          )
                        }
                      >
                        {t("Download my CSV", "میری CSV ڈاؤن لوڈ کریں")}
                      </button>
                      <p className="dataset-small-note">
                        {t(
                          "Exports keep spreadsheet formulas as text. To choose different columns, upload again; this clears the old split.",
                          "برآمد میں فارمولے متن رہتے ہیں۔ دوسرے کالم چننے کے لیے دوبارہ اپ لوڈ کریں؛ پرانی تقسیم ختم ہوگی۔",
                        )}
                      </p>
                    </>
                  )}
                </>
              ) : (
                <>
                  <form
                    className="dataset-builder-row"
                    onSubmit={(event) => void addCategory(event)}
                  >
                    <label>
                      {t("New category", "نیا زمرہ")}
                      <input
                        value={category}
                        maxLength={40}
                        disabled={busy}
                        placeholder={
                          current.kind === "audio"
                            ? t("e.g. Claps", "مثلاً تالیاں")
                            : current.kind === "text"
                              ? t("e.g. Greetings", "مثلاً سلام")
                              : t("e.g. Healthy leaves", "مثلاً صحت مند پتے")
                        }
                        onChange={(event) => setCategory(event.target.value)}
                      />
                    </label>
                    <button type="submit" disabled={busy}>
                      {t("Add category", "زمرہ بنائیں")} +
                    </button>
                  </form>
                  {!current.categories.length && (
                    <div className="dataset-empty">
                      <DataIcon kind={current.kind} />
                      <h3>
                        {t(
                          "Start with two categories",
                          "دو زمروں سے شروع کریں",
                        )}
                      </h3>
                      <p>
                        {t(
                          "A category is a possible answer. Give each one a clear name, then add matching examples.",
                          "زمرہ ایک ممکنہ جواب ہے۔ واضح نام دیں، پھر متعلقہ مثالیں دیں۔",
                        )}
                      </p>
                    </div>
                  )}
                  {current.kind === "images" && current.examples.length > 0 && (
                    <p className="dataset-drag-hint">
                      ✋ {t(
                        "Drag a picture onto another category’s empty move area. Or tap a picture, then tap its destination. Manage shows all pictures.",
                        "تصویر کھینچ کر دوسرے زمرے کی خالی منتقل کرنے والی جگہ پر چھوڑیں۔ یا پہلے تصویر، پھر مطلوبہ جگہ دبائیں۔ تمام تصاویر دیکھنے کے لیے مثالیں دیکھیں یا بدلیں کھولیں۔",
                      )}
                    </p>
                  )}
                  <div className="dataset-builder-grid">
                    {current.categories.map((label, index) => (
                      <article
                        key={label}
                        data-category={label}
                        className={`dataset-builder-category ${dragging === label && movingId ? "is-receiving" : ""}`}
                        style={{ ["--cat" as string]: CATEGORY_COLOURS[index % CATEGORY_COLOURS.length] }}
                        onDragOver={(event) => {
                          if (!moving.current) return;
                          event.preventDefault();
                          event.dataTransfer.dropEffect = "move";
                          setDragging(label);
                        }}
                        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(""); }}
                        onDrop={(event) => {
                          if (!moving.current) return;
                          event.preventDefault();
                          event.stopPropagation();
                          setDragging("");
                          moveDropped.current = true;
                          void moveExample(moving.current, label);
                        }}
                      >
                        <header>
                          <h3>
                            <bdi>{label}</bdi>
                          </h3>
                          <span className="dataset-count-pill">
                            {counts[label]} {t("examples", "مثالیں")}
                          </span>
                        </header>
                        <p
                          className={
                            counts[label] >= 5
                              ? "dataset-count-good"
                              : "dataset-count-needed"
                          }
                        >
                          {counts[label] >= 5
                            ? t(
                                "✓ Minimum reached · varied examples are better",
                                "✓ کم از کم تعداد پوری · مختلف مثالیں بہتر ہیں",
                              )
                            : t(
                                `Add ${5 - counts[label]} more to reach the minimum`,
                                `کم از کم تعداد کے لیے مزید ${5 - counts[label]} دیں`,
                              )}
                        </p>
                        {current.kind === "text" && (
                          <div className="dataset-text-entry">
                            <label>
                              {t(
                                `Examples for ${label} — one per line`,
                                `${label} کی مثالیں — ہر سطر میں ایک`,
                              )}
                              <textarea
                                value={text[label] ?? ""}
                                maxLength={100000}
                                rows={4}
                                disabled={busy}
                                placeholder={t(
                                  "Write a different example on each line…",
                                  "ہر سطر میں مختلف مثال لکھیں…",
                                )}
                                onChange={(event) =>
                                  setText((value) => ({
                                    ...value,
                                    [label]: event.target.value,
                                  }))
                                }
                              />
                            </label>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void addText(label)}
                            >
                              {t("Save these examples", "یہ مثالیں محفوظ کریں")}
                            </button>
                          </div>
                        )}
                        {dropzone(label)}
                        {feedbackAction === "upload" && categoryFeedback(label)}
                        <div className="dataset-example-preview">
                          {current.examples
                            .filter((example) => example.label === label)
                            .slice(0, 6)
                            .map((example) => (
                              <div
                                key={example.id}
                                data-example={example.id}
                                role={current.kind === "images" ? "button" : undefined}
                                tabIndex={current.kind === "images" ? 0 : undefined}
                                aria-label={current.kind === "images" ? t(`Select ${example.name} to move`, `${example.name} منتقل کرنے کے لیے چنیں`) : undefined}
                                aria-pressed={current.kind === "images" ? movingId === example.id : undefined}
                                onClick={() => { if (current.kind === "images") selectPicture(example); }}
                                onKeyDown={(event) => { if (current.kind === "images" && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); selectPicture(example); } }}
                                className={current.kind === "images" ? `is-draggable ${movingId === example.id ? "is-picked-up" : ""} ${lastMovedId === example.id ? "just-moved" : ""}` : undefined}
                                draggable={current.kind === "images" && !busy}
                                onDragStart={(event) => {
                                  moving.current = example.id;
                                  moveDropped.current = false;
                                  setMovingId(example.id);
                                  setMessage("");
                                  event.dataTransfer.setData("text/plain", example.id);
                                  event.dataTransfer.effectAllowed = "move";
                                }}
                                onDragEnd={() => {
                                  if (!moveDropped.current) {
                                    setFeedbackLabel(example.label);
                                    setFeedbackAction("move");
                                    setFeedbackTone("info");
                                    setMessage(t("Not moved. Drop the picture in another category’s empty move area.", "تصویر منتقل نہیں ہوئی۔ اسے دوسرے زمرے کی خالی منتقل کرنے والی جگہ پر چھوڑیں۔"));
                                  }
                                  moving.current = "";
                                  setMovingId("");
                                  setDragging("");
                                }}
                              >
                                {current.kind === "images" ? (
                                  <img
                                    src={example.data}
                                    alt={example.name}
                                    draggable={false}
                                    width={72}
                                    height={72}
                                  />
                                ) : current.kind === "audio" ? (
                                  <>
                                    <audio
                                      controls
                                      preload="none"
                                      src={example.data}
                                      aria-label={example.name}
                                    />
                                    <small>
                                      <bdi>{example.name}</bdi> ·{" "}
                                      {example.seconds?.toFixed(1)}s
                                    </small>
                                  </>
                                ) : (
                                  <p>
                                    <bdi>{example.text}</bdi>
                                  </p>
                                )}
                              </div>
                            ))}
                        </div>
                        {current.kind === "images" && <button type="button" disabled={busy} className={`dataset-picture-target ${movingId ? "is-ready" : ""}`} onClick={() => {
                          if (moving.current) { moveDropped.current = true; void moveExample(moving.current, label); }
                          else { setFeedbackLabel(label); setFeedbackAction("move"); setFeedbackTone("info"); setMessage(t("Select a picture first, then choose its destination here.", "پہلے تصویر چنیں، پھر یہاں اس کی نئی جگہ چنیں۔")); }
                        }}>
                          <strong>{movingId ? t(`Drop here → ${label}`, `یہاں چھوڑیں ← ${label}`) : t(`Move a picture into “${label}”`, `تصویر کو “${label}” میں منتقل کریں`)}</strong>
                          <span>{t("Drop a picture here, or select a thumbnail and tap this area.", "تصویر یہاں چھوڑیں، یا چھوٹی تصویر چن کر یہ جگہ دبائیں۔")}</span>
                        </button>}
                        {feedbackAction === "move" && categoryFeedback(label)}
                        {current.kind === "images" && counts[label] > 6 && <small className="dataset-preview-note">{t(`Showing 6 of ${counts[label]} pictures. Manage below shows every example.`, `${counts[label]} میں سے ۶ تصاویر دکھائی گئی ہیں۔ نیچے تمام مثالیں دیکھیں یا بدلیں۔`)}</small>}
                        {counts[label] > 0 && (
                          <details className="dataset-edit-examples">
                            <summary>
                              {t(
                                `Manage ${counts[label]} examples`,
                                `${counts[label]} مثالیں دیکھیں یا بدلیں`,
                              )}
                            </summary>
                            <ul>
                              {current.examples
                                .filter((example) => example.label === label)
                                .map((example) => (
                                  <li key={example.id}>
                                    <span title={example.name}>
                                      <bdi>{example.name}</bdi>
                                    </span>
                                    <select
                                      disabled={busy}
                                      value={example.label}
                                      aria-label={t(
                                        `Category of ${example.name}`,
                                        `${example.name} کا زمرہ`,
                                      )}
                                      onChange={(event) => void moveExample(example.id, event.target.value)}
                                    >
                                      {current.categories.map((value) => (
                                        <option key={value} value={value}>
                                          {value}
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      aria-label={t(
                                        `Remove ${example.name}`,
                                        `${example.name} ہٹائیں`,
                                      )}
                                      onClick={async () => {
                                        if (!acquire()) return;
                                        try {
                                          await save(
                                            changeCollection(current, {
                                              examples: current.examples.filter(
                                                (item) =>
                                                  item.id !== example.id,
                                              ),
                                            }),
                                          );
                                        } finally {
                                          release();
                                        }
                                      }}
                                    >
                                      ×
                                    </button>
                                  </li>
                                ))}
                            </ul>
                          </details>
                        )}
                        <details className="dataset-category-options">
                          <summary>
                            {t("Category options", "زمرے کے مزید طریقے")}
                          </summary>
                          {current.kind === "images" && (
                            <button
                              type="button"
                              disabled={
                                busy ||
                                counts[label] < 5 ||
                                count >= EXAMPLE_LIMIT ||
                                !current.examples.some(
                                  (example) =>
                                    example.label === label && !example.source,
                                )
                              }
                              onClick={async () => {
                                if (!acquire()) return;
                                try {
                                  const extra: Example[] = [];
                                  for (const image of current.examples
                                    .filter(
                                      (item) =>
                                        item.label === label && !item.source,
                                    )
                                    .slice(0, 40))
                                    for (const [index, data] of (
                                      await variants(image.data!)
                                    ).entries()) {
                                      if (count + extra.length >= EXAMPLE_LIMIT)
                                        break;
                                      extra.push({
                                        id: crypto.randomUUID(),
                                        label,
                                        name: image.name + "-" + index,
                                        data,
                                        source: image.id,
                                      });
                                    }
                                  if (
                                    await save(
                                      changeCollection(current, {
                                        examples: [
                                          ...current.examples,
                                          ...extra,
                                        ],
                                      }),
                                    )
                                  )
                                    setMessage(
                                      t(
                                        "Variations saved. Related copies stay in one split; they are not new independent examples.",
                                        "بدلی ہوئی نقلیں محفوظ۔ متعلقہ نقلیں ایک حصے میں رہتی ہیں؛ یہ نئی آزاد مثالیں نہیں۔",
                                      ),
                                    );
                                } catch {
                                  setMessage(error("file"));
                                } finally {
                                  release();
                                }
                              }}
                            >
                              {t(
                                "Make more from mine",
                                "میری تصاویر سے مزید بنائیں",
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              if (
                                !window.confirm(
                                  t(
                                    `Remove ${label} and all its examples?`,
                                    `${label} اور اس کی تمام مثالیں ہٹائیں؟`,
                                  ),
                                ) ||
                                !acquire()
                              )
                                return;
                              try {
                                await save(
                                  changeCollection(current, {
                                    categories: current.categories.filter(
                                      (value) => value !== label,
                                    ),
                                    examples: current.examples.filter(
                                      (example) => example.label !== label,
                                    ),
                                  }),
                                );
                              } finally {
                                release();
                              }
                            }}
                          >
                            {t("Remove category", "زمرہ ہٹائیں")}
                          </button>
                        </details>
                      </article>
                    ))}
                  </div>
                  <p className="dataset-small-note">
                    {t(
                      "Images, text and sounds: up to 600 examples. CSV: up to 100,000 rows.",
                      "تصاویر، متن اور آواز: ۶۰۰ مثالوں تک۔ CSV: ۱۰۰٬۰۰۰ قطاروں تک۔",
                    )}
                  </p>
                </>
              )}
              <div className="dataset-step-actions">
                <button type="button" disabled={busy} onClick={() => go(1)}>
                  ← {t("Back", "واپس")}
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={busy || !count || Boolean(draft)}
                  onClick={() => go(3)}
                >
                  {t("Check my data", "میرا ڈیٹا جانچیں")}{" "}
                  <span aria-hidden="true">{ur ? "←" : "→"}</span>
                </button>
              </div>
            </>
          )}
          {step === 3 && current && (
            <>
              <div className="dataset-panel-heading">
                <span className="dataset-step-number">3</span>
                <div>
                  <h2>
                    {t(
                      "Check it, then make three parts",
                      "جانچیں، پھر تین حصے بنائیں",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Use some examples to learn, and keep separate examples for a fair check.",
                      "کچھ مثالیں سیکھنے اور الگ مثالیں مناسب جانچ کے لیے رکھیں۔",
                    )}
                  </p>
                </div>
              </div>
              <div className="dataset-category-counts">
                {current.categories.map((label) => (
                  <span key={label}>
                    <bdi>{label}</bdi>
                    <strong>{counts[label].toLocaleString()}</strong>
                    {t("examples", "مثالیں")}
                  </span>
                ))}
              </div>
              {issues.filter((issue) => issue !== "split").length > 0 ? (
                <div className="dataset-check-warning">
                  <h3>
                    {t("A little more data is needed", "کچھ مزید ڈیٹا چاہیے")}
                  </h3>
                  <ul>
                    {issues
                      .filter((issue) => issue !== "split")
                      .map((issue) => (
                        <li key={issue}>{explain(issue)}</li>
                      ))}
                  </ul>
                  <button type="button" onClick={() => go(2)}>
                    {t("Go back & add examples", "واپس جاکر مثالیں دیں")}
                  </button>
                </div>
              ) : (
                <p className="dataset-check-success">
                  ✓{" "}
                  {t(
                    "Your categories have enough examples to split.",
                    "زمروں میں تقسیم کے لیے کافی مثالیں ہیں۔",
                  )}
                </p>
              )}
              <div className="dataset-split-cards">
                {[
                  [
                    "70%",
                    t("Train", "ٹریننگ"),
                    t(
                      "The model learns from this part.",
                      "ماڈل اس حصے سے سیکھتا ہے۔",
                    ),
                  ],
                  [
                    "15%",
                    t("Validate", "ویلیڈیشن"),
                    t(
                      "Compare settings before the final test.",
                      "آخری ٹیسٹ سے پہلے ترتیبات کا موازنہ۔",
                    ),
                  ],
                  [
                    "15%",
                    t("Test", "ٹیسٹ"),
                    t(
                      "Held aside for the final measured result.",
                      "آخری حقیقی جانچ کے لیے الگ رکھا حصہ۔",
                    ),
                  ],
                ].map(([percent, label, help]) => (
                  <article key={label}>
                    <strong dir="ltr">{percent}</strong>
                    <h3>{label}</h3>
                    <p>{help}</p>
                  </article>
                ))}
              </div>
              <p>
                {t(
                  "These are target percentages; small categories are rounded. Check wrong labels and duplicates. Splitting again changes which examples are held aside.",
                  "یہ مطلوبہ شرح ہے؛ چھوٹے زمروں میں تعداد قریب کی جاتی ہے۔ غلط لیبل اور نقلیں دیکھیں۔ دوبارہ تقسیم کرنے سے الگ رکھی مثالیں بدلتی ہیں۔",
                )}
              </p>
              <button
                type="button"
                disabled={busy || issues.some((issue) => issue !== "split")}
                onClick={async () => {
                  if (!acquire()) return;
                  try {
                    if (
                      await save(
                        splitCollection(
                          current,
                          Math.floor(Math.random() * 1e6),
                        ),
                      )
                    )
                      setMessage(
                        t(
                          "Saved: every example belongs to one part. You are ready to train.",
                          "محفوظ: ہر مثال ایک حصے میں ہے۔ اب ٹریننگ کے لیے تیار ہیں۔",
                        ),
                      );
                  } catch {
                    setMessage(
                      t(
                        "Check your examples before splitting.",
                        "تقسیم سے پہلے مثالیں جانچیں۔",
                      ),
                    );
                  } finally {
                    release();
                  }
                }}
              >
                {sizes.train
                  ? t("Split again", "دوبارہ تقسیم کریں")
                  : t(
                      "Make train / validation / test parts",
                      "ٹریننگ / ویلیڈیشن / ٹیسٹ حصے بنائیں",
                    )}
              </button>
              {sizes.train > 0 && (
                <div
                  className="dataset-actual-split"
                  dir="ltr"
                  aria-label={t("Actual split", "اصل تقسیم")}
                >
                  {(["train", "validation", "test"] as const).map((value) => (
                    <span
                      key={value}
                      style={{ flex: sizes[value] }}
                      title={value + ": " + sizes[value]}
                    >
                      {sizes[value].toLocaleString()}
                    </span>
                  ))}
                </div>
              )}
              <div className="dataset-step-actions">
                <button type="button" disabled={busy} onClick={() => go(2)}>
                  ← {t("Back to examples", "مثالوں پر واپس")}
                </button>
                <button
                  type="button"
                  className="primary"
                  disabled={busy || !ready}
                  onClick={() => go(4)}
                >
                  {t("Continue to training", "ٹریننگ کی طرف چلیں")}{" "}
                  <span aria-hidden="true">{ur ? "←" : "→"}</span>
                </button>
              </div>
            </>
          )}
          {step === 4 && current && (
            <>
              <div className="dataset-panel-heading">
                <span className="dataset-step-number">✓</span>
                <div>
                  <h2>
                    {t("Your dataset is ready", "آپ کا ڈیٹا سیٹ تیار ہے")}
                  </h2>
                  <p>
                    {t(
                      "Next, train a real model on your data and try a new example.",
                      "اب اپنے ڈیٹا پر اصل ماڈل ٹرین کریں اور نئی مثال آزمائیں۔",
                    )}
                  </p>
                </div>
              </div>
              <div className="dataset-ready-summary">
                <DataIcon kind={current.kind} />
                <h3>
                  <bdi>{current.name}</bdi>
                </h3>
                <p>
                  {count.toLocaleString()} {t("examples", "مثالیں")} ·{" "}
                  {current.categories.length} {t("categories", "زمرے")}
                </p>
                <div className="dataset-category-counts">
                  {(["train", "validation", "test"] as const).map(
                    (value, index) => (
                      <span key={value}>
                        {
                          [
                            t("Train", "ٹریننگ"),
                            t("Validation", "ویلیڈیشن"),
                            t("Test", "ٹیسٹ"),
                          ][index]
                        }
                        <strong>{sizes[value].toLocaleString()}</strong>
                      </span>
                    ),
                  )}
                </div>
                <a
                  className="dashboard-action"
                  href="#/image-training"
                  onClick={() => selectTrainingDataset(current.id)}
                >
                  {t(
                    "Train a model on this dataset",
                    "اس ڈیٹا سیٹ پر ماڈل ٹرین کریں",
                  )}{" "}
                  <span aria-hidden="true">{ur ? "←" : "→"}</span>
                </a>
                <p>
                  {t(
                    "The next screen computes results from your data. A high score is not guaranteed.",
                    "اگلی سکرین آپ کے ڈیٹا سے نتیجہ نکالے گی۔ زیادہ اسکور کی ضمانت نہیں۔",
                  )}
                </p>
              </div>
              <div className="dataset-step-actions">
                <button type="button" onClick={() => go(2)}>
                  {t("Edit my examples", "اپنی مثالیں بدلیں")}
                </button>
                <button type="button" onClick={() => go(1)}>
                  {t("Create another dataset", "دوسرا ڈیٹا سیٹ بنائیں")}
                </button>
              </div>
            </>
          )}
        </section>
        {current && (
          <details className="dataset-danger">
            <summary>
              {t("Delete this dataset…", "یہ ڈیٹا سیٹ حذف کریں…")}
            </summary>
            <p>
              {t(
                "This removes its saved examples on this device. It cannot be undone.",
                "اس ڈیوائس پر محفوظ مثالیں حذف ہوں گی۔ یہ واپس نہیں ہو سکتا۔",
              )}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (
                  !window.confirm(
                    t(
                      `Delete ${current.name} and all examples?`,
                      `${current.name} اور تمام مثالیں حذف کریں؟`,
                    ),
                  ) ||
                  !acquire()
                )
                  return;
                try {
                  await deleteDataset(current.id);
                  setAll((list) =>
                    (list ?? []).filter((dataset) => dataset.id !== current.id),
                  );
                  setOpenId("");
                  setDraft(null);
                  go(1);
                } catch {
                  setMessage(
                    t(
                      "Could not delete. Try again.",
                      "حذف نہیں ہوا۔ دوبارہ کوشش کریں۔",
                    ),
                  );
                } finally {
                  release();
                }
              }}
            >
              {t("Delete dataset permanently", "ڈیٹا سیٹ مستقل حذف کریں")}
            </button>
          </details>
        )}
      </main>
    </div>
  );
}
