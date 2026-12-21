import { useInterfaceLanguage } from "./InterfaceLanguage";
import "./course-back.css";

export function CourseBack({ href }: { href: string }) {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  return (
    <a
      className="course-back-arrow"
      href={href}
      aria-label={ur ? "واپس جائیں" : "Go back"}
    >
      <span aria-hidden="true">{ur ? "→" : "←"}</span>
      <span>{ur ? "واپس" : "Back"}</span>
    </a>
  );
}
