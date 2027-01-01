// Final project record: milestones, documentation, submission check and rubric (FR-FPW-001/004/005/006/007/008). Owner: Majid; review by Khuzaima.
export const MILESTONES = ["planning", "creation", "verification", "improvement", "submission"] as const;
export type Milestone = (typeof MILESTONES)[number];

/** What the student documents for each piece of work (FR-FPW-005). */
export const NOTE_FIELDS = ["tools", "prompts", "sources", "checks", "improvements", "limitations"] as const;
export type NoteField = (typeof NOTE_FIELDS)[number];

export const SUPPORTED_FILES = [".pdf", ".pptx", ".png", ".jpg", ".jpeg", ".mp4", ".zip"] as const;

export type Project = {
  option: string;
  problem: string;
  users: string;
  output: string;
  notes: Record<NoteField, string>;
  files: { name: string; size: number }[];
  repoUrl: string;
  explanation: string;
  done: Milestone[];
  submission?: { at: number; code: string };
};

export const emptyProject = (): Project => ({
  option: "",
  problem: "",
  users: "",
  output: "",
  notes: { tools: "", prompts: "", sources: "", checks: "", improvements: "", limitations: "" },
  files: [],
  repoUrl: "",
  explanation: "",
  done: [],
});

/** A repository link must point at github.com/owner/repo over https; nothing else is accepted. */
export function validRepoUrl(value: string) {
  return /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(value.trim());
}

export function supportedFile(name: string) {
  return SUPPORTED_FILES.some((extension) => name.toLowerCase().endsWith(extension));
}

export type Missing = "problem" | "users" | "output" | "tools" | "checks" | "limitations" | "explanation" | "repoUrl";

/** What is still needed before the project can be submitted. */
export function missingForSubmission(project: Project): Missing[] {
  const missing: Missing[] = [];
  for (const key of ["problem", "users", "output"] as const) if (!project[key].trim()) missing.push(key);
  for (const key of ["tools", "checks", "limitations"] as const) if (!project.notes[key].trim()) missing.push(key);
  if (!project.explanation.trim()) missing.push("explanation");
  if (!validRepoUrl(project.repoUrl)) missing.push("repoUrl");
  return missing;
}

/** Records the submission once; a second call changes nothing (FR-FPW-007). */
export function submitProject(project: Project, now: number): Project {
  if (project.submission || missingForSubmission(project).length) return project;
  const code = "FP-" + now.toString(36).toUpperCase().slice(-6);
  return { ...project, done: [...new Set([...project.done, "submission" as const])], submission: { at: now, code } };
}

/** FR-FPW-008: the stated rubric. Accuracy counts only when a trained model is part of the project. */
export const RUBRIC = ["understanding", "usefulness", "verification", "originality", "presentation"] as const;
export const rubricFor = (usesModel: boolean) => (usesModel ? [...RUBRIC, "accuracy" as const] : [...RUBRIC]);
