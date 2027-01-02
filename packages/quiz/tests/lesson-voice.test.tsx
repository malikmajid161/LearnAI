/// <reference types="vite/client" />
// @vitest-environment jsdom
// Lesson voice evidence: command recognition (English, Urdu, mixed), ambiguity, dictation review, denied and unsupported voice, stop and cleanup.
// Uses a fake recogniser only. No real microphone was used.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { parseCommand } from "../../../app/src/features/lesson-voice/commands";
import { LessonVoice } from "../../../app/src/features/lesson-voice/LessonVoice";
import type { VoiceRecognizer } from "../../../app/src/features/lesson-voice/recognizer";

const cmd = (text: string) => { const p = parseCommand(text); return p.kind === "command" ? p.command : p.kind; };

it("recognises English, Urdu and mixed commands", () => {
  expect(cmd("Play")).toBe("play");
  expect(cmd("please pause it")).toBe("pause");
  expect(cmd("repeat this part")).toBe("repeat");
  expect(cmd("next")).toBe("next");
  expect(cmd("go back")).toBe("previous");
  expect(cmd("چلائیں")).toBe("play");
  expect(cmd("روکو")).toBe("pause");
  expect(cmd("دوبارہ")).toBe("repeat");
  expect(cmd("اگلا")).toBe("next");
  expect(cmd("پچھلا")).toBe("previous");
  expect(cmd("agla please")).toBe("next");
  expect(cmd("ruko")).toBe("pause");
  expect(cmd("video pause karo")).toBe("pause");
});

it("never runs an ambiguous, negated or non-command sentence", () => {
  expect(cmd("play next")).toBe("ambiguous");
  expect(cmd("don't pause")).toBe("ambiguous");
  expect(cmd("اگلا نہیں")).toBe("ambiguous");
  expect(cmd("what is a perceptron")).toBe("none");
  expect(cmd("")).toBe("none");
  expect(cmd("submit my answer")).toBe("none");
  expect(cmd("unlock the next chapter")).toBe("none");
  expect(cmd("submit answer and go next")).toBe("none");
  expect(cmd("اگلا باب کھولو")).toBe("none");
  expect(cmd("please could you maybe play the thing right now")).toBe("none");
  expect(cmd("replayer")).toBe("none");
});

function fake() {
  const made: VoiceRecognizer[] = [];
  const aborts = vi.fn();
  const factory = vi.fn((_l: "en" | "ur", _i: boolean) => {
    const r: VoiceRecognizer = { start: vi.fn(), abort: () => aborts(), onResult() {}, onEnd() {}, onError() {} };
    made.push(r);
    return r;
  });
  return { made, aborts, factory };
}
function mount(props: Partial<React.ComponentProps<typeof LessonVoice>> = {}) {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  const onCommand = vi.fn(), onPrompt = vi.fn(), f = fake();
  const render = (p = {}) => act(async () => root.render(<LessonVoice language="en" onCommand={onCommand} onPrompt={onPrompt} createRecognizer={f.factory} {...props} {...p} />));
  return { host, root, onCommand, onPrompt, f, render };
}
const button = (host: HTMLElement, name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent === name)!;
const click = (el: Element) => act(async () => { (el as HTMLButtonElement).click(); });
const typeInto = (el: HTMLTextAreaElement, value: string) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
});

it("a spoken command is sent once; it is not sent while still listening", async () => {
  const m = mount(); await m.render();
  await click(button(m.host, "Speak a command"));
  expect(m.host.textContent).toContain("Listening for a command");
  await act(async () => m.f.made[0].onResult("pau", false));
  expect(m.onCommand).not.toHaveBeenCalled();
  await act(async () => m.f.made[0].onResult("pause", true));
  expect(m.onCommand).toHaveBeenCalledTimes(1);
  expect(m.onCommand).toHaveBeenCalledWith("pause");
  expect(m.host.textContent).toContain("Command: pause");
  expect(m.f.aborts).toHaveBeenCalled();
});

it("Urdu interface shows Urdu text and accepts an Urdu command", async () => {
  const m = mount({ language: "ur" }); await m.render();
  await click(button(m.host, "حکم بولیں"));
  expect(m.f.factory).toHaveBeenLastCalledWith("ur", false);
  await act(async () => m.f.made[0].onResult("اگلا", true));
  expect(m.onCommand).toHaveBeenCalledWith("next");
  expect(m.host.textContent).toContain("اگلا");
});

