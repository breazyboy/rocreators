import { clearSession, useSession } from "@tanstack/react-start/server";
import {
  ATTEMPT_WINDOW_MINUTES,
  MAX_ATTEMPTS_PER_WINDOW,
  PHRASE_TTL_MINUTES,
  isExpired,
  parseRobloxInput,
  phraseAppears,
  type VerifyPerson,
  type VerifyResult,
  type VerifyState,
} from "./verify-schema";

// The RoCreators Discord server and the roles verification swaps. These are
// the server's existing roles; nothing is created.
export const DISCORD = {
  guildId: "1572124359714148434",
  verifiedRoleId: "1572146927078740038",
  unverifiedRoleId: "1583011443396190239",
  clientId: "1583357186271219735",
} as const;

// Addresses Discord may send members back to. Each one must also be listed
// under Redirects in the Discord application.
const PUBLISHED_ORIGIN = "https://rocreators.lovable.app";
const ALLOWED_ORIGINS = [
  PUBLISHED_ORIGIN,
  "https://id-preview--d5e56425-66ac-463a-af5b-4648ccef835c.lovable.app",
];
export const CALLBACK_PATH = "/api/public/discord/callback";

export function siteOrigin(request: Request): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const origin = `https://${host.split(",")[0]?.trim() ?? ""}`;
  return ALLOWED_ORIGINS.includes(origin) ? origin : PUBLISHED_ORIGIN;
}

type SessionData = { discordId?: string; username?: string; avatar?: string | null; state?: string };

function sessionConfig() {
  const password = process.env["VERIFY_SESSION_SECRET"];
  if (!password) throw new Error("VERIFY_SESSION_SECRET is not configured");
  return {
    password,
    name: "rc-verify",
    maxAge: 60 * 60 * 24,
    cookie: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
  };
}

export const verifySession = () => useSession<SessionData>(sessionConfig());
export const endVerifySession = () => clearSession(sessionConfig());

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

// ---- Discord (through the bot connection) ----
async function discord(path: string, init: RequestInit = {}): Promise<Response> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const discordKey = process.env["DISCORD_API_KEY"];
  if (!lovableKey || !discordKey) throw new Error("The Discord connection is not configured");
  return fetch(`https://connector-gateway.lovable.dev/discord/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": discordKey,
      "X-Audit-Log-Reason": "RoCreators website verification",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
}

/** The member's role ids, or null when they are not in the server. */
async function memberRoles(discordId: string): Promise<string[] | null> {
  const res = await discord(`guilds/${DISCORD.guildId}/members/${discordId}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    console.error(`Discord member lookup failed [${res.status}]: ${body}`);
    throw new Error("Discord could not be reached. Please try again in a moment.");
  }
  const body = (await res.json()) as { roles?: unknown };
  return Array.isArray(body.roles) ? body.roles.filter((r): r is string => typeof r === "string") : [];
}

async function swapRoles(discordId: string): Promise<boolean> {
  const base = `guilds/${DISCORD.guildId}/members/${discordId}/roles`;
  const add = await discord(`${base}/${DISCORD.verifiedRoleId}`, { method: "PUT" });
  if (!add.ok) {
    console.error(`Discord add role failed [${add.status}]: ${await add.text()}`);
    return false;
  }
  const remove = await discord(`${base}/${DISCORD.unverifiedRoleId}`, { method: "DELETE" });
  if (!remove.ok) {
    console.error(`Discord remove role failed [${remove.status}]: ${await remove.text()}`);
    return false;
  }
  return true;
}

// ---- Roblox (public profile only) ----
type RobloxUser = { id: string; username: string; displayName: string; about: string; banned: boolean };

