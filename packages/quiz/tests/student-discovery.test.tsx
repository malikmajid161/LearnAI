/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { ConnectSchool } from "../../../app/src/features/access/SchoolSignIn";
const state = vi.hoisted(() => ({ language: "en", connect: vi.fn(async () => {}) }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: state.language }) }));
vi.mock("../../../app/src/features/access/school-server", async importOriginal => ({ ...await importOriginal<object>(), connectServer: state.connect }));
afterEach(() => { vi.useRealTimers(); state.connect.mockClear(); delete window.learnaiDesktop; });

it.each(["en", "ur"])("automatically connects after a later search in %s, without address entry", async language => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  vi.useFakeTimers(); state.language = language;
  const finder = vi.fn().mockResolvedValueOnce(null).mockResolvedValue("http://192.168.1.20:8100");
  window.learnaiDesktop = { findSchoolServer: finder };
  const node = document.createElement("div"); const root = createRoot(node); const connected = vi.fn();
  try {
    await act(async () => root.render(<ConnectSchool autoConnect onConnected={connected}/>));
    expect(node.querySelector("input")).toBeNull();
    expect(node.textContent).toContain(language === "en" ? "same Wi-Fi" : "وائی فائی");
    expect(connected).not.toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    expect(state.connect).toHaveBeenCalledWith("http://192.168.1.20:8100");
    expect(connected).toHaveBeenCalledOnce();
  } finally { act(() => root.unmount()); }
});

it("does not connect after switching away from the Student screen", async () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  let finish!: (address: string) => void;
  window.learnaiDesktop = { findSchoolServer: () => new Promise(resolve => { finish = resolve; }) };
  const root = createRoot(document.createElement("div")); const connected = vi.fn();
  await act(async () => root.render(<ConnectSchool autoConnect onConnected={connected}/>));
  act(() => root.unmount());
  await act(async () => finish("http://192.168.1.20:8100"));
  expect(state.connect).not.toHaveBeenCalled(); expect(connected).not.toHaveBeenCalled();
});
