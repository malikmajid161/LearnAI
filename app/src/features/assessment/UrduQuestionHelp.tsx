import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./urdu-question-help.css";
/** Optional question wording only; never includes an answer or explanation. */
export function UrduQuestionHelp({ text, questionId }: { text: string; questionId: string }) {
  const { language } = useInterfaceLanguage();
  if (!text.trim()) return null;
  return <details className="urdu-question-help" key={questionId} dir="rtl" lang="ur">
    <summary>{language === "ur" ? "سوال اردو میں سمجھیں" : "Understand the question in Urdu"}</summary>
    <p>{text}</p>
  </details>;
}
