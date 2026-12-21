// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { TeacherPicker } from "../../../app/src/features/access/TeacherPicker";
const state = vi.hoisted(() => ({
  language: "en",
  connect: vi.fn(async () => {}),
}));
vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: state.language }),
}));
vi.mock("../../../app/src/features/access/school-server", () => ({
  connectServer: state.connect,
  listPublicTeachers: async (server: string) => [
    {
      id: server.includes(".20") ? "ali" : "sara",
      name: server.includes(".20") ? "Teacher Ali" : "Teacher Sara",
      school: "Demo School",
    },
  ],
}));
it.each(["en", "ur"])(
  "shows both teachers and connects only after selection in %s",
  async (language) => {
    state.language = language;
    state.connect.mockClear();
    Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
    window.learnaiDesktop = {
      findSchoolServer: async () => null,
      findSchoolServers: async () => [
        "http://192.168.1.20:8100",
        "http://192.168.1.30:8100",
      ],
    };
    const node = document.createElement("div");
    const root = createRoot(node);
    const connected = vi.fn();
    try {
      await act(async () =>
        root.render(<TeacherPicker onConnected={connected} />),
      );
      expect(node.textContent).toContain("Teacher Ali");
      expect(node.textContent).toContain("Teacher Sara");
      expect(connected).not.toHaveBeenCalled();
      const sara = Array.from(node.querySelectorAll("button")).find((button) =>
        button.textContent?.includes("Teacher Sara"),
      )!;
      await act(async () => sara.click());
      expect(state.connect).toHaveBeenCalledWith("http://192.168.1.30:8100");
      expect(connected).toHaveBeenCalledOnce();
      expect(
        JSON.parse(sessionStorage.getItem("learnai.selected-teacher")!).id,
      ).toBe("sara");
    } finally {
      await act(async () => root.unmount());
      delete window.learnaiDesktop;
      sessionStorage.clear();
    }
  },
);
