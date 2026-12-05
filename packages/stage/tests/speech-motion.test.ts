import { describe, expect, it } from "vitest";
import { mouthShape } from "../src/speech-motion";

describe("audio-cued mouth geometry", () => {
  it("closes in silence and distinguishes rounded from wide sounds", () => {
    expect(mouthShape().height).toBeLessThan(mouthShape("open").height);
    expect(mouthShape("closed").height).toBeLessThan(mouthShape().height);
    expect(mouthShape("round").width).toBeLessThan(mouthShape("wide").width);
    expect(mouthShape("round").height).toBeGreaterThan(
      mouthShape("wide").height,
    );
  });
});
