// Live member count for the home page, read from the public invite. Kept for a
// few minutes per server instance so page views don't each call Discord.
const TTL_MS = 10 * 60 * 1000;
let cached: { at: number; value: number } | null = null;

export async function getDiscordMemberCount(inviteUrl: string): Promise<number | null> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  const code = inviteUrl.split("/").filter(Boolean).pop() ?? "";
  if (!/^[A-Za-z0-9-]{2,32}$/.test(code)) return null;
  try {
    const res = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      console.error(`Discord invite lookup failed [${res.status}]`);
      return cached?.value ?? null;
    }
    const body: unknown = await res.json();
    const count =
      typeof body === "object" && body !== null
        ? (body as Record<string, unknown>)["approximate_member_count"]
        : undefined;
    if (typeof count !== "number") return cached?.value ?? null;
    cached = { at: Date.now(), value: count };
    return count;
  } catch (error) {
    console.error("Discord invite lookup failed", error);
    return cached?.value ?? null;
  }
}
