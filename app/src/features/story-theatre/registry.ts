// Lessons that play as automatic stories. Add one entry per lesson as it is built. Owner: Majid.
import type { Line, Text, Theatre } from "./engine";
import { lesson11 } from "./scripts-1-1";
import lines11 from "../../../../chapters/ch01_what_is_ai/lesson01_01_what_is_ai/theatre/lines.json";

export type Chapter = {
  id: string;
  title: Text;
  run: (t: Theatre) => Promise<void>;
};
export type TheatreLesson = { chapters: Chapter[]; lines: Line[] };

export const theatreLessons: Record<string, TheatreLesson> = {
  "1.1": { chapters: lesson11.chapters, lines: lines11 as Line[] },
};
