import {
  mountGuidedSort,
  mountRecognizerLab,
  type GuidedSortConfig,
  type RecognizerLabConfig,
  type WidgetLanguage,
  type WidgetStrings,
} from "../src/index";
import sortConfigFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/guided-sort.json";
import recognizerConfigFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/recognizer-lab.json";
import stringsFile from "../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json";
import "./preview.css";

const root = document.querySelector<HTMLElement>("#preview-root");
if (!root) throw new Error("Preview root element is missing");

const sortConfig = sortConfigFile as unknown as GuidedSortConfig;
const recognizerConfig = recognizerConfigFile as unknown as RecognizerLabConfig;
const strings = stringsFile.strings as WidgetStrings;
let language: WidgetLanguage = "en";
let activeTab: "sort" | "recognizer" = "sort";
let activeWidget: { setLang: (lang: WidgetLanguage) => void; destroy: () => void } | null = null;

root.innerHTML = `<div class="la-preview">
  <header class="la-preview__topbar">
    <a class="la-preview__brand" href="#"><span class="la-preview__brand-mark" aria-hidden="true">L</span><span>LearnAI</span></a>
    <div class="la-preview__lesson"><span data-copy="1.1.4.w.preview.chapter"></span><strong data-copy="1.1.4.w.preview.lesson"></strong></div>
    <div class="la-preview__language" role="group" data-label-id="1.1.4.w.preview.language.group">
      <button type="button" data-lang="en"></button>
      <button type="button" data-lang="ur"></button>
    </div>
  </header>
  <section class="la-preview__content">
    <div class="la-preview__intro"><span class="la-preview__step" data-copy="1.1.4.w.preview.activity"></span><span class="la-preview__duration" data-copy="1.1.4.w.preview.duration"></span></div>
    <div class="la-preview__tabs" role="tablist" data-label-id="1.1.4.w.preview.tabs.label">
      <button type="button" role="tab" data-widget="sort" data-label-id="1.1.4.w.preview.tab.sort"></button>
      <button type="button" role="tab" data-widget="recognizer" data-label-id="1.1.4.w.preview.tab.recognizer"></button>
    </div>
    <div id="activity-widget"></div>
  </section>
  <footer class="la-preview__footer"><span data-copy="1.1.4.w.preview.footer"></span><span class="la-preview__offline"><i aria-hidden="true"></i><span data-copy="1.1.4.w.preview.offline"></span></span></footer>
</div>`;

const widgetRoot = root.querySelector<HTMLElement>("#activity-widget");
if (!widgetRoot) throw new Error("Activity widget mount point is missing");

function mountActiveWidget(): void {
  activeWidget?.destroy();
  widgetRoot?.replaceChildren();
  if (!widgetRoot) return;

  const onComplete = (result: { score: number; attempts: number }) => {
    widgetRoot.dataset.score = String(result.score);
    widgetRoot.dataset.attempts = String(result.attempts);
  };

  activeWidget = activeTab === "sort"
    ? mountGuidedSort(widgetRoot, { lang: language, config: sortConfig, strings, onComplete })
    : mountRecognizerLab(widgetRoot, { lang: language, config: recognizerConfig, strings, onComplete });

  root?.querySelectorAll<HTMLButtonElement>("[data-widget]").forEach((button) => {
    const selected = button.dataset.widget === activeTab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
}

function applyLanguage(nextLanguage: WidgetLanguage): void {
  language = nextLanguage;
  document.documentElement.lang = language;
  activeWidget?.setLang(language);
  root?.querySelectorAll<HTMLElement>("[data-copy], [data-label-id]").forEach((element) => {
    const id = element.dataset.copy ?? element.dataset.labelId;
    if (!id) return;
    const translation = strings[id]?.[language] ?? strings[id]?.en ?? id;
    if (element instanceof HTMLButtonElement && element.dataset.labelId) {
      element.textContent = translation;
    } else if (element.hasAttribute("data-copy")) {
      element.textContent = translation;
    }
    if (element.hasAttribute("data-label-id") && !(element instanceof HTMLButtonElement)) {
      element.setAttribute("aria-label", translation);
    }
  });
  root?.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((button) => {
    const isSelected = button.dataset.lang === language;
    button.setAttribute("aria-pressed", String(isSelected));
    button.classList.toggle("is-selected", isSelected);
    const id = button.dataset.lang === "ur" ? "1.1.4.w.preview.language.ur" : "1.1.4.w.preview.language.en";
    button.textContent = strings[id]?.[language] ?? strings[id]?.en ?? id;
  });
}

root.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextLanguage = button.dataset.lang;
    if (nextLanguage === "en" || nextLanguage === "ur") applyLanguage(nextLanguage);
  });
});

root.querySelectorAll<HTMLButtonElement>("[data-widget]").forEach((button) => {
  button.addEventListener("click", () => {
    const tab = button.dataset.widget;
    if (tab !== "sort" && tab !== "recognizer") return;
    activeTab = tab;
    mountActiveWidget();
  });
});

applyLanguage(language);
mountActiveWidget();
