// Final project workspace: plan, document, save, attach deliverables, submit a GitHub link (FR-FPW). Owner: Majid; review by Khuzaima.
import { useState } from "react";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { readAccessSession } from "../access/preview-access";
import { isTeacherPreview } from "../access/teacher-preview";
import {
  emptyProject, MILESTONES, missingForSubmission, NOTE_FIELDS, rubricFor, submitProject, supportedFile, SUPPORTED_FILES,
  validRepoUrl, type Milestone, type Missing, type NoteField, type Project,
} from "./model";
import "./final-project.css";

const key = () => {
  const s = readAccessSession();
  return "learnai.final-project.v1." + JSON.stringify(s ? [s.classId, s.role, s.id] : ["preview"]);
};
function load(): Project {
  try {
    return { ...emptyProject(), ...JSON.parse(localStorage.getItem(key()) ?? "{}") };
  } catch {
    return emptyProject();
  }
}

const OPTIONS = [
  ["classifier", "Photo classifier with my own dataset", "اپنے ڈیٹا سیٹ سے تصویری درجہ بندی"],
  ["chat", "Learning helper made with an AI chat tool", "اے آئی چیٹ ٹول سے سیکھنے کا مددگار"],
  ["media", "Poster, presentation or video made with AI tools", "اے آئی ٹولز سے پوسٹر، پریزنٹیشن یا ویڈیو"],
] as const;

