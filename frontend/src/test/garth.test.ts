import { describe, it, expect } from "vitest";
import { parseAnswer, tokenizeLine, citeRef } from "@/lib/garth";

describe("tokenizeLine", () => {
  it("hides markers with no matching card", () => {
    const t = tokenizeLine("A [1] B [7]", new Set([1]));
    expect(t.filter((x) => x.kind === "marker")).toEqual([{ kind: "marker", n: 1 }]);
  });
  it("detects [!] as unmatched", () => {
    const t = tokenizeLine("x [!] y", new Set());
    expect(t.some((x) => x.kind === "unmatched")).toBe(true);
  });
  it("treats the old removed-quote text as unmatched", () => {
    const t = tokenizeLine("x [removed: quote could not be verified] y", new Set());
    expect(t.some((x) => x.kind === "unmatched")).toBe(true);
  });
});

describe("parseAnswer", () => {
  it("splits lead, bullets and See also lines", () => {
    const blocks = parseAnswer("Opening sentence.\n- one\n- two\n\nSee also IRC SP:102, 6.2.");
    expect(blocks[0]).toEqual({ kind: "lead", text: "Opening sentence." });
    expect(blocks[1]).toEqual({ kind: "bullets", items: ["one", "two"] });
    expect(blocks[2]).toEqual({ kind: "see_also", text: "See also IRC SP:102, 6.2." });
  });
  it("recognises the closing note line", () => {
    const blocks = parseAnswer("Lead.\n\nNot a full design check.");
    expect(blocks[1]).toEqual({ kind: "note", text: "Not a full design check." });
  });
});

it("formats copy reference as code, clause, p. page", () => {
  expect(citeRef({ code: "IRC SP:102", clause: "6.2", page: 14 })).toBe("IRC SP:102, 6.2, p. 14");
});
