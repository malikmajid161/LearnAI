// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://learnai.example/"}
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TeacherPicker } from "../../../app/src/features/access/TeacherPicker";
import { AccessEntry } from "../../../app/src/features/access/AccessEntry";
const state = vi.hoisted(() => ({ connect: vi.fn(async () => {}), list: vi.fn() }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }), InterfaceLanguageSwitch: () => null }));
vi.mock("../../../app/src/features/access/public-web", async original => ({ ...await original<object>(), PUBLIC_WEB: true }));
vi.mock("../../../app/src/features/access/school-server", async original => ({ ...await original<object>(), connectServer: state.connect, listPublicTeachers: state.list, readServer: () => "" }));
let node: HTMLDivElement, root: ReturnType<typeof createRoot>;
beforeEach(() => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  delete window.learnaiDesktop; localStorage.clear(); sessionStorage.clear();
  state.connect.mockClear(); state.list.mockReset();
  state.list.mockResolvedValue([{ id: "teacher-one", name: "Teacher One", school: "Demo school" }]);
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })));
  node = document.createElement("div"); document.body.append(node); root = createRoot(node);
});
afterEach(() => { act(() => root.unmount()); node.remove(); vi.unstubAllGlobals(); });
async function address(value: string) {
  await act(async () => {
    const input = node.querySelector("input")!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
it("finds a browser school by its HTTPS address and requires teacher selection", async () => {
  const connected = vi.fn();
  await act(async () => root.render(<TeacherPicker onConnected={connected}/>));
  expect(node.querySelector("details")!.open).toBe(true);
  expect(state.list).not.toHaveBeenCalled();
  await address("https://school.example");
  const search = Array.from(node.querySelectorAll("button")).find(button => button.textContent?.includes("Find teacher at this address"))!;
  await act(async () => search.click());
  expect(state.list).toHaveBeenCalledWith("https://school.example");
  expect(connected).not.toHaveBeenCalled();
  const choose = Array.from(node.querySelectorAll("button")).find(button => button.textContent?.includes("Teacher One"))!;
  await act(async () => choose.click());
  expect(state.connect).toHaveBeenCalledWith("https://school.example");
  expect(connected).toHaveBeenCalledOnce();
});
it("offers the local school page instead of attempting blocked HTTP requests from HTTPS", async () => {
  await act(async () => root.render(<TeacherPicker onConnected={vi.fn()}/>));
  await address("192.168.1.20:8100");
  const link = node.querySelector<HTMLAnchorElement>("a.access-primary")!;
  expect(link.textContent).toContain("Open school sign-in");
  expect(link.href).toBe("http://192.168.1.20:8100/");
  expect(state.list).not.toHaveBeenCalled(); expect(state.connect).not.toHaveBeenCalled();
});
it("shows school selection before checking a public student against an unrelated offline class", async () => {
  await act(async () => root.render(<AccessEntry onEnter={vi.fn()}/>));
  expect(node.textContent).toContain("Sign in to your class");
  expect(node.textContent).toContain("Find my school / teacher");
  expect(node.textContent).toContain("Find your school");
  expect(node.querySelector('input[placeholder="e.g. student01"]')).toBeNull();
  expect(node.textContent).not.toContain("class code does not match");
});
