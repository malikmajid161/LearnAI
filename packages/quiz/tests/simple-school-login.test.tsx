// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AccessEntry } from "../../../app/src/features/access/AccessEntry";
import { saveServer } from "../../../app/src/features/access/school-server";

vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: "en" }),
  InterfaceLanguageSwitch: () => null,
}));

let node: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
beforeEach(() => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  node = document.createElement("div");
  root = createRoot(node);
});
afterEach(() => {
  act(() => root.unmount());
  delete window.learnaiDesktop;
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

function button(label: string) {
  return Array.from(node.querySelectorAll("button")).find(b => b.textContent === label)!;
}

it("starts the configured host before teacher sign-in", async () => {
  const state = { available: true, configured: true, running: false, urls: [] };
  const start = vi.fn(async () => ({ ...state, running: true }));
  window.learnaiDesktop = {
    findSchoolServer: async () => null,
    schoolHost: { status: async () => state, start, stop: vi.fn(), setup: vi.fn() },
  };
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })));
  const enter = vi.fn();
  await act(async () => root.render(<AccessEntry onEnter={enter} />));
  await act(async () => button("Teacher").click());
  expect(start).toHaveBeenCalledOnce();
  expect(enter).not.toHaveBeenCalled();
  expect(node.querySelector("form label")?.textContent).toBe("Teacher ID");
  expect(node.querySelectorAll("form input")).toHaveLength(2);
});

it("asks for a class code only after choosing to join, before collecting personal details", async () => {
  saveServer("https://school.example");
  const request = vi.fn(async () => Response.json({
    name: "Robotics", teacher: "Ms Example", teacherId: "teacher-1", grade: "9",
  }));
  vi.stubGlobal("fetch", request);
  await act(async () => root.render(<AccessEntry onEnter={vi.fn()} />));
  expect(node.querySelectorAll("form input")).toHaveLength(2);
  await act(async () => button("New student? Join a class").click());
  expect(node.querySelectorAll("form input")).toHaveLength(1);
  const input = node.querySelector("form input")!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "abcd1234");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => {
    node.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  expect(request).toHaveBeenCalledWith("https://school.example/classes/preview",
    expect.objectContaining({ body: JSON.stringify({ classCode: "ABCD-1234" }) }));
  expect(node.textContent).toContain("Robotics");
  expect(node.textContent).toContain("Ms Example");
  expect(node.querySelectorAll("form input")).toHaveLength(3);
});
