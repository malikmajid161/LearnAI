import type { Look } from "./characters";
import type { Text } from "./engine";

export const looks: Record<string, Look> = {
  sana: {
    skin: "#e2a97f",
    skinShade: "#c48a60",
    hair: "pony",
    hairColor: "#2a1f1c",
    top: "#3f8fd2",
    topShade: "#2d6ea8",
    bottom: "#f1ece0",
    shoe: "#3b3b4a",
    scarf: "#ffffff",
    long: true,
  },
  robo: {
    robot: true,
    top: "#17b0a9",
    topShade: "#0e8a86",
    bottom: "#a7bbc4",
    shoe: "#6c828c",
  },
  ali: {
    skin: "#cf966f",
    skinShade: "#b27a55",
    hair: "short",
    hairColor: "#1f1a18",
    top: "#e58f3d",
    topShade: "#c26f22",
    bottom: "#2c4a6b",
    shoe: "#fafafa",
  },
  rabia: {
    skin: "#e0aa82",
    skinShade: "#c48a60",
    hair: "bun",
    hairColor: "#3a2a24",
    glasses: true,
    top: "#9a3f63",
    topShade: "#7a2c4b",
    bottom: "#9a3f63",
    shoe: "#3b3b4a",
    scarf: "#f2d7a0",
    long: true,
  },
};
export const names: Record<string, Text> = {
  sana: { en: "Sana", ur: "ثنا" },
  robo: { en: "Robo", ur: "روبو" },
  ali: { en: "Ali", ur: "علی" },
  rabia: { en: "Ma'am Rabia", ur: "میم رابعہ" },
};
export const CARD_Y = 346;
