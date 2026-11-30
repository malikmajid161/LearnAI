import {
  mountDataTypeExplorer,
  type DataTypeExplorerConfig,
  type ExplorerLanguage,
  type ExplorerStrings,
} from "../../src/data-type-explorer";
import configFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/data-type-explorer.json";
import stringsFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/strings.json";
import "./preview.css";

const root = document.querySelector<HTMLElement>("#preview-root");
if (!root) throw new Error("Preview root is missing");

const config = configFile as unknown as DataTypeExplorerConfig;
const strings = stringsFile.strings as ExplorerStrings;
const previewText: Record<string, Record<ExplorerLanguage, string>> = {
  chapter: {
    en: "Chapter 2 · Data, the fuel of AI",
    ur: "Chapter 2 · Data, AI ka fuel",
  },
  lesson: {
    en: "Lesson 2.1 · Types of data",
    ur: "Lesson 2.1 · Data ki qisamein",
  },
  language: { en: "Preview language", ur: "Preview ki zaban" },
  english: { en: "English", ur: "English" },
  romanUrdu: { en: "Roman Urdu", ur: "Roman Urdu" },
  footer: {
    en: "LearnAI · Interactive AI lessons",
    ur: "LearnAI · Interactive AI lessons",
  },
  offline: { en: "Works offline", ur: "Offline kaam karta hai" },
};

root.innerHTML = `<div class="la-data-preview">
  <header class="la-data-preview__topbar">
    <a class="la-data-preview__brand" href="#"><span class="la-data-preview__mark" aria-hidden="true">L</span><span>LearnAI</span></a>
    <div class="la-data-preview__lesson"><span data-preview="chapter"></span><strong data-preview="lesson"></strong></div>
    <div class="la-data-preview__language" role="group" aria-label=""><button type="button" data-language="en"></button><button type="button" data-language="ur"></button></div>
  </header>
  <main class="la-data-preview__main"><div id="data-type-widget"></div></main>
  <footer class="la-data-preview__footer"><span data-preview="footer"></span><span class="la-data-preview__offline"><i aria-hidden="true"></i><span data-preview="offline"></span></span></footer>
</div>`;

const widgetRoot = root.querySelector<HTMLElement>("#data-type-widget");
if (!widgetRoot) throw new Error("Data type widget mount point is missing");

let language: ExplorerLanguage = "en";
const widget = mountDataTypeExplorer(widgetRoot, {
  lang: language,
  config,
  strings,
  onComplete(result) {
    widgetRoot.dataset.score = String(result.score);
    widgetRoot.dataset.attempts = String(result.attempts);
  },
});

function applyLanguage(next: ExplorerLanguage): void {
  language = next;
  document.documentElement.lang = language;
  widget.setLang(language);
  root?.querySelectorAll<HTMLElement>("[data-preview]").forEach((element) => {
    const key = element.dataset.preview;
    if (key)
      element.textContent =
        previewText[key]?.[language] ?? previewText[key]?.en ?? key;
  });
  root
    ?.querySelectorAll<HTMLButtonElement>("[data-language]")
    .forEach((button) => {
      const buttonLanguage = button.dataset.language;
      if (buttonLanguage !== "en" && buttonLanguage !== "ur") return;
      const selected = buttonLanguage === language;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
      button.textContent =
        previewText[buttonLanguage === "en" ? "english" : "romanUrdu"][
          language
        ];
    });
  root
    ?.querySelector(".la-data-preview__language")
    ?.setAttribute("aria-label", previewText.language[language]);
}

root
  .querySelectorAll<HTMLButtonElement>("[data-language]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.language;
      if (next === "en" || next === "ur") applyLanguage(next);
    });
  });

applyLanguage(language);
