<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Brand name, Discord invite and navigation live only in `src/lib/site.ts`. Why: a rename or new invite is one edit.
- Editorial copy the owner supplies (staff roster, testimonials, Premium perks) lives in `src/content/*`; member-created data lives in the database. Why: keeps owner-written copy apart from live data.
- Shared validation for forms and server functions lives in `src/lib/portfolio-schema.ts`. Why: one source for each rule; it is covered by `src/test/portfolio-schema.test.ts`.
- Signed-out reads use `publicDb()` in `src/lib/portfolios.server.ts` (publishable key, RLS decides); member writes go through `requireSupabaseAuth` server functions in `src/lib/portfolios.functions.ts`. Why: RLS stays the single access rule.
- Pictures go in the private `portfolio-media` bucket under `<user id>/`, are served only by `src/routes/api/media.$.ts`, and rows store `/api/media/...` paths; server functions accept a path only from the caller's own folder and delete pictures that are no longer referenced. Why: the workspace blocks public buckets, and members must not point at other people's or external files.
- Leaderboard points are computed only in the `leaderboard` database view; change the "How points work" list in `src/routes/leaderboard.tsx` in the same change. Why: the page must describe the real formula.
- A form that filters or searches must also work as a plain GET form (`name`, `method`, `action`), and default search values are stripped from the URL. Why: pressing Enter before scripts load must not drop the search, and addresses stay clean.
- The site is dark only: `<html class="dark">`, tokens in `:root` of `src/styles.css`, no light theme. Why: fixed design direction.
- Motion uses the CSS utilities `rise`, `reveal`, `scene`, `float-slow`, `marquee-track`, all switched off under reduced motion; no animation library. Why: subtle, server-render safe motion.
- Visually hidden text (`sr-only`) inside a scrolling box needs `relative` on that box. Why: otherwise it widens the page on phones.
- Sign-in goes through the Lovable Auth hosted pages via `src/hooks/use-auth-actions.ts`; `/login` is also the sign-in error page. Why: one place for sign-in behaviour.
