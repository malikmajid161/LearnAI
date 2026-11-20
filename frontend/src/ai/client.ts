import { wrap, proxy, releaseProxy, type Remote } from "comlink";
import type { ModelPort } from "../engine/types";
import type { EventBus } from "../engine/bus";
import type { Emit } from "./service";
type API = ModelPort & { connect(emit: Emit): void };
export async function createModelClient(bus: EventBus) {
  const worker = new Worker(
    new URL("./perceptron.worker.ts", import.meta.url),
    { type: "module" },
  );
  const api: Remote<API> = wrap<API>(worker);
  try {
    await api.connect(
      proxy(((event, payload) => bus.emit(event, payload)) as Emit),
    );
    return {
      model: api as ModelPort,
      dispose() {
        api[releaseProxy]();
        worker.terminate();
      },
    };
  } catch (error) {
    worker.terminate();
    throw error;
  }
}
