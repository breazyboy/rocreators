import { describe, expect, it } from "vitest";
import { isExpired, parseRobloxInput, phraseAppears } from "@/lib/verify-schema";

describe("Roblox account input", () => {
  it("accepts a user ID, a profile link or a username", () => {
    expect(parseRobloxInput(" 156 ")).toEqual({ kind: "id", id: "156" });
    expect(parseRobloxInput("https://www.roblox.com/users/156/profile")).toEqual({ kind: "id", id: "156" });
    expect(parseRobloxInput("roblox.com/en-us/users/156")).toEqual({ kind: "id", id: "156" });
    expect(parseRobloxInput("@builder_man")).toEqual({ kind: "username", username: "builder_man" });
  });
  it("refuses anything else", () => {
    expect(parseRobloxInput("")).toBeNull();
    expect(parseRobloxInput("https://example.com/users/156")).toBeNull();
    expect(parseRobloxInput("not a name!")).toBeNull();
  });
});

describe("Verification phrase", () => {
  const phrase = "RoCreators apple river sunny tiger cloud";
  it("must appear in full in the About section", () => {
    expect(phraseAppears(`Hi!\nrocreators apple  river sunny tiger cloud\nbye`, phrase)).toBe(true);
    expect(phraseAppears("RoCreators apple river sunny tiger", phrase)).toBe(false);
    expect(phraseAppears("", phrase)).toBe(false);
    expect(phraseAppears("anything", "")).toBe(false);
  });
  it("expires at its end time", () => {
    const now = new Date("2026-12-18T06:00:00Z");
    expect(isExpired("2026-12-18T06:00:00Z", now)).toBe(true);
    expect(isExpired("2026-12-18T06:00:01Z", now)).toBe(false);
  });
});
