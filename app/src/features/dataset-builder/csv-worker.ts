import { CSV_BYTES, parseCSV } from "./collection";
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<File>) => void) | null;
  postMessage: (value: unknown) => void;
};
scope.onmessage = async (event) => {
  try {
    if (event.data.size > CSV_BYTES) throw Error("csv-size");
    scope.postMessage({ type: "parsed", ...parseCSV(await event.data.text()) });
  } catch (error) {
    scope.postMessage({
      type: "error",
      reason: error instanceof Error ? error.message : "csv-file",
    });
  }
};
