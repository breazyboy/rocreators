import { z } from "zod";
import { SPECIALTIES } from "./site";

export const HANDLE_PATTERN = /^[a-z0-9_]{3,24}$/;
export const MEDIA_PREFIX = "/api/media/";
export const MAX_SPECIALTIES = 3;
export const MAX_SKILLS = 20;
export const MAX_PROJECTS = 24;
export const PAGE_SIZE = 12;

/** Empty, or a full https link. */
const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Use a full link starting with https://");

export const socialsSchema = z.object({
  discord: z.string().trim().max(40).default(""),
  roblox: optionalUrl.default(""),
  twitter: optionalUrl.default(""),
  youtube: optionalUrl.default(""),
  github: optionalUrl.default(""),
  website: optionalUrl.default(""),
});
export type Socials = z.infer<typeof socialsSchema>;
export const EMPTY_SOCIALS: Socials = {
  discord: "",
  roblox: "",
  twitter: "",
  youtube: "",
  github: "",
  website: "",
};

export const portfolioInputSchema = z.object({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(HANDLE_PATTERN, "3 to 24 characters: lowercase letters, numbers and underscores"),
  display_name: z.string().trim().min(1, "Add a display name").max(60),
  headline: z.string().trim().max(120),
  specialties: z
    .array(z.enum(SPECIALTIES))
    .max(MAX_SPECIALTIES, `Pick up to ${MAX_SPECIALTIES} specialties`),
  bio: z.string().trim().max(4000),
  experience: z.string().trim().max(4000),
  location: z.string().trim().max(80),
  avatar_url: z.string().max(300).nullable(),
  skills: z.array(z.string().trim().min(1).max(30)).max(MAX_SKILLS),
  socials: socialsSchema,
  open_to_work: z.boolean(),
  published: z.boolean(),
});
export type PortfolioInput = z.infer<typeof portfolioInputSchema>;

export const projectInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Add a title").max(100),
  description: z.string().trim().max(2000),
  role: z.string().trim().max(80),
  link_url: optionalUrl,
  video_url: optionalUrl,
  image_url: z.string().max(300).nullable(),
});
export type ProjectInput = z.infer<typeof projectInputSchema>;

/** Rough notes a member gives the AI writer, plus the details it may lean on. */
export const AI_WRITE_KINDS = ["bio", "experience"] as const;
export const aiWriteInputSchema = z.object({
  kind: z.enum(AI_WRITE_KINDS),
  notes: z
    .string()
    .trim()
    .min(20, "Add a few details first, at least a sentence or two")
    .max(1500, "Keep your notes under 1,500 characters"),
  display_name: z.string().trim().max(60),
  specialties: z.array(z.string().max(40)).max(MAX_SPECIALTIES),
  skills: z.array(z.string().max(30)).max(MAX_SKILLS),
});
export type AiWriteInput = z.infer<typeof aiWriteInputSchema>;

/** What staff can do to a portfolio. Anything that restricts a member needs a written reason. */
export const MODERATION_ACTIONS = ["warn", "hide", "restore", "delete", "ban", "feature", "unfeature"] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];
export const REASON_REQUIRED: readonly ModerationAction[] = ["warn", "hide", "delete", "ban"];
export const moderationInputSchema = z
  .object({
    handle: z.string().trim().toLowerCase().regex(HANDLE_PATTERN),
    action: z.enum(MODERATION_ACTIONS),
    reason: z.string().trim().max(500),
  })
  .refine((v) => !REASON_REQUIRED.includes(v.action) || v.reason.length >= 5, {
    message: "Write a short reason the member will see",
    path: ["reason"],
  });

export const staffMemberInputSchema = z.object({
  id: z.string().uuid().optional(),
  department: z.string().trim().min(1, "Pick a department").max(60),
  name: z.string().trim().min(1, "Add a name").max(60),
  title: z.string().trim().min(1, "Add a title").max(80),
  handle: z
    .string()
    .trim()
    .max(41)
    .transform((v) => v.replace(/^@/, "")),
});
export type StaffMemberInput = z.infer<typeof staffMemberInputSchema>;

export type StaffMemberRow = { id: string; department: string; name: string; title: string; handle: string | null };

export type MemberNotice = { id: string; action: string; reason: string; created_at: string };
export type MemberStanding = { hidden: boolean; banned: { reason: string } | null; notices: MemberNotice[] };

export type StaffPortfolioRow = {
  handle: string;
  display_name: string;
  published: boolean;
  staff_hidden: boolean;
  featured: boolean;
  banned: boolean;
  role: "owner" | "staff" | null;
  created_at: string;
};
export type BanRow = { user_id: string; handle: string; reason: string; created_at: string };

export type PortfolioCard = {
  handle: string;
  display_name: string;
  headline: string;
  avatar_url: string | null;
  specialties: string[];
  skills: string[];
  location: string;
  open_to_work: boolean;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  role: string;
  link_url: string | null;
  image_url: string | null;
  video_url: string | null;
};

export type PortfolioDetail = PortfolioCard & {
  bio: string;
  experience: string;
  socials: Socials;
  published: boolean;
  created_at: string;
  projects: Project[];
};

export type LeaderboardRow = {
  rank: number;
  handle: string;
  display_name: string;
  headline: string;
  avatar_url: string | null;
  specialties: string[];
  project_count: number;
  points: number;
};

/** Only images a member uploaded into their own folder may be saved on their rows. */
export function isOwnMediaUrl(url: string | null, userId: string): boolean {
  if (url === null) return true;
  return new RegExp(`^${MEDIA_PREFIX}${userId}/[A-Za-z0-9._-]{1,80}$`).test(url);
}

/** Stored links keep only the ones filled in, so "has a contact link" means what it says. */
export function compactSocials(socials: Socials): Partial<Socials> {
  return Object.fromEntries(Object.entries(socials).filter(([, value]) => value !== ""));
}

export function parseSocials(value: unknown): Socials {
  const parsed = socialsSchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : EMPTY_SOCIALS;
}

/** YouTube links become an embeddable player; anything else stays a plain link. */
export function youtubeId(url: string | null): string | null {
  if (!url) return null;
  const m =
    /^https:\/\/(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/.exec(url) ??
    /^https:\/\/youtu\.be\/([A-Za-z0-9_-]{11})/.exec(url);
  return m?.[1] ?? null;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : (parts[0]?.[1] ?? "");
  return (first + second).toUpperCase();
}
