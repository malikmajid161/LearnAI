// Starts the application entry point. Owner: Majid.
import { InterfaceProvider } from "./InterfaceLanguage";
import { createRoot } from "react-dom/client";
import { AppEntry } from "./AppEntry";
import "./styles.css";
import "./theme.css";
import "../../chapters/ch01_what_is_ai/ui/visual-learning/lesson-one.css";
import "./home-layout.css";
import "./ui-foundations.css";
import "./course-lab.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <InterfaceProvider>
    <AppEntry />
  </InterfaceProvider>,
);
