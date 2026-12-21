import { describe, expect, test } from "vitest";
import {
  checkClassName,
  checkLoginCode,
  checkPin,
  checkPassword,
  checkStudentId,
  checkClassCode,
  checkServerAddress,
  checkStudentNames,
} from "../src/validate";

describe("login code", () => {
  test.each(["S-K7M4-QX29", "s k7m4 qx29", "  sk7m4qx29 ", "S-K۷M۴-QX۲۹"])("accepts %s", (input) => {
    expect(checkLoginCode(input)).toEqual({ ok: true, value: "SK7M4QX29" });
  });
  test.each([["", "empty"], ["   ", "empty"], ["S-K7M4", "short"], ["S-K7M4-QX299", "long"], ["hello!", "format"], ["123456789", "format"]])("%j is %s", (input, error) => {
    expect(checkLoginCode(input)).toEqual({ ok: false, error });
  });
});

describe("PIN", () => {
  test.each(["123456", " 123 456 ", "۱۲۳۴۵۶", "١٢٣٤٥٦"])("accepts %s", (input) => {
    expect(checkPin(input)).toEqual({ ok: true, value: "123456" });
  });
  test.each([["", "empty"], ["12ab56", "digits"], ["12345", "length"], ["1234567", "length"]])("%j is %s", (input, error) => {
    expect(checkPin(input)).toEqual({ ok: false, error });
  });
});

describe("server address", () => {
  test.each([
    ["192.168.1.10:8100", "http://192.168.1.10:8100"],
    [" http://192.168.1.10:8100/ ", "http://192.168.1.10:8100"],
    ["https://learn.example.pk", "https://learn.example.pk"],
  ])("%s", (input, value) => {
    expect(checkServerAddress(input)).toEqual({ ok: true, value });
  });
  test.each(["", "javascript://alert(1)", "ftp://x", "http://"])("rejects %j", (input) => {
    expect(checkServerAddress(input).ok).toBe(false);
  });
});

describe("classroom forms", () => {
  test("class names", () => {
    expect(checkClassName("  Class   9 A ", [])).toEqual({ ok: true, value: "Class 9 A" });
    expect(checkClassName("   ", [])).toEqual({ ok: false, error: "empty" });
    expect(checkClassName("class 9 a", ["Class 9 A"])).toEqual({ ok: false, error: "duplicate" });
    expect(checkClassName("x".repeat(81), [])).toEqual({ ok: false, error: "long" });
  });
  test("student names", () => {
    expect(checkStudentNames("Ali Raza\n\n  Sara  Khan\nعلی", [])).toEqual({ ok: true, names: ["Ali Raza", "Sara Khan", "علی"], duplicates: [] });
    expect(checkStudentNames("\n  \n", [])).toEqual({ ok: false, error: "empty" });
    expect(checkStudentNames("Ali\n12345", [])).toEqual({ ok: false, error: "invalid", name: "12345" });
    expect(checkStudentNames("Ali\nali\nSara", ["Sara"])).toEqual({ ok: true, names: ["Ali", "ali", "Sara"], duplicates: ["ali", "Sara"] });
    expect(checkStudentNames(Array(201).fill("Ali").join("\n"), [])).toEqual({ ok: false, error: "too-many" });
  });
});

describe("password, student id and class code", () => {
  test("needs six characters for a password", () => {
    expect(checkPassword("")).toEqual({ ok: false, error: "empty" });
    expect(checkPassword("12345")).toEqual({ ok: false, error: "short" });
    expect(checkPassword("abc123")).toEqual({ ok: true, value: "abc123" });
    expect(checkPassword("x".repeat(65))).toEqual({ ok: false, error: "long" });
  });
  test("accepts simple student ids only", () => {
    expect(checkStudentId(" Ali-9 ")).toEqual({ ok: true, value: "Ali-9" });
    expect(checkStudentId("a")).toEqual({ ok: false, error: "format" });
    expect(checkStudentId("a<b>")).toEqual({ ok: false, error: "format" });
  });
  test("normalises a class code", () => {
    expect(checkClassCode("k7m2q9xb")).toEqual({ ok: true, value: "K7M2-Q9XB" });
    expect(checkClassCode("K7M2")).toEqual({ ok: false, error: "format" });
  });
});
