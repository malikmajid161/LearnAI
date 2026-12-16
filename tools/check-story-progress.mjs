import assert from "node:assert/strict";
import { createServer } from "vite";

class Storage {
  values = new Map();
  failWrites = false;
  get length() { return this.values.size; }
  key(i) { return [...this.values.keys()][i] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { if (this.failWrites) throw Error("Test: storage unavailable"); this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}
globalThis.localStorage = new Storage();
globalThis.sessionStorage = new Storage();
globalThis.window = new EventTarget();
const server = await createServer({ root: new URL("../app", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), configFile: false, server: { middlewareMode: true } });
try {
  const learning = await server.ssrLoadModule("/../chapters/ch01_what_is_ai/ui/learning-progress.ts");
  const progress = await server.ssrLoadModule("/src/features/access/course-progress.ts");
  const data = await server.ssrLoadModule("/../chapters/ch02_data_the_fuel_of_ai/ui/progress/store.ts");
  const session = id => ({ id, name: id, role: "student", classId: "local-class-1" });
  const signIn = id => sessionStorage.setItem("learnai.preview.access.v1", JSON.stringify(session(id)));
  signIn("story-a");
  assert.equal(learning.markChapterOneLessonComplete("1.3"), true);
  assert.equal(progress.recordCourseProgress("activity.1.3", 1), true);
  assert.equal(progress.recordCourseProgress("practice.1.3", .75), true);
  assert.equal(data.markSection("2.2", 0), true);
  assert.equal(progress.courseProgress().completed.has("1.3"), true);
  assert.equal(progress.courseProgress().completedActivities.has("1.3"), true);
  assert.equal(progress.courseProgress(session("story-b")).completed.has("1.3"), false);
  assert.equal(progress.courseProgress(session("story-b")).completedActivities.has("1.3"), false);
  assert.equal(data.readProgress(session("story-b")).sections["2.2"], undefined);
  signIn("story-b");
  assert.equal(learning.pendingChapterOneLessons().includes("1.3"), true);
  localStorage.failWrites = true;
  assert.equal(learning.markChapterOneLessonComplete("1.3"), false);
  assert.equal(learning.pendingChapterOneLessons().includes("1.3"), true);
  assert.equal(progress.recordCourseProgress("activity.1.3", 1), false);
  assert.equal(data.markSection("2.2", 0), false);
  localStorage.failWrites = false;
  signIn("story-a");
  assert.equal(progress.courseProgress().completed.has("1.3"), true);
  assert.deepEqual(data.readProgress().sections["2.2"], [0]);
  console.log("PASS: separate student learning/activity/quiz records, teacher-readable summaries, Chapter 2 section persistence, and explicit storage failure.");
} finally { await server.close(); }
