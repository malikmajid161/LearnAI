import type { OnlineTable } from "./online";
import iris from "./project-data/iris.json";
import seeds from "./project-data/seeds.json";
import yacht from "./project-data/yacht.json";

const projects = new Map<string, OnlineTable>([
  ["iris", { ...iris, task: "classification" }],
  ["seeds", { ...seeds, task: "classification" }],
  ["yacht", { ...yacht, task: "regression" }],
]);

export function projectDataset(id: string): OnlineTable {
  const project = projects.get(id);
  if (!project) throw new Error("dataset-not-found");
  return project;
}
