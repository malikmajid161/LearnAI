// Dataset Builder (SRS FR-DSB-001..007): make a labelled image dataset, check it, split it, save it.
// Owner: Majid.
import { useEffect, useRef, useState } from "react";
import {
  MAX_IMAGES, MIN_PER_CATEGORY, blocking, cleanName, counts, edited, fileProblem, newDataset, problems,
  splitImages, splitSizes, type Dataset, type Problem,
} from "../../../../packages/widgets/dataset-builder/src/index";
import { CourseBack } from "../../CourseBack";
import { CourseHeader } from "../../CourseInterface";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "../guided-learning/model-lab.css";
import "./dataset-builder.css";
import { SAMPLE_SETS, deleteDataset, listDatasets, makeSample, saveDataset, selectTrainingDataset, shrink, variants } from "./store";

export function DatasetBuilder() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const [all, setAll] = useState<Dataset[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const pickFor = useRef("");

  useEffect(() => { void listDatasets().then(setAll).catch(() => { setAll([]); setMessage(t("Saving is not available here.", "یہاں محفوظ کرنا ممکن نہیں۔")); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const current = all?.find((d) => d.id === openId) ?? null;

  async function commit(next: Dataset) {
    try {
      await saveDataset(next);
      setAll(list => (list ?? []).map(d => d.id === next.id ? next : d));
      return true;
    } catch { setMessage(t("Could not save these changes. Try again; your saved dataset is unchanged.", "تبدیلیاں محفوظ نہیں ہو سکیں۔ دوبارہ آزمائیں؛ محفوظ ڈیٹا سیٹ برقرار ہے۔")); return false; }
  }
  async function create(event: React.FormEvent) {
    event.preventDefault();
    const clean = cleanName(name);
    if (!clean) return setMessage(t("Use 1 to 40 letters or digits for the name.", "نام میں 1 سے 40 حروف یا ہندسے رکھیں۔"));
    if (all?.some((d) => d.name.toLowerCase() === clean.toLowerCase())) return setMessage(t("You already have a dataset with that name.", "اس نام کا ڈیٹا سیٹ پہلے سے موجود ہے۔"));
    const dataset = newDataset(clean, crypto.randomUUID());
    try { await saveDataset(dataset); } catch { setMessage(t("Could not save the dataset. Please try again.", "ڈیٹا سیٹ محفوظ نہیں ہو سکا۔ دوبارہ کوشش کریں۔")); return; }
    setAll([...(all ?? []), dataset]);
    setOpenId(dataset.id);
    setName("");
    setMessage("");
  }
  async function addCategory(event: React.FormEvent) {
    event.preventDefault();
    if (!current) return;
    const clean = cleanName(category);
    if (!clean) return setMessage(t("Use 1 to 40 letters or digits for the category.", "زمرے کے نام میں 1 سے 40 حروف یا ہندسے رکھیں۔"));
    if (current.categories.some((c) => c.toLowerCase() === clean.toLowerCase())) return setMessage(t("That category already exists.", "یہ زمرہ پہلے سے موجود ہے۔"));
    if (!await commit(edited(current, { categories: [...current.categories, clean] }))) return;
    setCategory("");
    setMessage("");
  }
  async function addFiles(label: string, files: FileList | File[]) {
    if (!current) return;
    setBusy(true);
    let skipped = 0, bad = 0, images = [...current.images];
    for (const file of Array.from(files)) {
      if (images.length >= MAX_IMAGES) { skipped += 1; continue; }
      if (fileProblem(file)) { bad += 1; continue; }
      const data = await shrink(file);
      if (!data) { bad += 1; continue; }
      images.push({ id: crypto.randomUUID(), label, name: file.name.slice(0, 60), data });
    }
    const added = images.length - current.images.length;
    // New images change the data, so the old split is cleared and must be made again.
    if (added && !await commit(edited(current, { images: images.map(({ split: _s, ...rest }) => rest) }))) { setBusy(false); return; }
    setBusy(false);
    setMessage(
      [added && t(`${added} added.`, `${added} تصاویر شامل ہوئیں۔`),
        bad && t(`${bad} skipped: only PNG, JPEG or WebP pictures under 8 MB work.`, `${bad} چھوڑی گئیں: صرف 8 MB سے چھوٹی PNG، JPEG یا WebP تصاویر چلتی ہیں۔`),
        skipped && t(`${skipped} skipped: a dataset holds at most ${MAX_IMAGES} pictures.`, `${skipped} چھوڑی گئیں: ایک ڈیٹا سیٹ میں زیادہ سے زیادہ ${MAX_IMAGES} تصاویر۔`)]
        .filter(Boolean).join(" "),
    );
  }
  const clearSplit = (images: Dataset["images"]) => images.map(({ split: _s, ...rest }) => rest);

  function describe(problem: Problem): string {
    switch (problem.code) {
      case "few-categories": return t("Add at least two categories.", "کم از کم دو زمرے بنائیں۔");
      case "too-small": return t(`“${problem.category}” has ${problem.have} pictures. It needs at least 5 so the data can be split.`, `“${problem.category}” میں ${problem.have} تصاویر ہیں۔ تقسیم کے لیے کم از کم 5 چاہییں۔`);
      case "too-few-images": return t(`⚠ “${problem.category}” has only ${problem.have} pictures (${MIN_PER_CATEGORY} or more is better). You can still train, but the result will be less reliable. Try “Make more from mine”.`, `“${problem.category}” میں صرف ${problem.have} تصاویر ہیں (${MIN_PER_CATEGORY} یا زیادہ بہتر ہے)۔ آپ ٹریننگ کر سکتے ہیں مگر نتیجہ کم قابلِ اعتماد ہوگا۔ “میری تصاویر سے مزید بنائیں” آزمائیں۔`);
      case "imbalanced": return t(`“${problem.largest}” has more than twice as many pictures as “${problem.smallest}”. The model may favour it. You can still train.`, `“${problem.largest}” میں “${problem.smallest}” سے دوگنی سے زیادہ تصاویر ہیں۔ ماڈل اسی کی طرف جھک سکتا ہے۔ آپ پھر بھی ٹرین کر سکتے ہیں۔`);
      case "not-split": return t("Split the data into train, validation and test.", "ڈیٹا کو ٹرین، ویلیڈیشن اور ٹیسٹ میں تقسیم کریں۔");
      case "too-many": return t(`Too many pictures (limit ${MAX_IMAGES}).`, `تصاویر بہت زیادہ ہیں (حد ${MAX_IMAGES})۔`);
    }
  }

  if (all === null) return <div className="app-shell course-shell"><CourseHeader /><main className="course-main"><p>…</p></main></div>;
  const found = current ? problems(current) : [];
  const have = current ? counts(current) : {};
  const sizes = current ? splitSizes(current.images) : null;
  const ready = current && blocking(found).length === 0;

  return (
    <div className="app-shell course-shell" dir={ur ? "rtl" : "ltr"} lang={language}>
      <CourseHeader />
      <main className="course-main model-lab dataset-builder">
        <CourseBack href="#/home" />
        <h1>{t("Dataset Builder", "ڈیٹا سیٹ بلڈر")}</h1>
        <p>{t("Collect pictures, sort them into categories, check them, then split them for training. Datasets are saved on this device; training uses your school server.", "تصاویر جمع کریں، زمروں میں رکھیں، جانچیں، پھر ٹریننگ کے لیے تقسیم کریں۔ ڈیٹا سیٹ اسی ڈیوائس پر محفوظ ہے؛ ٹریننگ آپ کے اسکول سرور پر ہوتی ہے۔")}</p>
        <ol className="dataset-builder-steps"><li>{t("Name your dataset", "ڈیٹا سیٹ کا نام دیں")}</li><li>{t("Add categories & pictures", "زمرے اور تصاویر دیں")}</li><li>{t("Check & split", "جانچیں اور تقسیم کریں")}</li><li>{t("Train your model", "اپنا ماڈل ٹرین کریں")}</li></ol>
        {message && <p className="dataset-builder-message" role="status">{message}</p>}

        <section className="dataset-builder-list" aria-label={t("Your datasets", "آپ کے ڈیٹا سیٹ")}>
          <h2>{t("Your datasets", "آپ کے ڈیٹا سیٹ")}</h2>
          <ul>
            {all.map((d) => (
              <li key={d.id}>
                <button type="button" aria-pressed={d.id === openId} onClick={() => { setOpenId(d.id); setMessage(""); }}>
                  <bdi>{d.name}</bdi> · {d.images.length} {t("pictures", "تصاویر")} · v{d.version}
                </button>
              </li>
            ))}
            {all.length === 0 && <li>{t("No datasets yet.", "ابھی کوئی ڈیٹا سیٹ نہیں۔")}</li>}
          </ul>
          <h3>{t("Ready-made sample sets", "تیار نمونہ مجموعے")}</h3>
          <p>{t("No pictures to find: these are drawn by the app, 30 per category.", "تصاویر ڈھونڈنے کی ضرورت نہیں: یہ ایپ خود بناتی ہے، ہر زمرے میں 30۔")}</p>
          <div className="dataset-builder-actions">
            {SAMPLE_SETS.map((set) => (
              <button key={set.id} type="button" disabled={busy} onClick={async () => {
                setBusy(true);
                const base = set.id === "shapes" ? "Shapes" : "Patterns";
                const taken = new Set((all ?? []).map((d) => d.name));
                let label = base, n = 2;
                while (taken.has(label)) label = `${base} ${n++}`;
                const made = makeSample(set.id);
                const dataset = { ...newDataset(label, crypto.randomUUID()), categories: made.categories, images: made.images.map(({ id, label: l, name: nm, data }) => ({ id, label: l, name: nm, data })) };
                await saveDataset(dataset);
                setAll([...(all ?? []), dataset]); setOpenId(dataset.id); setBusy(false); setMessage("");
              }}>{ur ? set.ur : set.en}</button>
            ))}
          </div>
          <form onSubmit={create} className="dataset-builder-row">
            <label>{t("New dataset name", "نئے ڈیٹا سیٹ کا نام")}<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
            <button type="submit" className="primary">{t("Create", "بنائیں")}</button>
          </form>
        </section>

        {current && (<>
          <section aria-label={t("Categories", "زمرے")}>
            <h2><bdi>{current.name}</bdi></h2>
            <form onSubmit={addCategory} className="dataset-builder-row">
              <label>{t("New category", "نیا زمرہ")}<input value={category} maxLength={40} onChange={(e) => setCategory(e.target.value)} /></label>
              <button type="submit">{t("Add category", "زمرہ شامل کریں")}</button>
            </form>
            <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden
              onChange={(e) => { if (e.target.files) void addFiles(pickFor.current, e.target.files); e.target.value = ""; }} />
            <div className="dataset-builder-grid">
              {current.categories.map((label) => (
                <div key={label} className="dataset-builder-category"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); void addFiles(label, e.dataTransfer.files); }}>
                  <h3><bdi>{label}</bdi> <span>({have[label]})</span></h3>
                  <div className="dataset-builder-actions">
                    <button type="button" disabled={busy} onClick={() => { pickFor.current = label; picker.current?.click(); }}>
                      {t("Add pictures", "تصاویر شامل کریں")}
                    </button>
                    <button type="button" disabled={busy || have[label] === 0 || current.images.length >= MAX_IMAGES} onClick={async () => {
                      setBusy(true);
                      const source = current.images.filter((i) => i.label === label).slice(0, 40);
                      const added = [...current.images];
                      for (const image of source) for (const [k, data] of (await variants(image.data)).entries()) {
                        if (added.length >= MAX_IMAGES) break;
                        added.push({ id: crypto.randomUUID(), label, name: `${image.name.slice(0, 40)}-v${k + 1}`, data });
                      }
                      await commit(edited(current, { images: clearSplit(added) }));
                      setBusy(false);
                      setMessage(t("Added mirrored and brighter or darker copies. They look different to the model, but they are not new pictures, so real test results can still be lower.", "الٹی اور ہلکی یا گہری نقلیں شامل ہوئیں۔ ماڈل کو یہ مختلف لگتی ہیں مگر یہ نئی تصاویر نہیں، اس لیے اصل ٹیسٹ نتیجہ کم رہ سکتا ہے۔"));
                    }}>{t("Make more from mine", "میری تصاویر سے مزید بنائیں")}</button>
                    <button type="button" onClick={() => {
                      if (!window.confirm(t(`Remove “${label}” and its ${have[label]} pictures?`, `“${label}” اور اس کی ${have[label]} تصاویر ہٹائیں؟`))) return;
                      void commit(edited(current, { categories: current.categories.filter((c) => c !== label), images: clearSplit(current.images.filter((i) => i.label !== label)) }));
                    }}>{t("Remove category", "زمرہ ہٹائیں")}</button>
                  </div>
                  <p className="dataset-builder-drop">{t("or drop pictures here", "یا تصاویر یہاں ڈراپ کریں")}</p>
                  <ul className="dataset-builder-thumbs">
                    {current.images.filter((i) => i.label === label).map((image) => (
                      <li key={image.id}>
                        <img src={image.data} alt={image.name} width={64} height={64} />
                        <select aria-label={t(`Category of ${image.name}`, `${image.name} کا زمرہ`)} value={image.label}
                          onChange={(e) => void commit(edited(current, { images: clearSplit(current.images.map((i) => (i.id === image.id ? { ...i, label: e.target.value } : i))) }))}>
                          {current.categories.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <button type="button" aria-label={t(`Remove ${image.name}`, `${image.name} ہٹائیں`)}
                          onClick={() => void commit(edited(current, { images: clearSplit(current.images.filter((i) => i.id !== image.id)) }))}>✕</button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-label={t("Checks", "جانچ")} aria-live="polite">
            <h2>{t("Checks before training", "ٹریننگ سے پہلے جانچ")}</h2>
            {found.length === 0 ? <p>✓ {t("Everything looks ready.", "سب کچھ تیار ہے۔")}</p>
              : <ul>{found.map((p, n) => <li key={n}>{p.code === "imbalanced" || p.code === "too-few-images" ? "⚠" : "✗"} {describe(p)}</li>)}</ul>}
            <p>{t("Training can start when there are two or more categories, each with at least five pictures, and the data is split.", "ٹریننگ تب شروع ہو سکتی ہے جب دو یا زیادہ زمرے ہوں، ہر ایک میں کم از کم پانچ تصاویر ہوں، اور ڈیٹا تقسیم ہو۔")}</p>
            <h3>{t("Split the data", "ڈیٹا تقسیم کریں")}</h3>
            <p>{t("The model learns from the training part. The validation part helps you tune settings. The test part is kept hidden until the end, so the final score is honest.", "ماڈل ٹریننگ والے حصے سے سیکھتا ہے۔ ویلیڈیشن حصہ ترتیبات بہتر بنانے میں مدد دیتا ہے۔ ٹیسٹ حصہ آخر تک چھپا رہتا ہے تاکہ حتمی نتیجہ سچا ہو۔")}</p>
            <button type="button" disabled={blocking(found.filter((p) => p.code !== "not-split")).length > 0}
              onClick={() => void commit({ ...current, images: splitImages(current.images, Math.floor(Math.random() * 1e6)), version: current.version + 1, updated: Date.now() })}>
              {sizes && sizes.train ? t("Split again", "دوبارہ تقسیم کریں") : t("Split 70 / 15 / 15", "تقسیم 70 / 15 / 15")}
            </button>
            {sizes && sizes.train > 0 && <p>{t(`Train ${sizes.train} · Validation ${sizes.validation} · Test ${sizes.test}`, `ٹرین ${sizes.train} · ویلیڈیشن ${sizes.validation} · ٹیسٹ ${sizes.test}`)}</p>}
            <p>{t(`Saved as version ${current.version}.`, `ورژن ${current.version} کے طور پر محفوظ۔`)}</p>
            <div className="dataset-builder-actions">
              {ready && <a className="dashboard-action" href="#/image-training" onClick={() => selectTrainingDataset(current.id)}>{t("Train a model on this dataset", "اس ڈیٹا سیٹ پر ماڈل ٹرین کریں")}</a>}
              <button type="button" onClick={() => {
                if (!window.confirm(t(`Delete “${current.name}” and all its pictures? This cannot be undone.`, `“${current.name}” اور اس کی تمام تصاویر حذف کریں؟ یہ واپس نہیں ہو سکتا۔`))) return;
                void deleteDataset(current.id).then(() => { setAll((all ?? []).filter((d) => d.id !== current.id)); setOpenId(null); }).catch(() => setMessage(t("Could not delete this dataset. Try again.", "ڈیٹا سیٹ حذف نہیں ہو سکا۔ دوبارہ آزمائیں۔")));
              }}>{t("Delete dataset", "ڈیٹا سیٹ حذف کریں")}</button>
            </div>
          </section>
        </>)}
      </main>
    </div>
  );
}
