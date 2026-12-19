import { useEffect, useRef, useState } from "react";
import { ChapterOneActivityLayout } from "./ChapterOneActivityLayout";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { recordCourseProgress } from "../../../app/src/features/access/course-progress";
import { drawIcon, type IconName } from "../../../app/src/features/story-theatre/icons";
import { isLearningOrder, learningSteps, sortCards, type SortGroup } from "./lesson-one-tasks";
import "./meaning-lab.css";

// Active builder: Khuzaima. Practice the examples in the current Lesson 1.1 story.
function Picture({ name }: { name: IconName }) {
  const group = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!group.current) return;
    group.current.replaceChildren();
    drawIcon(name, group.current);
  }, [name]);
  return <svg className="l11-picture" viewBox="-30 -30 60 60" aria-hidden="true"><g ref={group}/></svg>;
}

export function LessonOneActivity() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const [stage, setStage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [sorted, setSorted] = useState<Record<string, SortGroup>>({});
  const [order, setOrder] = useState<string[]>(["", "", ""]);
  const [orderChecked, setOrderChecked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const ready = stage === 0 ? Object.keys(sorted).length === sortCards.length : stage === 1 ? orderChecked : verified;
  const titles = [t("Rule or guess?", "اصول یا اندازہ؟"), t("How does Robo learn?", "روبو کیسے سیکھتا ہے؟"), t("Check the picture", "تصویر جانچیں")];
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [stage]);

  function place(id: string, destination: string) {
    if (stage === 0 && (destination === "rule" || destination === "guess")) {
      const card = sortCards.find(c => c.id === id);
      if (!card || sorted[id]) return;
      if (card.group === destination) {
        setSorted(prev => ({ ...prev, [id]: destination }));
        setFeedback(t("✓ Correct. ", "✓ درست۔ ") + card.why[language]);
      } else {
        setFeedback(t("Try the other basket. ", "دوسری ٹوکری آزمائیں۔ ") + card.why[language]);
      }
    } else if (stage === 1 && /^sequence-[0-2]$/.test(destination)) {
      if (!learningSteps.some(s => s.id === id) || orderChecked) return;
      const slot = Number(destination.at(-1));
      setOrder(prev => {
        const updated = [...prev];
        const previousSlot = updated.indexOf(id);
        if (previousSlot !== -1) updated[previousSlot] = updated[slot];
        updated[slot] = id;
        return updated;
      });
      setFeedback("");
    } else if (stage === 2 && destination === "photo" && ["cat", "fox"].includes(id)) {
      setVerified(id === "fox");
      setFeedback(id === "fox"
        ? t("✓ It is a fox. In the lesson, the phone called it a cat. AI guesses can be wrong: people must check.", "✓ یہ لومڑی ہے۔ سبق میں فون نے اسے بلی کہا تھا۔ اے آئی کا اندازہ غلط ہو سکتا ہے: انسانوں کو جانچنا چاہیے۔")
        : t("Look again: a long pointed snout and a large bushy tail. Compare it with the fox in the picture guide.", "دوبارہ دیکھیں: لمبی نوکیلی تھوتھنی اور گھنی بڑی دم۔ تصویری رہنما کی لومڑی سے ملائیں۔"));
    }
    setSelected(null);
  }
  function select(id: string) {
    setSelected(id);
    setFeedback(t("Selected. Now tap where it belongs.", "چن لیا۔ اب درست جگہ پر دبائیں۔"));
  }
  function card(id: string, icon: IconName, label: string, detail?: string) {
    return <button key={id} type="button" className="l11-card" draggable aria-pressed={selected === id}
      onDragStart={e => { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; setSelected(id); }}
      onClick={() => select(id)}><Picture name={icon}/><strong>{label}</strong>{detail && <small>{detail}</small>}<span className="l11-grip" aria-hidden="true">⠿</span></button>;
  }
  function dropProps(destination: string) {
    return {
      onDragOver: (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; },
      onDrop: (e: React.DragEvent) => { e.preventDefault(); place(e.dataTransfer.getData("text/plain"), destination); },
      onClick: () => selected ? place(selected, destination) : setFeedback(t("Choose a picture card first.", "پہلے تصویری کارڈ چنیں۔")),
    };
  }
  function next() {
    if (!ready) return;
    if (stage === 2) setSaved(recordCourseProgress("activity.1"));
    setStage(stage + 1); setSelected(null); setFeedback("");
  }
  function restart() {
    setStage(0); setSelected(null); setSorted({}); setOrder(["", "", ""]); setOrderChecked(false); setVerified(false); setSaved(false); setFeedback("");
  }
  return <ChapterOneActivityLayout lesson="1.1"
    title={t("Your turn with Sana & Robo", "اب آپ کی باری، ثنا اور روبو کے ساتھ")}
    instruction={t("Use the pictures from your lesson. Drag a card, or tap it and then tap its place.", "اپنے سبق کی تصویریں استعمال کریں۔ کارڈ کھینچیں، یا اسے چن کر درست جگہ دبائیں۔")}>
    <div className="meaning-lab l11-story-practice">
      <ol className="meaning-steps" aria-label={t("Activity progress", "سرگرمی کی پیش رفت")}>
        {titles.map((title, i) => <li key={i} aria-current={stage === i ? "step" : undefined} data-complete={stage > i || undefined}><b>{stage > i ? "✓" : i + 1}</b><span>{title}</span></li>)}
      </ol>
      {stage < 3 ? <section className="course-panel l11-panel">
        <header className="l11-heading"><div className="l11-robo"><Picture name="robotSmile"/></div><div>
          <span className="meaning-kicker">{t("FROM YOUR LESSON", "آپ کے سبق سے")} · <bdi>{stage + 1} / 3</bdi></span>
          <h2 ref={heading} tabIndex={-1}>{titles[stage]}</h2>
          <p>{[
            t("Which follows a fixed rule? Which uses learned patterns? Sort the pictures.", "کون مقررہ اصول پر چلتا ہے؟ کون سیکھے ہوئے نمونے استعمال کرتا ہے؟ تصویریں الگ کریں۔"),
            t("Remember Robo's phone? Put the three steps in order, then check.", "روبو کا فون یاد ہے؟ تین مراحل ترتیب سے رکھیں، پھر جانچیں۔"),
            t("Remember the cat-and-fox mistake? Compare the picture with the guide. Add the correct label.", "بلی اور لومڑی والی غلطی یاد ہے؟ تصویر رہنما سے ملائیں۔ درست نام رکھیں۔"),
          ][stage]}</p>
        </div></header>

        {stage === 0 && <>
          <div className="l11-card-tray" aria-label={t("Picture cards", "تصویری کارڈ")}>
            {sortCards.filter(c => !sorted[c.id]).map(c => card(c.id, c.icon, c.title[language]))}
            {Object.keys(sorted).length === sortCards.length && <p className="l11-all-sorted">✓ {t("All pictures sorted!", "تمام تصویریں درست جگہ پر ہیں!")}</p>}
          </div>
          <div className="l11-baskets">{(["rule", "guess"] as const).map(group => <button type="button" key={group}
            className="l11-basket" data-group={group} data-selected={Boolean(selected)} data-drop={group} {...dropProps(group)}>
            <span className="l11-basket-heading"><Picture name={group === "rule" ? "gear" : "brain"}/><span><strong>{group === "rule" ? t("Fixed rule", "مقررہ اصول") : t("AI guess", "اے آئی کا اندازہ")}</strong><small>{group === "rule" ? t("Follows instructions", "ہدایات پر چلتا ہے") : t("Uses learned patterns", "سیکھے ہوئے نمونے استعمال کرتا ہے")}</small></span></span>
            <span className="l11-placed">{sortCards.filter(c => sorted[c.id] === group).map(c => <span key={c.id}><Picture name={c.icon}/><span>{c.title[language]}</span></span>)}</span>
            <span className="l11-drop-hint">＋ {t("Drop pictures here", "تصویریں یہاں رکھیں")}</span>
          </button>)}</div>
        </>}

        {stage === 1 && <>
          <div className="l11-card-tray l11-sequence-tray">{[learningSteps[2], learningSteps[0], learningSteps[1]].filter(s => !order.includes(s.id)).map(s => card(s.id, s.icon, s.title[language], s.detail[language]))}</div>
          <div className="l11-sequence" dir="ltr">{[0, 1, 2].map(i => {
            const item = learningSteps.find(s => s.id === order[i]);
            return <button type="button" key={i} className="l11-slot" data-drop={`sequence-${i}`} data-filled={Boolean(item)} {...dropProps(`sequence-${i}`)} aria-label={t("Step ", "مرحلہ ") + (i + 1)}>
              <b className="l11-slot-number">{i + 1}</b>{item ? <><Picture name={item.icon}/><strong dir={language === "ur" ? "rtl" : "ltr"}>{item.title[language]}</strong></> : <><span aria-hidden="true">＋</span><small>{t("Drop here", "یہاں رکھیں")}</small></>}
            </button>;
          })}</div>
          <div className="l11-order-actions"><button type="button" disabled={!order.some(Boolean) || orderChecked} onClick={() => { setOrder(["", "", ""]); setSelected(null); setFeedback(""); }}>{t("Start order again", "ترتیب دوبارہ بنائیں")}</button>
            <button type="button" className="primary" disabled={!order.every(Boolean) || orderChecked} onClick={() => {
              const ok = isLearningOrder(order); setOrderChecked(ok); setSelected(null);
              setFeedback(ok ? t("✓ Examples → Pattern → Guess. First show photos, then learn patterns, then try a new photo.", "✓ مثالیں ← نمونہ ← اندازہ۔ پہلے تصویریں، پھر نمونے سیکھنا، پھر نئی تصویر آزمانا۔") : t("Try again. First the phone needs examples of Robo. Then it learns a pattern, before guessing about a new photo.", "دوبارہ آزمائیں۔ پہلے فون کو روبو کی مثالیں چاہییں۔ پھر وہ نمونہ سیکھتا ہے، اس کے بعد نئی تصویر پر اندازہ لگاتا ہے۔"));
            }}>{t("Check my order", "میری ترتیب جانچیں")}</button></div>
        </>}

        {stage === 2 && <div className="l11-check-grid">
          <div className="l11-guide"><h3>{t("Picture guide", "تصویری رہنما")}</h3><div>{["cat", "fox"].map(name => <div key={name}><Picture name={name as IconName}/><strong>{name === "cat" ? t("Cat", "بلی") : t("Fox", "لومڑی")}</strong></div>)}</div><p>{t("Look at the pointed snout and bushy tail.", "نوکیلی تھوتھنی اور گھنی دم دیکھیں۔")}</p></div>
          <button type="button" className="l11-photo" data-drop="photo" {...dropProps("photo")} aria-label={t("Label the lesson picture", "سبق کی تصویر کا نام رکھیں")}>
            <span>{t("Picture from the story", "کہانی کی تصویر")}</span><Picture name="fox"/><strong>{verified ? t("✓ Fox", "✓ لومڑی") : t("Drop the correct name here", "درست نام یہاں رکھیں")}</strong>
          </button>
          <div className="l11-labels">{card("cat", "cat", t("Cat", "بلی"))}{card("fox", "fox", t("Fox", "لومڑی"))}</div>
        </div>}
        <div className="meaning-lab-feedback" role="status" aria-live="polite">{feedback || t("Your turn! Select a card and choose its place.", "آپ کی باری! کارڈ چنیں اور درست جگہ رکھیں۔")}</div>
        <footer className="meaning-lab-footer"><span>{ready ? t("✓ Well done!", "✓ شاباش!") : stage === 0 ? t("Sorted: ", "الگ کیے: ") + Object.keys(sorted).length + " / " + sortCards.length : stage === 1 ? t("Arrange all 3, then check", "تینوں ترتیب سے رکھیں، پھر جانچیں") : t("People check AI answers", "انسان اے آئی کے جواب جانچتے ہیں")}</span><button type="button" className="primary" disabled={!ready} onClick={next}>{stage === 2 ? t("Finish activity", "سرگرمی مکمل کریں") : t("Next task", "اگلا کام")} →</button></footer>
      </section> : <section className="course-panel meaning-complete"><Picture name="check"/><h2 ref={heading} tabIndex={-1}>{t("You remembered the lesson!", "آپ کو سبق یاد ہے!")}</h2><p>{t("Rules follow instructions. AI uses learned patterns to make guesses. People check those guesses.", "اصول ہدایات پر چلتے ہیں۔ اے آئی سیکھے ہوئے نمونوں سے اندازے لگاتی ہے۔ انسان ان اندازوں کو جانچتے ہیں۔")}</p><p role={saved ? "status" : "alert"}>{saved ? t("Activity complete. Progress saved.", "سرگرمی مکمل۔ پیش رفت محفوظ ہے۔") : t("Progress could not be saved. Please try again.", "پیش رفت محفوظ نہیں ہوئی۔ دوبارہ کوشش کریں۔")}</p>{!saved && <button type="button" onClick={() => setSaved(recordCourseProgress("activity.1"))}>{t("Retry saving", "دوبارہ محفوظ کریں")}</button>}<button type="button" onClick={restart}>{t("Try again", "دوبارہ آزمائیں")}</button><a className="dashboard-action" href="#/lesson/1.1/quiz">{t("Continue to quiz", "کوئز کی طرف جائیں")} →</a></section>}
    </div>
  </ChapterOneActivityLayout>;
}
