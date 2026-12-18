import { createFileRoute } from "@tanstack/react-router";

// Starts "Log in with Discord" for the verification page.
export const Route = createFileRoute("/api/public/discord/login")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { CALLBACK_PATH, DISCORD, siteOrigin, verifySession } = await import("@/lib/verify.server");
        const origin = siteOrigin(request);
        if (!process.env["DISCORD_CLIENT_SECRET"]) {
          return Response.redirect(`${origin}/verify?error=not_ready`, 302);
        }
        const state = crypto.randomUUID();
        const session = await verifySession();
        await session.update({ state });
        const url = new URL("https://discord.com/oauth2/authorize");
        url.searchParams.set("client_id", DISCORD.clientId);
        url.searchParams.set("response_type", "code");
        url.searchParams.set("scope", "identify");
        url.searchParams.set("redirect_uri", `${origin}${CALLBACK_PATH}`);
        url.searchParams.set("state", state);
        url.searchParams.set("prompt", "consent");
        return new Response(null, { status: 302, headers: { Location: url.toString(), "Cache-Control": "no-store" } });
      },
    },
  },
});
