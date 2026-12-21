import {
  mountDataTypeExplorer,
  type DataTypeExplorerConfig,
  type ExplorerLanguage,
  type ExplorerStrings,
} from "../../src/data-type-explorer";
import {
  mountDatasetLab,
  type DatasetLabConfig,
  type DatasetLabStrings,
} from "../../src/dataset-lab";
import type { DatasetLabHandle, DataTypeExplorerHandle } from "../../src/index";
import type { DatasetLabResult } from "../../src/dataset-lab";
import type { DataTypeExplorerResult } from "../../src/data-type-explorer";
import typesConfigFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/data-type-explorer.json";
import typesStringsFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/widget-config/strings.json";
import datasetConfigFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/widget-config/dataset-lab.json";
import datasetStringsFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/widget-config/strings.json";
import qualityConfigFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/widget-config/dataset-lab.json";
import qualityStringsFile from "../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/widget-config/strings.json";
import "./preview.css";

const root = document.querySelector<HTMLElement>("#preview-root");
if (!root) throw new Error("Preview root is missing");

const typesConfig = typesConfigFile as unknown as DataTypeExplorerConfig;
const typesStrings = typesStringsFile.strings as ExplorerStrings;
const datasetConfig = datasetConfigFile as unknown as DatasetLabConfig;
const datasetStrings = datasetStringsFile.strings as DatasetLabStrings;
const qualityConfig = qualityConfigFile as unknown as DatasetLabConfig;
const qualityStrings = qualityStringsFile.strings as DatasetLabStrings;
const previewText: Record<string, Record<ExplorerLanguage, string>> = {
  chapter: {
    en: "Chapter 2 · Data, the fuel of AI",
    ur: "Chapter 2 · Data, AI ka fuel",
  },
  lessonTypes: {
    en: "Lesson 2.1 · Types of data",
    ur: "Lesson 2.1 · Data ki qisamein",
  },
  lessonDataset: {
    en: "Lesson 2.2 · Labels and datasets",
    ur: "Lesson 2.2 · Labels aur datasets",
  },
  language: { en: "Preview language", ur: "Preview ki zaban" },
  activities: { en: "Chapter 2 activities", ur: "Chapter 2 ki activities" },
  english: { en: "English", ur: "English" },
  romanUrdu: { en: "Roman Urdu", ur: "Roman Urdu" },
  activityTypes: { en: "Data types", ur: "Data ki qisamein" },
  activityDataset: { en: "Label a dataset", ur: "Dataset ko label karein" },
  lessonQuality: {
    en: "Lesson 2.3 · Data quality and bias",
    ur: "Lesson 2.3 · Data quality aur bias",
  },
  activityQuality: { en: "Check data quality", ur: "Data quality jaanchein" },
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
  <main class="la-data-preview__main">
      <div class="la-data-preview__tabs" role="tablist" aria-label="Chapter 2 activity preview">
      <button id="tab-types" type="button" role="tab" aria-controls="activity-panel" data-activity="types"></button>
      <button id="tab-dataset" type="button" role="tab" aria-controls="activity-panel" data-activity="dataset"></button>
      <button id="tab-quality" type="button" role="tab" aria-controls="activity-panel" data-activity="quality"></button>
    </div>
    <div id="activity-panel" role="tabpanel" tabindex="0" aria-labelledby="tab-types"><div id="data-type-widget"></div></div>
  </main>
  <footer class="la-data-preview__footer"><span data-preview="footer"></span><span class="la-data-preview__offline"><i aria-hidden="true"></i><span data-preview="offline"></span></span></footer>
</div>`;

const widgetRoot = root.querySelector<HTMLElement>("#data-type-widget");
if (!widgetRoot) throw new Error("Activity mount point is missing");

let language: ExplorerLanguage = "en";
let activeActivity: "types" | "dataset" | "quality" = "types";
let activeWidget: DataTypeExplorerHandle | DatasetLabHandle | null = null;

function updateChrome(): void {
  root
    ?.querySelectorAll<HTMLButtonElement>("[data-activity]")
    .forEach((button) => {
      const selected = button.dataset.activity === activeActivity;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      button.setAttribute("aria-controls", "activity-panel");
      button.textContent =
        previewText[
          button.dataset.activity === "types"
            ? "activityTypes"
            : button.dataset.activity === "quality"
              ? "activityQuality"
              : "activityDataset"
        ][language];
    });
  const lessonKey =
    activeActivity === "types"
      ? "lessonTypes"
      : activeActivity === "quality"
        ? "lessonQuality"
        : "lessonDataset";
  const lessonTitle = root?.querySelector<HTMLElement>(
    '[data-preview="lesson"]',
  );
  if (lessonTitle) lessonTitle.textContent = previewText[lessonKey][language];
  const activeTab = root?.querySelector<HTMLButtonElement>(
    `[data-activity="${activeActivity}"]`,
  );
  const panel = root?.querySelector<HTMLElement>("#activity-panel");
  if (activeTab && panel) panel.setAttribute("aria-labelledby", activeTab.id);
  root
    ?.querySelector(".la-data-preview__tabs")
    ?.setAttribute("aria-label", previewText.activities[language]);
}

function mountActivity(): void {
  activeWidget?.destroy();
  widgetRoot?.replaceChildren();
  if (!widgetRoot) return;
  const onTypeComplete = (result: DataTypeExplorerResult) => {
    widgetRoot.dataset.score = String(result.score);
    widgetRoot.dataset.attempts = String(result.attempts);
  };
  const onDatasetComplete = (result: DatasetLabResult) => {
    widgetRoot.dataset.score = String(result.score);
    widgetRoot.dataset.attempts = String(result.attempts);
  };
  activeWidget =
    activeActivity === "types"
      ? mountDataTypeExplorer(widgetRoot, {
          lang: language,
          config: typesConfig,
          strings: typesStrings,
          onComplete: onTypeComplete,
        })
      : mountDatasetLab(widgetRoot, {
          lang: language,
          config: activeActivity === "quality" ? qualityConfig : datasetConfig,
          strings:
            activeActivity === "quality" ? qualityStrings : datasetStrings,
          onComplete: onDatasetComplete,
        });
  updateChrome();
}

function applyLanguage(next: ExplorerLanguage): void {
  language = next;
  document.documentElement.lang = language;
  activeWidget?.setLang(language);
  root?.querySelectorAll<HTMLElement>("[data-preview]").forEach((element) => {
    const key = element.dataset.preview;
    if (key && key !== "lesson")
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
  updateChrome();
}

root
  .querySelectorAll<HTMLButtonElement>("[data-language]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.language;
      if (next === "en" || next === "ur") applyLanguage(next);
    });
  });

root
  .querySelectorAll<HTMLButtonElement>("[data-activity]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      const activity = button.dataset.activity;
      if (
        activity !== "types" &&
        activity !== "dataset" &&
        activity !== "quality"
      )
        return;
      activeActivity = activity;
      mountActivity();
    });
    button.addEventListener("keydown", (event: KeyboardEvent) => {
      const tabs = Array.from(
        root!.querySelectorAll<HTMLButtonElement>("[data-activity]"),
      );
      const index = tabs.indexOf(button);
      const nextIndex =
        event.key === "ArrowRight"
          ? (index + 1) % tabs.length
          : event.key === "ArrowLeft"
            ? (index - 1 + tabs.length) % tabs.length
            : event.key === "Home"
              ? 0
              : event.key === "End"
                ? tabs.length - 1
                : -1;
      if (nextIndex < 0) return;
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      const activity = nextTab.dataset.activity;
      if (
        activity !== "types" &&
        activity !== "dataset" &&
        activity !== "quality"
      )
        return;
      activeActivity = activity;
      mountActivity();
      root
        ?.querySelector<HTMLButtonElement>(`[data-activity="${activity}"]`)
        ?.focus();
    });
  });

applyLanguage(language);
mountActivity();