async function robloxUserById(id: string): Promise<RobloxUser | null> {
  const res = await fetch(`https://users.roblox.com/v1/users/${id}`, { headers: { Accept: "application/json" } });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) {
    console.error(`Roblox profile lookup failed [${res.status}]: ${await res.text()}`);
    throw new Error("Roblox could not be reached. Please try again in a moment.");
  }
  const u = (await res.json()) as Record<string, unknown>;
  return {
    id: String(u["id"]),
    username: String(u["name"] ?? ""),
    displayName: String(u["displayName"] ?? u["name"] ?? ""),
    about: String(u["description"] ?? ""),
    banned: u["isBanned"] === true,
  };
}

async function robloxIdByUsername(username: string): Promise<string | null> {
  const res = await fetch("https://users.roblox.com/v1/usernames/users", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false }),
  });
  if (!res.ok) {
    console.error(`Roblox username lookup failed [${res.status}]: ${await res.text()}`);
    throw new Error("Roblox could not be reached. Please try again in a moment.");
  }
  const body = (await res.json()) as { data?: { id?: number }[] };
  const id = body.data?.[0]?.id;
  return typeof id === "number" ? String(id) : null;
}

async function robloxAvatar(id: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png&isCircular=false`,
    );
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: { imageUrl?: string | null }[] };
    return body.data?.[0]?.imageUrl ?? null;
  } catch {
    return null;
  }
}

// ---- Phrases ----
const WORDS = [
  "apple", "river", "sunny", "tiger", "cloud", "maple", "ocean", "piano", "rocket", "garden", "silver", "window",
  "candle", "forest", "bridge", "pencil", "castle", "meadow", "lantern", "harbor", "pebble", "orange", "violet",
  "summer", "winter", "puzzle", "marble", "cactus", "falcon", "island", "jungle", "kitten", "lemon", "mountain",
  "noodle", "otter", "panda", "quilt", "rabbit", "saddle", "tunnel", "umbrella", "valley", "walnut", "yellow",
  "zebra", "anchor", "basket", "comet", "dolphin", "engine", "feather", "guitar", "helmet", "igloo", "jacket",
];

function newPhrase(): string {
  const picks = new Uint32Array(5);
  crypto.getRandomValues(picks);
  return ["RoCreators", ...Array.from(picks, (n) => WORDS[n % WORDS.length] ?? "apple")].join(" ");
}

// ---- Log and limits ----
async function logAttempt(discordId: string, robloxId: string | null, outcome: string, detail = "") {
  const { error } = await (await db())
    .from("verification_attempts")
    .insert({ discord_id: discordId, roblox_id: robloxId ? Number(robloxId) : null, outcome, detail });
  if (error) console.error("Could not log verification attempt", error.message);
}

async function tooManyAttempts(discordId: string): Promise<boolean> {
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MINUTES * 60_000).toISOString();
  const { count, error } = await (await db())
    .from("verification_attempts")
    .select("id", { count: "exact", head: true })
    .eq("discord_id", discordId)
    .gte("created_at", since);
  if (error) throw new Error(error.message);
  return (count ?? 0) >= MAX_ATTEMPTS_PER_WINDOW;
}

const TOO_MANY = `Too many tries. Please wait ${ATTEMPT_WINDOW_MINUTES} minutes and try again.`;
const NOT_SIGNED_IN = "Your Discord login has ended. Please log in with Discord again.";
const NOT_MEMBER = "You are no longer in the RoCreators Discord server. Join it, then try again.";

function person(s: SessionData & { discordId: string }): VerifyPerson {
  return {
    id: s.discordId,
    username: s.username ?? "Discord member",
    avatarUrl: s.avatar ? `https://cdn.discordapp.com/avatars/${s.discordId}/${s.avatar}.png?size=128` : null,
  };
}

async function signedIn(): Promise<(SessionData & { discordId: string }) | null> {
  const { data } = await verifySession();
  return data.discordId ? { ...data, discordId: data.discordId } : null;
}

