export function soundFeatures(samples: Float32Array, rate: number): number[] {
  if (!samples.length || !Number.isFinite(rate) || rate <= 0)
    throw Error("audio-unreadable");
  const vector: number[] = [];
  for (let frame = 0; frame < 16; frame++) {
    const start = Math.floor((frame * samples.length) / 16),
      end = Math.floor(((frame + 1) * samples.length) / 16);
    let power = 0,
      changes = 0;
    for (let i = start; i < end; i++) {
      power += samples[i] ** 2;
      if (i > start && samples[i] >= 0 !== samples[i - 1] >= 0) changes++;
    }
    vector.push(
      Math.sqrt(power / Math.max(1, end - start)),
      changes / Math.max(1, end - start),
    );
  }
  const spectrum = Array<number>(32).fill(0),
    windowSize = Math.min(512, samples.length);
  for (let frame = 0; frame < 8; frame++) {
    const start = Math.floor((frame * (samples.length - windowSize)) / 7);
    for (let band = 0; band < spectrum.length; band++) {
      const frequency = 80 * (Math.min(3600, rate * 0.45) / 80) ** (band / 31);
      const coefficient = 2 * Math.cos((2 * Math.PI * frequency) / rate);
      let previous = 0,
        before = 0;
      for (let i = 0; i < windowSize; i++) {
        const next =
          samples[start + i] *
            (0.5 -
              0.5 * Math.cos((2 * Math.PI * i) / Math.max(1, windowSize - 1))) +
          coefficient * previous -
          before;
        before = previous;
        previous = next;
      }
      spectrum[band] += Math.log1p(
        Math.max(
          0,
          previous * previous +
            before * before -
            coefficient * previous * before,
        ),
      );
    }
  }
  const maximum = Math.max(...spectrum, 1e-9);
  return [...vector, ...spectrum.map((value) => value / maximum)];
}
function wav(samples: Float32Array, rate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2),
    view = new DataView(buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((character, i) =>
      view.setUint8(offset + i, character.charCodeAt(0)),
    );
  text(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((value, index) =>
    view.setInt16(
      44 + index * 2,
      Math.max(-1, Math.min(1, value)) * 32767,
      true,
    ),
  );
  return buffer;
}
export async function readSound(
  file: File,
): Promise<{ data: string; features: number[]; seconds: number }> {
  if (file.size > 8_000_000) throw Error("audio-size");
  // Reject long compressed recordings before allocating a full decoded audio buffer.
  await new Promise<void>((resolve, reject) => {
    const element = new Audio(),
      url = URL.createObjectURL(file);
    const finish = (error?: Error) => {
      window.clearTimeout(timer);
      element.onloadedmetadata = null;
      element.onerror = null;
      element.removeAttribute("src");
      element.load();
      URL.revokeObjectURL(url);
      if (error) reject(error);
      else resolve();
    };
    const timer = window.setTimeout(
      () => finish(Error("audio-unreadable")),
      10000,
    );
    element.preload = "metadata";
    element.onloadedmetadata = () =>
      finish(
        !Number.isFinite(element.duration) ||
          element.duration > 10 ||
          element.duration < 0.1
          ? Error("audio-duration")
          : undefined,
      );
    element.onerror = () => finish(Error("audio-unreadable"));
    element.src = url;
  });
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer());
    if (decoded.duration > 10 || decoded.duration < 0.1)
      throw Error("audio-duration");
    const rate = 8000,
      samples = new Float32Array(Math.floor(decoded.duration * rate));
    const channels = Array.from(
      { length: decoded.numberOfChannels },
      (_, index) => decoded.getChannelData(index),
    );
    for (let i = 0; i < samples.length; i++) {
      const source = (i * decoded.sampleRate) / rate,
        left = Math.floor(source),
        fraction = source - left;
      for (const channel of channels)
        samples[i] +=
          ((channel[left] ?? 0) * (1 - fraction) +
            (channel[left + 1] ?? 0) * fraction) /
          channels.length;
      if (!Number.isFinite(samples[i])) throw Error("audio-unreadable");
    }
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(
        new Blob([wav(samples, rate)], { type: "audio/wav" }),
      );
    });
    return {
      data,
      features: soundFeatures(samples, rate),
      seconds: decoded.duration,
    };
  } finally {
    await context.close();
  }
}
