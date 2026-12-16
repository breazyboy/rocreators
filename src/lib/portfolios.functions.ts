import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  MAX_PROJECTS,
  compactSocials,
  isOwnMediaUrl,
  portfolioInputSchema,
  projectInputSchema,
} from "./portfolio-schema";
import { getDiscordMemberCount } from "./discord.server";
import { SITE } from "./site";
import {
  getCommunitySnapshot,
  getFeatured,
  getLeaderboard,
  getPortfolioBy,
  listPortfolios,
  publicDb,
  removeAllMedia,
  removeMedia,
} from "./portfolios.server";

type SaveResult = { ok: true } | { ok: false; error: string };

export const listPortfoliosFn = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ q: z.string().max(80), specialty: z.string().max(40), page: z.number().int() }).parse(d),
  )
  .handler(async ({ data }) => listPortfolios(publicDb(), data));

export const getPortfolioFn = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ handle: z.string().max(40) }).parse(d))
  .handler(async ({ data }) => getPortfolioBy(publicDb(), "handle", data.handle.toLowerCase()));

export const getLeaderboardFn = createServerFn({ method: "GET" }).handler(async () =>
  getLeaderboard(publicDb()),
);

export const getCommunitySnapshotFn = createServerFn({ method: "GET" }).handler(async () =>
  getCommunitySnapshot(publicDb()),
);

export const getHomeFn = createServerFn({ method: "GET" }).handler(async () => {
  const [members, featured] = await Promise.all([
    getDiscordMemberCount(SITE.discordUrl),
    getFeatured(publicDb()).catch((error) => {
      console.error(error);
      return [];
    }),
  ]);
  return { members, featured };
});

export const getMyPortfolioFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getPortfolioBy(context.supabase, "user_id", context.userId));

export const saveMyPortfolioFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => portfolioInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<SaveResult> => {
    if (!isOwnMediaUrl(data.avatar_url, context.userId)) {
      return { ok: false, error: "Upload your picture again and retry." };
    }
    const { data: previous } = await context.supabase
      .from("portfolios")
      .select("avatar_url")
      .eq("user_id", context.userId)
      .maybeSingle();
    const { error } = await context.supabase
      .from("portfolios")
      .upsert(
        { ...data, socials: compactSocials(data.socials), user_id: context.userId },
        { onConflict: "user_id" },
      );
    if (error) {
      if (error.code === "23505") return { ok: false, error: "That handle is already taken. Try another." };
      console.error("saveMyPortfolio failed", error);
      return { ok: false, error: "We couldn't save your portfolio. Please try again." };
    }
    if (previous?.avatar_url && previous.avatar_url !== data.avatar_url) {
      await removeMedia(context.supabase, context.userId, [previous.avatar_url]);
    }
    return { ok: true };
  });

export const saveProjectFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => projectInputSchema.parse(d))
  .handler(async ({ data, context }): Promise<SaveResult> => {
    const db = context.supabase;
    if (!isOwnMediaUrl(data.image_url, context.userId)) {
      return { ok: false, error: "Upload the image again and retry." };
    }
    const { data: portfolio, error: pErr } = await db
      .from("portfolios")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (pErr) return { ok: false, error: "We couldn't save the project. Please try again." };
    if (!portfolio) return { ok: false, error: "Save your portfolio details first, then add projects." };

    const fields = {
      title: data.title,
      description: data.description,
      role: data.role,
      link_url: data.link_url || null,
      video_url: data.video_url || null,
      image_url: data.image_url,
    };
    if (data.id) {
      const { data: before } = await db
        .from("portfolio_projects")
        .select("image_url")
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .maybeSingle();
      const { data: updated, error } = await db
        .from("portfolio_projects")
        .update(fields)
        .eq("id", data.id)
        .eq("user_id", context.userId)
        .select("id");
      if (error || !updated?.length) return { ok: false, error: "We couldn't save the project. Please try again." };
      if (before?.image_url && before.image_url !== data.image_url) {
        await removeMedia(db, context.userId, [before.image_url]);
      }
      return { ok: true };
    }
    const { count, error: cErr } = await db
      .from("portfolio_projects")
      .select("id", { count: "exact", head: true })
      .eq("portfolio_id", portfolio.id);
    if (cErr) return { ok: false, error: "We couldn't save the project. Please try again." };
    if ((count ?? 0) >= MAX_PROJECTS) {
      return { ok: false, error: `A portfolio can show up to ${MAX_PROJECTS} projects.` };
    }
    const { error } = await db
      .from("portfolio_projects")
      .insert({ ...fields, portfolio_id: portfolio.id, user_id: context.userId, position: count ?? 0 });
    if (error) {
      console.error("saveProject failed", error);
      return { ok: false, error: "We couldn't save the project. Please try again." };
    }
    return { ok: true };
  });

export const deleteProjectFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<SaveResult> => {
    const { data: removed, error } = await context.supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("image_url");
    if (error) return { ok: false, error: "We couldn't remove the project. Please try again." };
    await removeMedia(
      context.supabase,
      context.userId,
      (removed ?? []).map((row) => row.image_url),
    );
    return { ok: true };
  });

export const deleteMyPortfolioFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SaveResult> => {
    // Projects go with the portfolio (cascade); pictures are removed only once the rows are gone.
    const { error } = await context.supabase.from("portfolios").delete().eq("user_id", context.userId);
    if (error) {
      console.error("deleteMyPortfolio failed", error);
      return { ok: false, error: "We couldn't delete your portfolio. Please try again." };
    }
    await removeAllMedia(context.supabase, context.userId);
    return { ok: true };
  });
