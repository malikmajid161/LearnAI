import { expect, test } from "vitest";
import { retrieveGuidance, type GuidanceEntry } from "../src/guidance";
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
