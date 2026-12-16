import { describe, expect, it } from "vitest";
import {
  EMPTY_SOCIALS,
  compactSocials,
  isOwnMediaUrl,
  parseSocials,
  portfolioInputSchema,
  projectInputSchema,
  youtubeId,
} from "@/lib/portfolio-schema";

const me = "11111111-2222-3333-4444-555555555555";
const other = "99999999-2222-3333-4444-555555555555";

describe("portfolio rules", () => {
  it("only accepts pictures from the member's own folder", () => {
    expect(isOwnMediaUrl(`/api/media/${me}/a.png`, me)).toBe(true);
    expect(isOwnMediaUrl(null, me)).toBe(true);
    expect(isOwnMediaUrl(`/api/media/${other}/a.png`, me)).toBe(false);
    expect(isOwnMediaUrl("https://example.com/a.png", me)).toBe(false);
    expect(isOwnMediaUrl(`/api/media/${me}/../${other}/a.png`, me)).toBe(false);
  });

  it("rejects handles that are not 3-24 lowercase letters, numbers or underscores", () => {
    const base = {
      display_name: "Juniper",
      headline: "",
      specialties: [],
      bio: "",
      experience: "",
      location: "",
      avatar_url: null,
      skills: [],
      socials: {},
      open_to_work: true,
      published: false,
    };
    expect(portfolioInputSchema.safeParse({ ...base, handle: "june_builds" }).success).toBe(true);
    expect(portfolioInputSchema.safeParse({ ...base, handle: "ab" }).success).toBe(false);
    expect(portfolioInputSchema.safeParse({ ...base, handle: "has space" }).success).toBe(false);
    expect(portfolioInputSchema.safeParse({ ...base, handle: "june", specialties: ["Hacker"] }).success).toBe(false);
  });

  it("explains that links must start with https://", () => {
    const base = { title: "Obby Rush", description: "", role: "", video_url: "", image_url: null };
    expect(projectInputSchema.safeParse({ ...base, link_url: "" }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...base, link_url: "https://www.roblox.com/games/1" }).success).toBe(true);
    const bad = projectInputSchema.safeParse({ ...base, link_url: "roblox.com/games/1" });
    expect(bad.success).toBe(false);
    expect(bad.error?.issues[0]?.message).toBe("Use a full link starting with https://");
  });

  it("counts a contact link only when one is filled in", () => {
    expect(compactSocials(EMPTY_SOCIALS)).toEqual({});
    const stored = compactSocials({ ...EMPTY_SOCIALS, discord: "june" });
    expect(stored).toEqual({ discord: "june" });
    expect(parseSocials(stored)).toEqual({ ...EMPTY_SOCIALS, discord: "june" });
  });

  it("recognises YouTube links for embedding", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://vimeo.com/123")).toBeNull();
  });
});
