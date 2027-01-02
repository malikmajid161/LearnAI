// FR-FPW evidence for the project record: submission checks, repository link rule, one-time submission and rubric. Owner: Majid.
import { expect, test } from "vitest";
import { emptyProject, MILESTONES, missingForSubmission, rubricFor, submitProject, supportedFile, validRepoUrl } from "../../../app/src/features/final-project/model";

const ready = () => ({
  ...emptyProject(),
  problem: "Sort leaf photos", users: "Class 9", output: "A small classifier",
  notes: { ...emptyProject().notes, tools: "Training Lab", checks: "Tested fresh photos", limitations: "Few photos" },
  explanation: "We trained and tested it.", repoUrl: "https://github.com/student/leaf-classifier",
});

test("five milestones in the stated order", () => {
  expect(MILESTONES).toEqual(["planning", "creation", "verification", "improvement", "submission"]);
});

test("only a github.com owner/repo link over https is accepted", () => {
  expect(validRepoUrl("https://github.com/student/leaf-classifier")).toBe(true);
  expect(validRepoUrl("https://github.com/student/leaf-classifier/")).toBe(true);
  for (const bad of ["http://github.com/a/b", "https://evil.com/a/b", "https://github.com/a", "https://github.com.evil.com/a/b", "javascript:alert(1)", ""])
    expect(validRepoUrl(bad)).toBe(false);
});

test("an empty project lists everything missing; a complete one lists nothing", () => {
  expect(missingForSubmission(emptyProject())).toEqual(["problem", "users", "output", "tools", "checks", "limitations", "explanation", "repoUrl"]);
  expect(missingForSubmission(ready())).toEqual([]);
});

test("submission is recorded once with a time and a confirmation code, and an incomplete project is not submitted", () => {
  expect(submitProject(emptyProject(), 5).submission).toBeUndefined();
  const first = submitProject(ready(), 1_700_000_000_000);
  expect(first.submission?.at).toBe(1_700_000_000_000);
  expect(first.submission?.code).toMatch(/^FP-[0-9A-Z]{1,6}$/);
  expect(first.done).toContain("submission");
  expect(submitProject({ ...first, explanation: "changed" }, 1_800_000_000_000).submission).toEqual(first.submission);
});

test("only listed deliverable types are supported and accuracy joins the rubric only for model projects", () => {
  expect(supportedFile("Report.PDF")).toBe(true);
  expect(supportedFile("virus.exe")).toBe(false);
  expect(rubricFor(false)).toEqual(["understanding", "usefulness", "verification", "originality", "presentation"]);
  expect(rubricFor(true)).toContain("accuracy");
});
