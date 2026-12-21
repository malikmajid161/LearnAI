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
export type InterfaceTheme = "light" | "dark";
function readTheme(): InterfaceTheme {
  try { return localStorage.getItem("learnai.interface-theme") === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}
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
  theme: InterfaceTheme;
  setTheme: (value: InterfaceTheme) => void;
}>({ language: "en", setLanguage: () => {}, theme: "light", setTheme: () => {} });
/** Interface Provider at this module boundary. */
export function InterfaceProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<InterfaceTheme>(readTheme);
  const setTheme = (value: InterfaceTheme) => {
    setThemeState(value);
    try { localStorage.setItem("learnai.interface-theme", value); } catch { /* Keep the current session usable. */ }
  };
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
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
    <Context.Provider value={{ language, setLanguage, theme, setTheme }}>
      {children}
    </Context.Provider>
  );
}
export const useInterfaceLanguage = () => useContext(Context);
/** Interface Language Switch at this module boundary. */
export function InterfaceLanguageSwitch() {
  const { language, setLanguage, theme, setTheme } = useInterfaceLanguage();
  const dark = theme === "dark";
  const themeLabel = language === "ur" ? dark ? "لائٹ تھیم لگائیں" : "ڈارک تھیم لگائیں" : dark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <div className="interface-preferences">
    <div
      className="language-switch unified-language-switch"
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
    <button className="interface-theme-switch" type="button" aria-label={themeLabel} title={themeLabel} aria-pressed={dark} onClick={() => setTheme(dark ? "light" : "dark")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.7 13.2A8.5 8.5 0 0 1 10.8 3.3 8.5 8.5 0 1 0 20.7 13.2Z"/>}</svg>
      <span>{language === "ur" ? dark ? "لائٹ" : "ڈارک" : dark ? "Light" : "Dark"}</span>
    </button>
    </div>
  );
}
