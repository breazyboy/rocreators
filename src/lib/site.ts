// Single source for brand name, external links and navigation, so a rename or
// a new Discord invite is a one-line change.
export const SITE = {
  name: "RoCreators",
  tagline: "A place for Roblox developers.",
  description:
    "RoCreators is a Roblox developer community. Connect with creators, showcase your work, discover opportunities and find talented developers.",
  // Replace with the community's real invite link.
  discordUrl: "https://discord.com/",
  locale: "en",
} as const;

export const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/portfolios", label: "Portfolios" },
  { to: "/community", label: "Community" },
  { to: "/staff", label: "Staff" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/premium", label: "Premium" },
] as const;

export const SPECIALTIES = [
  "Scripter",
  "Builder",
  "UI Designer",
  "VFX Artist",
  "Animator",
  "Modeler",
  "Sound Designer",
  "Game Designer",
  "Terrain Artist",
  "Tester",
] as const;

export type Specialty = (typeof SPECIALTIES)[number];

export function pluralSpecialty(s: string): string {
  return `${s}s`;
}
