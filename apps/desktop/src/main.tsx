import { createRoot } from "react-dom/client";
import { AppEntry } from "./AppEntry";
import "./styles.css";
import "./theme.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(<AppEntry />);