export function FinalProject() {
  const { language: lang } = useInterfaceLanguage();
  const ur = lang === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [project, setProject] = useState(load);
  const [saved, setSaved] = useState(false);
  const preview = isTeacherPreview();
  const locked = Boolean(project.submission);
  const missing = missingForSubmission(project);
  const usesModel = project.option === "classifier";
  const names: Record<Milestone, [string, string]> = {
    planning: ["Planning", "منصوبہ بندی"], creation: ["Creation", "تخلیق"], verification: ["Verification", "تصدیق"],
    improvement: ["Improvement", "بہتری"], submission: ["Submission", "جمع کرانا"],
  };
  const noteNames: Record<NoteField, [string, string]> = {
    tools: ["Tools used", "استعمال شدہ ٹولز"], prompts: ["Prompts that mattered", "اہم پرامپٹس"], sources: ["Sources", "ذرائع"],
    checks: ["How you checked the result", "نتیجہ کیسے جانچا"], improvements: ["What you improved", "کیا بہتر کیا"],
    limitations: ["Limits of your work", "آپ کے کام کی حدیں"],
  };
  const missingNames: Record<Missing, [string, string]> = {
    problem: ["the problem", "مسئلہ"], users: ["who it is for", "یہ کس کے لیے ہے"], output: ["the expected output", "متوقع نتیجہ"],
    tools: ["tools used", "استعمال شدہ ٹولز"], checks: ["how you checked", "جانچ کا طریقہ"], limitations: ["limits", "حدیں"],
    explanation: ["your explanation", "آپ کی وضاحت"], repoUrl: ["a GitHub link like https://github.com/name/project", "گٹ ہب لنک جیسے https://github.com/name/project"],
  };
  function update(next: Project) {
    setProject(next);
    setSaved(false);
  }
  function save(next = project) {
    if (!preview) {
      try {
        localStorage.setItem(key(), JSON.stringify(next));
      } catch {
        return;
      }
    }
    setSaved(true);
  }
  function submit() {
    const next = submitProject(project, Date.now());
    setProject(next);
    save(next);
  }
  const text = (field: "problem" | "users" | "output" | "explanation", en: string, urdu: string, rows = 2) => (
    <label className="fp-field">
      <span>{t(en, urdu)}</span>
      <textarea rows={rows} disabled={locked} value={project[field]} onChange={(e) => update({ ...project, [field]: e.target.value })} />
    </label>
  );
  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={lang}>
      <CourseHeader />
      <main className="course-main final-project">
        <CourseBack href="#/home" />
        <header>
          <h1>{t("Final project", "فائنل پراجیکٹ")}</h1>
          <p>{t("Plan, build, check and submit one project. Save at any time.", "ایک پراجیکٹ کی منصوبہ بندی کریں، بنائیں، جانچیں اور جمع کرائیں۔ کسی بھی وقت محفوظ کریں۔")}</p>
        </header>
        <ol className="fp-steps" aria-label={t("Milestones", "مراحل")}>
          {MILESTONES.map((m) => (
            <li key={m} data-done={project.done.includes(m)}>
              <label>
                <input type="checkbox" disabled={locked || m === "submission"} checked={project.done.includes(m)}
                  onChange={(e) => update({ ...project, done: e.target.checked ? [...project.done, m] : project.done.filter((x) => x !== m) })} />
                {t(...names[m])}
              </label>
            </li>
          ))}
        </ol>
        <section className="fp-card">
          <h2>{t("1. Plan", "۱۔ منصوبہ")}</h2>
          <label className="fp-field">
            <span>{t("Project option", "پراجیکٹ کی قسم")}</span>
            <select disabled={locked} value={project.option} onChange={(e) => update({ ...project, option: e.target.value })}>
              <option value="">{t("Choose one", "ایک چنیں")}</option>
              {OPTIONS.map(([id, en, urdu]) => <option key={id} value={id}>{t(en, urdu)}</option>)}
            </select>
          </label>
          {text("problem", "The problem you want to solve", "وہ مسئلہ جو آپ حل کرنا چاہتے ہیں")}
          {text("users", "Who it is for", "یہ کس کے لیے ہے")}
          {text("output", "What the finished project will give", "مکمل پراجیکٹ کیا دے گا")}
        </section>
        <section className="fp-card">
          <h2>{t("2. Document your work", "۲۔ اپنے کام کی دستاویز")}</h2>
          {NOTE_FIELDS.map((field) => (
            <label className="fp-field" key={field}>
              <span>{t(...noteNames[field])}</span>
              <textarea rows={2} disabled={locked} value={project.notes[field]} onChange={(e) => update({ ...project, notes: { ...project.notes, [field]: e.target.value } })} />
            </label>
          ))}
        </section>
        <section className="fp-card">
          <h2>{t("3. Files and link", "۳۔ فائلیں اور لنک")}</h2>
          <label className="fp-field">
            <span>{t(`Add files (${SUPPORTED_FILES.join(", ")})`, `فائلیں شامل کریں (${SUPPORTED_FILES.join("، ")})`)}</span>
            <input type="file" multiple disabled={locked} accept={SUPPORTED_FILES.join(",")}
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []).filter((f) => supportedFile(f.name)).map((f) => ({ name: f.name, size: f.size }));
                update({ ...project, files: [...project.files, ...picked.filter((f) => !project.files.some((x) => x.name === f.name))] });
              }} />
          </label>
          <p className="fp-note">{t("This version records file names and sizes only. Hand the files to your teacher as they ask.", "اس ورژن میں صرف فائلوں کے نام اور سائز درج ہوتے ہیں۔ فائلیں استاد کے کہنے کے مطابق انہیں دیں۔")}</p>
          <ul>{project.files.map((f) => <li key={f.name}><bdi>{f.name}</bdi> · {Math.ceil(f.size / 1024)} KB</li>)}</ul>
          <label className="fp-field">
            <span>{t("GitHub repository link", "گٹ ہب ریپوزیٹری کا لنک")}</span>
            <input type="url" dir="ltr" disabled={locked} value={project.repoUrl} onChange={(e) => update({ ...project, repoUrl: e.target.value })} aria-invalid={Boolean(project.repoUrl) && !validRepoUrl(project.repoUrl)} />
          </label>
          {text("explanation", "Explain your project in a few sentences", "اپنے پراجیکٹ کی چند جملوں میں وضاحت کریں", 3)}
        </section>
        <section className="fp-card">
          <h2>{t("How it will be assessed", "جانچ کیسے ہوگی")}</h2>
          <ul>
            {rubricFor(usesModel).map((c) => (
              <li key={c}>{t(
                { understanding: "Understanding", usefulness: "Usefulness", verification: "Verification", originality: "Originality", presentation: "Presentation", accuracy: "Model accuracy" }[c],
                { understanding: "سمجھ", usefulness: "افادیت", verification: "تصدیق", originality: "اصلیت", presentation: "پیشکش", accuracy: "ماڈل کی درستگی" }[c],
              )}</li>
            ))}
          </ul>
        </section>
        <div className="fp-actions">
          <button type="button" disabled={locked} onClick={() => save()}>{t("Save", "محفوظ کریں")}</button>
          <button type="button" className="primary" disabled={locked || missing.length > 0 || preview} onClick={submit}>{t("Submit project", "پراجیکٹ جمع کرائیں")}</button>
          {saved && <span role="status">{t("Saved on this device.", "اس ڈیوائس پر محفوظ ہو گیا۔")}</span>}
        </div>
        {!locked && missing.length > 0 && (
          <p className="fp-note">{t("Still needed before you can submit: ", "جمع کرانے سے پہلے ابھی چاہیے: ")}{missing.map((m) => t(...missingNames[m])).join(t(", ", "، "))}.</p>
        )}
        {project.submission && (
          <p className="fp-confirm" role="status">
            {t("Submitted.", "جمع ہو گیا۔")} <bdi>{project.submission.code}</bdi> · {new Date(project.submission.at).toLocaleString(ur ? "ur-PK" : "en-GB")}
          </p>
        )}
        {preview && <p className="fp-note">{t("Teacher preview: nothing is saved or submitted.", "استاد کی جھلک: کچھ محفوظ یا جمع نہیں ہوتا۔")}</p>}
      </main>
    </div>
  );
}
