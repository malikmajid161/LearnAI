/// <reference types="vite/client" />
// @vitest-environment jsdom
// FR-ACC-007 evidence: the teacher screen gives, lists and takes back access, and refuses a malformed lesson number. Owner: Majid.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  grants: vi.fn(async () => [{ id: 7, at: 1700000000, studentId: null, scope: "chapter", target: "5" }]),
  grant: vi.fn(async () => ({})),
  removeGrant: vi.fn(async () => ({})),
}));
vi.mock("../../../app/src/features/access/school-server", () => ({ teacherApi: api }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
import { GrantAccess } from "../../../app/src/features/access/GrantAccess";

const session = { role: "teacher", id: "t", classId: "c", remote: { token: "x", server: "http://s" } } as never;
const flush = () => act(async () => { await Promise.resolve(); });

it("lists a grant, refuses a bad lesson number, gives access after confirmation and takes one back", async () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await act(async () => root.render(<GrantAccess session={session} classId="c1" students={[{ id: "s1", name: "Ali" }]} />));
  await flush();
  expect(host.textContent).toContain("Chapter 5");
  expect(host.textContent).toContain("Whole class");

  const selects = () => host.querySelectorAll("select");
  const give = () => [...host.querySelectorAll("button")].find((b) => b.textContent === "Give access")!;
  await act(async () => { const s = selects()[0]; s.value = "lesson"; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await act(async () => {
    const i = host.querySelector("input")!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(i, "3");
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(give().disabled).toBe(true);
  expect(host.querySelector("[role=alert]")).not.toBeNull();

  await act(async () => {
    const i = host.querySelector("input")!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(i, "3.2");
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(give().disabled).toBe(false);
  await act(async () => { give().click(); });
  expect(api.grant).toHaveBeenCalledWith(session, "c1", { scope: "lesson", target: "3.2" });

  await act(async () => { [...host.querySelectorAll("button")].find((b) => b.textContent === "Take back")!.click(); });
  expect(api.removeGrant).toHaveBeenCalledWith(session, "c1", 7);
  act(() => root.unmount()); host.remove();
});
