// Rules for Discord and Roblox verification that the page and the server share.
export const PHRASE_TTL_MINUTES = 15;
export const ATTEMPT_WINDOW_MINUTES = 15;
export const MAX_ATTEMPTS_PER_WINDOW = 10;

export type RobloxRef = { kind: "id"; id: string } | { kind: "username"; username: string };

/** Accepts a Roblox user ID, a profile link, or a username. */
export function parseRobloxInput(raw: string): RobloxRef | null {
  const value = raw.trim();
  if (!value) return null;
  const link = /roblox\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?users\/(\d{1,15})(?:\/|$|\?|#)/i.exec(value);
  if (link?.[1]) return { kind: "id", id: link[1] };
  if (/^\d{1,15}$/.test(value)) return { kind: "id", id: value };
  const name = value.replace(/^@/, "");
  if (/^[A-Za-z0-9_]{3,20}$/.test(name)) return { kind: "username", username: name };
  return null;
}

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** True when the whole phrase is in the profile's About text, ignoring case and spacing. */
export function phraseAppears(about: string, phrase: string): boolean {
  const needle = squash(phrase);
  return needle.length > 0 && squash(about).includes(needle);
}

export function isExpired(expiresAt: string, now: Date = new Date()): boolean {
  return new Date(expiresAt).getTime() <= now.getTime();
}

export type VerifyPerson = { id: string; username: string; avatarUrl: string | null };

export type VerifyState =
  | { step: "login" }
  | { step: "not-member"; discord: VerifyPerson }
  | { step: "roblox"; discord: VerifyPerson }
  | {
      step: "phrase";
      discord: VerifyPerson;
      roblox: VerifyPerson & { displayName: string };
      phrase: string;
      expiresAt: string;
    }
  | {
      step: "done";
      discord: VerifyPerson;
      roblox: VerifyPerson;
      verifiedAt: string;
      hasVerifiedRole: boolean;
      serverUrl: string;
    };

export type VerifyResult = { ok: true } | { ok: false; error: string };
