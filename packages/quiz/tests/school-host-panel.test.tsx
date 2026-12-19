/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { SchoolHostPanel } from "../../../app/src/features/access/SchoolHostPanel";
vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: "en" }),
}));
const signIn = vi.hoisted(() =>
  vi.fn(async () => ({ session: { id: "teacher", role: "teacher" } })),
);
vi.mock("../../../app/src/features/access/school-server", () => ({
  staffSignIn: signIn,
  saveServer: vi.fn(),
}));
it("checks actual host readiness and opens the teacher workspace only after a successful server start", async () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  const setup = vi.fn(async () => ({
    configured: true,
    teacherCode: "sir_test",
  }));
  const start = vi.fn(async () => ({
    available: true,
    configured: true,
    running: true,
    urls: ["http://192.168.1.20:8100"],
  }));
  window.learnaiDesktop = {
    findSchoolServer: async () => null,
    schoolHost: {
      status: async () => ({
        available: true,
        configured: false,
        running: false,
        urls: [],
      }),
      setup,
      start,
      stop: async () => ({ running: false }),
    },
  };
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const ready = vi.fn();
  await act(async () =>
    root.render(<SchoolHostPanel onBack={() => {}} onReady={ready} />),
  );
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )!.set!;
  await act(async () => {
    const inputs = host.querySelectorAll("input");
    for (const [i, value] of [
      "Test School",
      "Test Teacher",
      "sir_test",
      "chosen-123",
      "chosen-123",
    ].entries()) {
      setter.call(inputs[i], value);
      inputs[i].dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await act(async () => {
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  expect(setup).toHaveBeenCalledWith({
    school: "Test School",
    teacher: "Test Teacher",
    teacherId: "sir_test",
    password: "chosen-123",
    completeTeacherAccount: false,
  });
  expect(start).toHaveBeenCalledOnce();
  expect(host.textContent).toContain("Server running");
  expect(host.textContent).toContain("http://192.168.1.20:8100");
  expect(signIn).toHaveBeenCalledWith("sir_test", "chosen-123");
  expect(ready).toHaveBeenCalledOnce();
  expect(start.mock.invocationCallOrder[0]).toBeLessThan(
    signIn.mock.invocationCallOrder[0],
  );
  act(() => root.unmount());
  host.remove();
  delete window.learnaiDesktop;
});
