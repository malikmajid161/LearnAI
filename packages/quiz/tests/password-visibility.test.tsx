/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PasswordVisibilityButton } from "../../../app/src/features/access/PasswordVisibilityButton";
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
it("uses a non-submitting accessible eye button and toggles visibility both ways", () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  function Field() { const [visible,setVisible]=useState(false); return <form><input type={visible ? "text" : "password"}/><PasswordVisibilityButton visible={visible} onChange={setVisible}/></form>; }
  const host=document.createElement("div"); document.body.append(host); const root=createRoot(host);
  act(()=>root.render(<Field/>));
  const button=host.querySelector("button")!;
  expect(button.type).toBe("button"); expect(button.getAttribute("aria-label")).toBe("Show password");
  act(()=>button.click()); expect(host.querySelector("input")!.type).toBe("text"); expect(button.getAttribute("aria-label")).toBe("Hide password");
  act(()=>button.click()); expect(host.querySelector("input")!.type).toBe("password");
  act(()=>root.unmount()); host.remove();
});