export async function getVerifyState(): Promise<VerifyState> {
  const me = await signedIn();
  if (!me) return { step: "login" };
  const discordUser = person(me);
  const roles = await memberRoles(me.discordId);
  if (roles === null) return { step: "not-member", discord: discordUser };

  const supabase = await db();
  const { data: link, error } = await supabase
    .from("discord_verifications")
    .select("roblox_id, roblox_username, verified_at")
    .eq("discord_id", me.discordId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (link) {
    const robloxId = String(link.roblox_id);
    return {
      step: "done",
      discord: discordUser,
      roblox: { id: robloxId, username: link.roblox_username, avatarUrl: await robloxAvatar(robloxId) },
      verifiedAt: link.verified_at,
      hasVerifiedRole: roles.includes(DISCORD.verifiedRoleId),
      serverUrl: `https://discord.com/channels/${DISCORD.guildId}`,
    };
  }

  const { data: challenge, error: challengeError } = await supabase
    .from("verification_challenges")
    .select("roblox_id, roblox_username, phrase, expires_at")
    .eq("discord_id", me.discordId)
    .maybeSingle();
  if (challengeError) throw new Error(challengeError.message);
  if (challenge && !isExpired(challenge.expires_at)) {
    const robloxId = String(challenge.roblox_id);
    return {
      step: "phrase",
      discord: discordUser,
      roblox: {
        id: robloxId,
        username: challenge.roblox_username,
        displayName: challenge.roblox_username,
        avatarUrl: await robloxAvatar(robloxId),
      },
      phrase: challenge.phrase,
      expiresAt: challenge.expires_at,
    };
  }
  return { step: "roblox", discord: discordUser };
}

/** Step 2: pick the Roblox account and get a phrase for it. */
export async function startChallenge(input: string): Promise<VerifyResult> {
  const me = await signedIn();
  if (!me) return { ok: false, error: NOT_SIGNED_IN };
  if ((await memberRoles(me.discordId)) === null) return { ok: false, error: NOT_MEMBER };
  const ref = parseRobloxInput(input);
  if (!ref) return { ok: false, error: "Enter a Roblox user ID, username or profile link." };
  if (await tooManyAttempts(me.discordId)) return { ok: false, error: TOO_MANY };

  const id = ref.kind === "id" ? ref.id : await robloxIdByUsername(ref.username);
  const user = id ? await robloxUserById(id) : null;
  if (!user) {
    await logAttempt(me.discordId, null, "failed", "roblox account not found");
    return { ok: false, error: "No Roblox account was found for that. Check it and try again." };
  }
  if (user.banned) {
    await logAttempt(me.discordId, user.id, "failed", "roblox account banned");
    return { ok: false, error: "That Roblox account is banned and can't be linked." };
  }
  const supabase = await db();
  const { data: taken, error } = await supabase
    .from("discord_verifications")
    .select("discord_id")
    .eq("roblox_id", Number(user.id))
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (taken && taken.discord_id !== me.discordId) {
    await logAttempt(me.discordId, user.id, "failed", "roblox account linked to another discord account");
    return { ok: false, error: "That Roblox account is already linked to another Discord account." };
  }

  const { data: current } = await supabase
    .from("verification_challenges")
    .select("roblox_id, expires_at")
    .eq("discord_id", me.discordId)
    .maybeSingle();
  // Keep the phrase when the same account is entered again before it expires.
  if (current && String(current.roblox_id) === user.id && !isExpired(current.expires_at)) return { ok: true };

  const { error: saveError } = await supabase.from("verification_challenges").upsert({
    discord_id: me.discordId,
    roblox_id: Number(user.id),
    roblox_username: user.username,
    phrase: newPhrase(),
    expires_at: new Date(Date.now() + PHRASE_TTL_MINUTES * 60_000).toISOString(),
    created_at: new Date().toISOString(),
  });
  if (saveError) throw new Error(saveError.message);
  await logAttempt(me.discordId, user.id, "phrase_issued");
  return { ok: true };
}

/** Drops the current phrase so the member can enter a different Roblox account. */
export async function cancelChallenge(): Promise<VerifyResult> {
  const me = await signedIn();
  if (!me) return { ok: false, error: NOT_SIGNED_IN };
  const { error } = await (await db()).from("verification_challenges").delete().eq("discord_id", me.discordId);
  if (error) throw new Error(error.message);
  return { ok: true };
}

/** Step 3: check the phrase on the Roblox profile, save the link and swap the Discord roles. */
export async function linkAccount(): Promise<VerifyResult> {
  const me = await signedIn();
  if (!me) return { ok: false, error: NOT_SIGNED_IN };
  if ((await memberRoles(me.discordId)) === null) return { ok: false, error: NOT_MEMBER };
  if (await tooManyAttempts(me.discordId)) return { ok: false, error: TOO_MANY };

  const supabase = await db();
  const { data: challenge, error } = await supabase
    .from("verification_challenges")
    .select("roblox_id, phrase, expires_at")
    .eq("discord_id", me.discordId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!challenge || isExpired(challenge.expires_at)) {
    await logAttempt(me.discordId, challenge ? String(challenge.roblox_id) : null, "failed", "phrase expired");
    if (challenge) await supabase.from("verification_challenges").delete().eq("discord_id", me.discordId);
    return { ok: false, error: "Your verification phrase has expired. Enter your Roblox account again for a new one." };
  }

  const robloxId = String(challenge.roblox_id);
  const user = await robloxUserById(robloxId);
  if (!user || user.id !== robloxId) {
    await logAttempt(me.discordId, robloxId, "failed", "roblox account not found");
    return { ok: false, error: "That Roblox account could not be found any more." };
  }
  if (!phraseAppears(user.about, challenge.phrase)) {
    await logAttempt(me.discordId, robloxId, "failed", "phrase not in profile");
    return {
      ok: false,
      error:
        "The phrase wasn't found in your Roblox About section. Paste it exactly, save your profile, and try again. If Roblox replaced it with #### symbols, ask for a new phrase.",
    };
  }

  const { error: saveError } = await supabase.from("discord_verifications").upsert({
    discord_id: me.discordId,
    discord_username: me.username ?? "",
    roblox_id: Number(user.id),
    roblox_username: user.username,
    verified_at: new Date().toISOString(),
  });
  if (saveError) {
    if (saveError.code === "23505") {
      await logAttempt(me.discordId, robloxId, "failed", "roblox account linked to another discord account");
      return { ok: false, error: "That Roblox account is already linked to another Discord account." };
    }
    throw new Error(saveError.message);
  }
  await supabase.from("verification_challenges").delete().eq("discord_id", me.discordId);

  if (!(await swapRoles(me.discordId))) {
    await logAttempt(me.discordId, robloxId, "roles_failed", "linked, but discord roles were not updated");
    return { ok: true };
  }
  await logAttempt(me.discordId, robloxId, "verified");
  return { ok: true };
}

/** For a verified member whose Verified role is missing, for example after rejoining the server. */
export async function restoreRoles(): Promise<VerifyResult> {
  const me = await signedIn();
  if (!me) return { ok: false, error: NOT_SIGNED_IN };
  if ((await memberRoles(me.discordId)) === null) return { ok: false, error: NOT_MEMBER };
  if (await tooManyAttempts(me.discordId)) return { ok: false, error: TOO_MANY };
  const { data: link, error } = await (await db())
    .from("discord_verifications")
    .select("roblox_id")
    .eq("discord_id", me.discordId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!link) return { ok: false, error: "This Discord account isn't verified yet." };
  const ok = await swapRoles(me.discordId);
  await logAttempt(me.discordId, String(link.roblox_id), ok ? "roles_restored" : "roles_failed");
  return ok
    ? { ok: true }
    : { ok: false, error: "Discord didn't let us update your roles. Please try again, or tell a staff member." };
}