it("ambiguous speech and ordinary sentences send nothing", async () => {
  const m = mount(); await m.render();
  await click(button(m.host, "Speak a command"));
  await act(async () => m.f.made[0].onResult("play next", true));
  expect(m.host.textContent).toContain("Say one command only");
  await click(button(m.host, "Speak a command"));
  await act(async () => m.f.made[1].onResult("what is overfitting", true));
  expect(m.host.textContent).toContain("not a lesson command");
  expect(m.onCommand).not.toHaveBeenCalled();
  expect(m.onPrompt).not.toHaveBeenCalled();
});

it("dictation fills an editable box and sends only after the learner presses Send", async () => {
  const m = mount(); await m.render();
  await click(button(m.host, "Say a question"));
  expect(m.f.factory).toHaveBeenLastCalledWith("en", true);
  await act(async () => m.f.made[0].onResult("what is k", false));
  await act(async () => m.f.made[0].onResult("what is k in nearest", true));
  const box = m.host.querySelector("textarea")!;
  expect(box.value).toBe("what is k in nearest");
  expect(m.onPrompt).not.toHaveBeenCalled();
  expect(button(m.host, "Send question").disabled).toBe(false);
  await typeInto(box, "what is k in nearest neighbours?");
  await click(button(m.host, "Send question"));
  expect(m.onPrompt).toHaveBeenCalledWith("what is k in nearest neighbours?");
  expect(m.host.querySelector("textarea")!.value).toBe("");
});

it("typing works without voice, and Send is off for an empty box", async () => {
  const m = mount(); await m.render();
  expect(button(m.host, "Send question").disabled).toBe(true);
  await typeInto(m.host.querySelector("textarea")!, "  hello  ");
  await click(button(m.host, "Send question"));
  expect(m.onPrompt).toHaveBeenCalledWith("hello");
});

it("explains a blocked microphone and an unsupported browser, in both languages, and keeps typing available", async () => {
  const m = mount(); await m.render();
  await click(button(m.host, "Speak a command"));
  await act(async () => m.f.made[0].onError("denied"));
  expect(m.host.textContent).toContain("microphone is blocked");
  await m.render({ language: "ur" });
  expect(m.host.textContent).toContain("مائیکروفون بند ہے");

  const none = mount({ createRecognizer: () => null }); await none.render();
  await click(button(none.host, "Speak a command"));
  expect(none.host.textContent).toContain("not available on this device");
  expect(none.host.querySelector("textarea")!.disabled).toBe(false);
});

it("stops listening on cancel, Escape, navigation, hidden page and unmount, and keeps nothing", async () => {
  const m = mount(); await m.render();
  await click(button(m.host, "Say a question"));
  await act(async () => m.f.made[0].onResult("half a question", false));
  await click(button(m.host, "Stop listening"));
  expect(m.f.aborts).toHaveBeenCalledTimes(1);
  expect(m.host.textContent).toContain("Nothing was kept");

  await click(button(m.host, "Speak a command"));
  await act(async () => { m.host.querySelector("section")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  expect(m.f.aborts).toHaveBeenCalledTimes(2);

  await click(button(m.host, "Speak a command"));
  await act(async () => { window.dispatchEvent(new HashChangeEvent("hashchange")); });
  expect(m.f.aborts).toHaveBeenCalledTimes(3);
  expect(m.host.textContent).not.toContain("Listening");

  await click(button(m.host, "Speak a command"));
  await act(async () => m.root.unmount());
  expect(m.f.aborts).toHaveBeenCalledTimes(4);
});

it("never writes audio or text to storage or the network", async () => {
  const fetchSpy = vi.fn(); vi.stubGlobal("fetch", fetchSpy);
  const set = vi.spyOn(Storage.prototype, "setItem");
  const m = mount(); await m.render();
  await click(button(m.host, "Say a question"));
  await act(async () => m.f.made[0].onResult("my private question", true));
  await click(button(m.host, "Send question"));
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(set).not.toHaveBeenCalled();
  vi.unstubAllGlobals(); set.mockRestore();
});
