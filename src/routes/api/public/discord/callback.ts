import { createFileRoute } from "@tanstack/react-router";

// Discord sends the member back here after they approve the login. The code
// is exchanged with Discord directly, so the identity saved in the session is
// the one Discord confirmed, never one the browser claims.
export const Route = createFileRoute("/api/public/discord/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { CALLBACK_PATH, DISCORD, siteOrigin, verifySession } = await import("@/lib/verify.server");
        const origin = siteOrigin(request);
        const back = (error?: string) =>
          new Response(null, {
            status: 302,
            headers: { Location: `${origin}/verify${error ? `?error=${error}` : ""}`, "Cache-Control": "no-store" },
          });

        const params = new URL(request.url).searchParams;
        const code = params.get("code");
        const state = params.get("state");
        const session = await verifySession();
        const expected = session.data.state;
        if (params.get("error")) return back("cancelled");
        if (!code || !state || !expected || state !== expected) return back("state");

        const secret = process.env["DISCORD_CLIENT_SECRET"];
        if (!secret) return back("not_ready");

        const tokenRes = await fetch("https://discord.com/api/v10/oauth2/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: DISCORD.clientId,
            client_secret: secret,
            grant_type: "authorization_code",
            code,
            redirect_uri: `${origin}${CALLBACK_PATH}`,
          }),
        });
        if (!tokenRes.ok) {
          console.error(`Discord token exchange failed [${tokenRes.status}]: ${await tokenRes.text()}`);
          return back("discord");
        }
        const token = (await tokenRes.json()) as { access_token?: string };
        if (!token.access_token) return back("discord");

        const meRes = await fetch("https://discord.com/api/v10/users/@me", {
          headers: { Authorization: `Bearer ${token.access_token}` },
        });
        if (!meRes.ok) {
          console.error(`Discord profile lookup failed [${meRes.status}]: ${await meRes.text()}`);
          return back("discord");
        }
        const me = (await meRes.json()) as { id?: string; username?: string; global_name?: string | null; avatar?: string | null };
        if (!me.id || !/^\d{5,25}$/.test(me.id)) return back("discord");

        await session.clear();
        const fresh = await verifySession();
        await fresh.update({ discordId: me.id, username: me.global_name || me.username || "Discord member", avatar: me.avatar ?? null });
        return back();
      },
    },
  },
});
