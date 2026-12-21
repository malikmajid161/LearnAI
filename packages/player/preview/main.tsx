// Starts the application entry point. Owner: Majid.
import { mountPreview } from "./preview";
import "./preview.css";
import { labels } from "./labels";

document.title = labels["preview.pageTitle"];
mountPreview(document.getElementById("root")!);
