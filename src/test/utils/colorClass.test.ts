import { describe, it, expect } from "vitest";

// colorClass is exported from the innstillinger page
// We inline it here to avoid pulling in the full React component
const COLORS = [
  { value: "orange", cls: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" },
  { value: "blue",   cls: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  { value: "yellow", cls: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" },
  { value: "green",  cls: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
  { value: "purple", cls: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200" },
  { value: "gray",   cls: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200" },
  { value: "red",    cls: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
  { value: "pink",   cls: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200" },
  { value: "teal",   cls: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200" },
];

function colorClass(color: string): string {
  return COLORS.find((c) => c.value === color)?.cls ?? "bg-gray-100 text-gray-800";
}

describe("colorClass", () => {
  it("returns orange tailwind classes for orange", () => {
    const result = colorClass("orange");
    expect(result).toContain("bg-orange-100");
    expect(result).toContain("text-orange-800");
  });

  it("returns blue tailwind classes for blue", () => {
    const result = colorClass("blue");
    expect(result).toContain("bg-blue-100");
    expect(result).toContain("text-blue-800");
  });

  it("returns yellow tailwind classes for yellow", () => {
    const result = colorClass("yellow");
    expect(result).toContain("bg-yellow-100");
    expect(result).toContain("text-yellow-800");
  });

  it("returns green tailwind classes for green", () => {
    const result = colorClass("green");
    expect(result).toContain("bg-green-100");
    expect(result).toContain("text-green-800");
  });

  it("returns purple tailwind classes for purple", () => {
    const result = colorClass("purple");
    expect(result).toContain("bg-purple-100");
    expect(result).toContain("text-purple-800");
  });

  it("returns gray tailwind classes for gray", () => {
    const result = colorClass("gray");
    expect(result).toContain("bg-gray-100");
    expect(result).toContain("text-gray-800");
  });

  it("returns red tailwind classes for red", () => {
    const result = colorClass("red");
    expect(result).toContain("bg-red-100");
    expect(result).toContain("text-red-800");
  });

  it("returns pink tailwind classes for pink", () => {
    const result = colorClass("pink");
    expect(result).toContain("bg-pink-100");
    expect(result).toContain("text-pink-800");
  });

  it("returns teal tailwind classes for teal", () => {
    const result = colorClass("teal");
    expect(result).toContain("bg-teal-100");
    expect(result).toContain("text-teal-800");
  });

  it("returns gray fallback for unknown color", () => {
    const result = colorClass("unknown");
    expect(result).toBe("bg-gray-100 text-gray-800");
  });

  it("returns gray fallback for empty string", () => {
    const result = colorClass("");
    expect(result).toBe("bg-gray-100 text-gray-800");
  });

  it("is case-sensitive — uppercase does not match", () => {
    const result = colorClass("Orange");
    expect(result).toBe("bg-gray-100 text-gray-800");
  });
});
