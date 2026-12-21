// Starts the application entry point. Owner: Majid.
import { InterfaceProvider } from "./InterfaceLanguage";
import { createRoot } from "react-dom/client";
import { DesktopUpdateStatus } from "./DesktopUpdateStatus";
import { AppEntry } from "./AppEntry";
import "./styles.css";
import "./theme.css";
import "../../chapters/ch01_what_is_ai/ui/visual-learning/lesson-one.css";
import "./home-layout.css";
import "./ui-foundations.css";
import "./course-lab.css";
import "./interface-system.css";
import "./lesson-player-frame.css";
import "./phase-pages.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
// Electron applies native page zoom. Match it in browser previews without doubling it.
if (!navigator.userAgent.includes("Electron/")) {
  root.style.zoom = "0.8";
  root.style.minHeight = "calc(100dvh / 0.8)";
}
try {
  const theme = localStorage.getItem("learnai.interface-theme") === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
} catch { /* The provider supplies the default when storage is unavailable. */ }
createRoot(root).render(
  <InterfaceProvider>
    <AppEntry />
    <DesktopUpdateStatus />
  </InterfaceProvider>,
);
