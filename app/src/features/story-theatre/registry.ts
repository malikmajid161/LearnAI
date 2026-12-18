// Lessons that play as automatic stories. Add one entry per lesson as it is built. Owner: Majid.
import type { Line, Text, Theatre } from "./engine";
import { lesson11 } from "./scripts-1-1";
import { lesson12 } from "./scripts-1-2";
import { lesson13 } from "./scripts-1-3";
import { lesson20 } from "./scripts-2-0";
import { lesson21 } from "./scripts-2-1";
import { lesson22 } from "./scripts-2-2";
import { lesson23 } from "./scripts-2-3";
import { lesson43 } from "./scripts-4-3";
import lines43 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_03_overfitting_and_underfitting/theatre/lines.json";
import { lesson42 } from "./scripts-4-2";
import lines42 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_02_reading_errors/theatre/lines.json";
import { lesson41 } from "./scripts-4-1";
import lines41 from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_01_measuring_accuracy/theatre/lines.json";
import { lesson33 } from "./scripts-3-3";
import lines33 from "../../../../chapters/ch03_how_machines_learn/lesson03_03_learning_without_labels/theatre/lines.json";
import { lesson32 } from "./scripts-3-2";
import lines32 from "../../../../chapters/ch03_how_machines_learn/lesson03_02_training_versus_testing_data/theatre/lines.json";
import { lesson31 } from "./scripts-3-1";
import lines31 from "../../../../chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/theatre/lines.json";
import lines23 from "../../../../chapters/ch02_data_the_fuel_of_ai/lesson02_03_data_quality_and_bias/theatre/lines.json";
import lines22 from "../../../../chapters/ch02_data_the_fuel_of_ai/lesson02_02_labels_and_datasets/theatre/lines.json";
import lines21 from "../../../../chapters/ch02_data_the_fuel_of_ai/lesson02_01_types_of_data/theatre/lines.json";
import lines20 from "../../../../chapters/ch02_data_the_fuel_of_ai/lesson02_00_what_is_data/theatre/lines.json";
import lines13 from "../../../../chapters/ch01_what_is_ai/lesson01_03_ai_in_everyday_life/theatre/lines.json";
import lines12 from "../../../../chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/theatre/lines.json";
import lines11 from "../../../../chapters/ch01_what_is_ai/lesson01_01_what_is_ai/theatre/lines.json";

export type Chapter = {
  id: string;
  title: Text;
  run: (t: Theatre) => Promise<void>;
};
export type TheatreLesson = {
  prefix: string;
  chapters: Chapter[];
  lines: Line[];
};

export const theatreLessons: Record<string, TheatreLesson> = {
  "1.1": {
    prefix: "l11",
    chapters: lesson11.chapters,
    lines: lines11 as Line[],
  },
  "1.2": {
    prefix: "l12",
    chapters: lesson12.chapters,
    lines: lines12 as Line[],
  },
  "1.3": {
    prefix: "l13",
    chapters: lesson13.chapters,
    lines: lines13 as Line[],
  },
  "2.0": {
    prefix: "l20",
    chapters: lesson20.chapters,
    lines: lines20 as Line[],
  },
  "3.1": {
    prefix: "l31",
    chapters: lesson31.chapters,
    lines: lines31 as Line[],
  },
  "3.2": {
    prefix: "l32",
    chapters: lesson32.chapters,
    lines: lines32 as Line[],
  },
  "3.3": {
    prefix: "l33",
    chapters: lesson33.chapters,
    lines: lines33 as Line[],
  },
  "4.1": {
    prefix: "l41",
    chapters: lesson41.chapters,
    lines: lines41 as Line[],
  },
  "4.2": {
    prefix: "l42",
    chapters: lesson42.chapters,
    lines: lines42 as Line[],
  },
  "4.3": {
    prefix: "l43",
    chapters: lesson43.chapters,
    lines: lines43 as Line[],
  },
  "2.3": {
    prefix: "l23",
    chapters: lesson23.chapters,
    lines: lines23 as Line[],
  },
  "2.2": {
    prefix: "l22",
    chapters: lesson22.chapters,
    lines: lines22 as Line[],
  },
  "2.1": {
    prefix: "l21",
    chapters: lesson21.chapters,
    lines: lines21 as Line[],
  },
};
