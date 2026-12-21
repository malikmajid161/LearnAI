import { expect, test } from "vitest";
import {
  questionLanguage,
  retrieveGuidance,
  type GuidanceEntry,
} from "../src/guidance";
const entry: GuidanceEntry = {
  id: "1.labels",
  chapter: 1,
  terms: ["label", "naam", "نام"],
  question: { en: "Labels?", ur: "Naam?" },
  hint: { en: "Check one example.", ur: "Aik misaal dekho." },
  explanation: {
    en: "A wrong label teaches a wrong association.",
    ur: "Ghalat naam se ghalat talluq seekha ja sakta hai.",
  },
};
test("local bilingual retrieval is scoped, honest for unknown input and disabled during assessment", () => {
  const request = {
    query: "What is a label?",
    chapter: 1,
    lang: "en" as const,
    assessment: false,
  };
  expect(retrieveGuidance([entry], request)).toMatchObject({
    status: "found",
    source: entry.id,
    hint: entry.hint.en,
  });
  expect(
    retrieveGuidance([entry], {
      ...request,
      lang: "ur",
      query: "naam kya hai",
    }),
  ).toMatchObject({ status: "found", explanation: entry.explanation.ur });
  expect(retrieveGuidance([entry], { ...request, query: "نام" })).toMatchObject(
    { status: "found" },
  );
  for (const query of ["", "football", "<script>alert(1)</script>"])
    expect(retrieveGuidance([entry], { ...request, query })).toEqual({
      status: "unknown",
    });
  expect(retrieveGuidance([entry], { ...request, chapter: 2 })).toEqual({
    status: "unknown",
  });
  expect(retrieveGuidance([entry], { ...request, assessment: true })).toEqual({
    status: "blocked",
  });
});

test("detects reply language independently for English and Roman Urdu questions", () => {
  for (const value of [
    "AI kya hai?",
    "Robo kaise seekhta hai?",
    "labels samjhao",
    "ghalat naam kyun?",
  ])
    expect(questionLanguage(value)).toBe("ur");
  for (const value of ["What is AI?", "Explain labels", "How does Robo learn?"])
    expect(questionLanguage(value)).toBe("en");
});
test("all-lesson search finds verified content outside the active chapter and keeps assessment lock", () => {
  const request = {
    query: "label",
    lang: "en" as const,
    chapter: 2,
    assessment: false,
    allChapters: true,
  };
  expect(retrieveGuidance([entry], request)).toMatchObject({
    status: "found",
    source: entry.id,
  });
  expect(retrieveGuidance([entry], { ...request, assessment: true })).toEqual({
    status: "blocked",
  });
});

test("duplicate aliases cannot win a tie and reordered words do not fake a phrase", () => {
  const rival = { ...entry, id: "1.rival", terms: ["LABEL", "label"] };
  const request = {
    query: "label help",
    lang: "en" as const,
    chapter: 1,
    assessment: false,
  };
  expect(retrieveGuidance([entry, rival], request)).toEqual({
    status: "unknown",
  });
  expect(
    retrieveGuidance([{ ...entry, terms: ["wrong label"] }], {
      ...request,
      query: "label is wrong",
    }),
  ).toEqual({ status: "unknown" });
});
