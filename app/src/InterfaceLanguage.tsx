// Interface language implementation. Owner: Majid.
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import interfaceStrings from "./shell-strings.json";
export type InterfaceLanguage = "en" | "ur";
/** Read Language at this module boundary. */
function readLanguage(): InterfaceLanguage {
  try {
    return localStorage.getItem("learnai.interface-language") === "ur"
      ? "ur"
      : "en";
  } catch {
    return "en";
  }
}
let currentLanguage = readLanguage();
export const getInterfaceLanguage = () => currentLanguage;
const Context = createContext<{
  language: InterfaceLanguage;
  setLanguage: (value: InterfaceLanguage) => void;
}>({ language: "en", setLanguage: () => {} });
/** Interface Provider at this module boundary. */
export function InterfaceProvider({ children }: { children: ReactNode }) {
  const [language, setState] = useState<InterfaceLanguage>(currentLanguage);
  const setLanguage = (value: InterfaceLanguage) => {
    currentLanguage = value;
    try {
      localStorage.setItem("learnai.interface-language", value);
    } catch {
      /* The current session still uses the selected language. */
    }
    setState(value);
  };
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
  }, [language]);
  return (
    <Context.Provider value={{ language, setLanguage }}>
      {children}
    </Context.Provider>
  );
}
export const useInterfaceLanguage = () => useContext(Context);
/** Interface Language Switch at this module boundary. */
export function InterfaceLanguageSwitch() {
  const { language, setLanguage } = useInterfaceLanguage();
  return (
    <div
      className="language-switch"
      role="group"
      aria-label={interfaceStrings.interfaceLanguage[language]}
    >
      <button
        type="button"
        aria-pressed={language === "en"}
        onClick={() => setLanguage("en")}
      >
        {interfaceStrings.englishLanguage[language]}
      </button>
      <button
        type="button"
        lang="ur"
        aria-pressed={language === "ur"}
        onClick={() => setLanguage("ur")}
      >
        {interfaceStrings.urduLanguage[language]}
      </button>
    </div>
  );
}
