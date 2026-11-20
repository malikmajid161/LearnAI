import { expose } from "comlink";
import { ModelService, type Emit } from "./service";
let callback: Emit = () => {};
const service = new ModelService((event, payload) => callback(event, payload));
expose({
  connect(emit: Emit) {
    callback = emit;
  },
  reset: service.reset.bind(service),
  trainStep: service.trainStep.bind(service),
  predict: service.predict.bind(service),
  setWeights: service.setWeights.bind(service),
  setDataset: service.setDataset.bind(service),
  state: service.state.bind(service),
  endEpoch: service.endEpoch.bind(service),
  done: service.done.bind(service),
});
