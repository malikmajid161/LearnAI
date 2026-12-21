import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { focusTransition, type FocusState } from "./focus-policy";
import "./mixed-quiz.css";
import { readAccessSession } from "../access/preview-access";

export function useQuizFocus(
  active: boolean,
  attempt: string,
  onSubmit: () => void,
) {
  const student = readAccessSession();
  const storageKey =
    "learnai.quiz-focus." +
    JSON.stringify([
      student?.classId ?? "preview",
      student?.role,
      student?.id,
      attempt,
    ]);
  const read = () => {
    try {
      const warnings = Math.min(
        3,
        Math.max(0, Number(sessionStorage.getItem(storageKey)) || 0),
      );
      return { warnings, away: false, submitted: warnings >= 3 };
    } catch {
      return { warnings: 0, away: false, submitted: false };
    }
  };
  const [state, setState] = useState<FocusState>(read);
  const current = useRef(state),
    callback = useRef(onSubmit);
  callback.current = onSubmit;
  useEffect(() => {
    const fresh = read();
    current.current = fresh;
    setState(fresh);
  }, [attempt]);
  useEffect(() => {
    if (!active) return;
    if (current.current.submitted) {
      callback.current();
      return;
    }
    function leave() {
      const before = current.current;
      const next = focusTransition(before, "leave");
      current.current = next;
      setState(next);
      try {
        sessionStorage.setItem(storageKey, String(next.warnings));
      } catch {
        /* Current attempt remains protected without storage. */
      }
      if (!before.submitted && next.submitted) callback.current();
    }
    function returned() {
      if (document.visibilityState === "visible" && document.hasFocus()) {
        const next = focusTransition(current.current, "return");
        current.current = next;
        setState(next);
      }
    }
    function visibility() {
      if (document.visibilityState === "hidden") leave();
      else returned();
    }
    function navigation(event: MouseEvent) {
      const target =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!target) return;
      const href = target.getAttribute("href") ?? "";
      if (!href || href === "#workspace-main" || href === window.location.hash)
        return;
      event.preventDefault();
      event.stopPropagation();
      current.current = { ...current.current, away: false };
      leave();
      if (!current.current.submitted) {
        const next = focusTransition(current.current, "return");
        current.current = next;
        setState(next);
      }
    }
    // Blur and visibilitychange for one departure count as a single warning.
    window.addEventListener("blur", leave);
    window.addEventListener("focus", returned);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("click", navigation, true);
    return () => {
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", returned);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("click", navigation, true);
    };
  }, [active, attempt]);
  return state;
}

export function QuizFocusNotice({
  warnings,
  submitted = false,
}: {
  warnings: number;
  submitted?: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <aside className="quiz-focus-notice" role={warnings ? "alert" : "note"}>
      <strong>
        {submitted && warnings >= 3 ? (
          t(
            "Automatically submitted after 3 warnings",
            "۳ وارننگ کے بعد خودکار جمع ہو گیا",
          )
        ) : (
          <>
            {t("Tab/window warnings", "ٹیب یا ونڈو بدلنے کی وارننگ")}:{" "}
            <bdi dir="ltr">{warnings} / 3</bdi>
          </>
        )}
      </strong>
      <p>
        {t(
          "Keep this quiz tab and window active. Leaving it counts once. On the third warning, current answers are submitted; unanswered parts receive zero marks.",
          "کوئز کی یہی ٹیَب اور ونڈو کھلی رکھیں۔ اسے چھوڑنے پر ایک وارننگ ملے گی۔ تیسری وارننگ پر موجودہ جواب خود جمع ہوں گے؛ خالی حصوں کے نمبر صفر ہوں گے۔",
        )}
      </p>
    </aside>
  );
}
