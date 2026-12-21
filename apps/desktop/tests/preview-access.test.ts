// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest";
import {
  clearAccessSession,
  joinClass,
  readAccessSession,
  readClass,
  readStudents,
  saveAccessSession,
  saveClass,
} from "../src/features/access/preview-access";
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
test("class code and student ID are validated before recording a local learner", () => {
  expect(() => joinClass("a", "", "LEARN01")).toThrow("student-id");
  expect(() => joinClass("student01", "", "WRONG")).toThrow("class-code");
  expect(readStudents()).toEqual([]);
  const session = joinClass("student01", "Student", "learn01");
  expect(session.role).toBe("student");
  joinClass("STUDENT01", "Another name", "LEARN01");
  expect(readStudents()).toHaveLength(1);
  expect(readStudents()[0].name).toBe("Student");
  saveAccessSession(session);
  expect(readAccessSession()).toEqual(session);
  clearAccessSession();
  expect(readAccessSession()).toBeNull();
});
test("changing the class code changes new entry while retaining existing class membership", () => {
  const session = joinClass("student01", "Student", "LEARN01");
  saveAccessSession(session);
  saveClass({ ...readClass(), code: "CLASS9" });
  expect(() => joinClass("student02", "", "LEARN01")).toThrow("class-code");
  expect(joinClass("student02", "", "CLASS9").classId).toBe(session.classId);
  expect(readAccessSession()).toEqual(session);
  expect(readStudents()).toHaveLength(2);
});
