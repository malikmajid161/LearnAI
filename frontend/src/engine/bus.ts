import mitt from "mitt";
import type { Events } from "./types";
export const createBus = () => mitt<Events>();
export type EventBus = ReturnType<typeof createBus>;
