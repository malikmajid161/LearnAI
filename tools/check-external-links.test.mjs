import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { isAllowedHelpLink } = createRequire(import.meta.url)("../app/electron/external-links.cjs");
test("official HTTPS help stays available without allowing arbitrary external navigation", () => {
  assert.equal(isAllowedHelpLink("https://support.google.com/gemini/answer/13275745"), true);
  for (const url of ["https://console.groq.com/keys", "https://console.groq.com/playground", "https://chatgpt.com", "https://gemini.google.com", "https://claude.ai"]) assert.equal(isAllowedHelpLink(url), true);
  assert.equal(isAllowedHelpLink("https://console.groq.com/evil"), false);
  assert.equal(isAllowedHelpLink("https://archive.ics.uci.edu/dataset/53/iris"), true);
  for (const url of ["https://support.google.com.evil.test/", "https://support.google.com@evil.test/", "https://evil.test/", "http://support.google.com/", "file:///C:/Windows/system32/cmd.exe", "javascript:alert(1)", "https://support.google.com:8000/", "https://user:secret@support.google.com/", "not a url"]) {
    assert.equal(isAllowedHelpLink(url), false, url);
  }
});
