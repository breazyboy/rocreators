import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  MEDIA_PREFIX,
  PAGE_SIZE,
  parseSocials,
  type LeaderboardRow,
  type PortfolioCard,
  type PortfolioDetail,
  type Project,
} from "./portfolio-schema";

type Db = SupabaseClient<Database>;

const CARD_COLUMNS =
  "handle, display_name, headline, avatar_url, specialties, skills, location, open_to_work" as const;
const DETAIL_COLUMNS =
  "id, handle, display_name, headline, avatar_url, specialties, skills, location, open_to_work, bio, experience, socials, published, created_at" as const;
const PROJECT_COLUMNS = "id, title, description, role, link_url, image_url, video_url" as const;

/** Signed-out reads: RLS only lets this client see published portfolios. */
export function publicDb(): Db {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Keeps a search term from breaking out of the filter expression. */
function safeTerm(q: string): string {
  return q.replace(/[^\p{L}\p{N} _.-]/gu, " ").trim().slice(0, 60);
}

export async function listPortfolios(db: Db, opts: { q: string; specialty: string; page: number }) {
  const page = Math.max(1, Math.min(500, Math.floor(opts.page)));
  let query = db
    .from("portfolios")
    .select(CARD_COLUMNS, { count: "exact" })
    .eq("published", true);
  if (opts.specialty) query = query.contains("specialties", [opts.specialty]);
  const term = safeTerm(opts.q);
  if (term) {
    const like = `%${term.replace(/[%_]/g, "")}%`;
    query = query.or(`display_name.ilike.${like},headline.ilike.${like},handle.ilike.${like}`);
  }
  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error("Could not load portfolios");
  return { items: (data ?? []) as PortfolioCard[], total: count ?? 0, page, pageSize: PAGE_SIZE };
}

async function loadProjects(db: Db, portfolioId: string): Promise<Project[]> {
  const { data, error } = await db
    .from("portfolio_projects")
    .select(PROJECT_COLUMNS)
    .eq("portfolio_id", portfolioId)
    .order("position")
    .order("created_at")
    .limit(100);
  if (error) throw new Error("Could not load projects");
  return data ?? [];
}

export async function getPortfolioBy(
  db: Db,
  column: "handle" | "user_id",
  value: string,
): Promise<PortfolioDetail | null> {
  const { data, error } = await db.from("portfolios").select(DETAIL_COLUMNS).eq(column, value).maybeSingle();
  if (error) throw new Error("Could not load the portfolio");
  if (!data) return null;
  const { id, socials, ...rest } = data;
  return { ...rest, socials: parseSocials(socials), projects: await loadProjects(db, id) };
}

export async function getLeaderboard(db: Db): Promise<{ rows: LeaderboardRow[]; total: number }> {
  const { data, error, count } = await db
    .from("leaderboard")
    .select("handle, display_name, headline, avatar_url, specialties, project_count, points", { count: "exact" })
    .order("points", { ascending: false })
    .order("created_at")
    .order("id")
    .range(0, 99);
  if (error) throw new Error("Could not load the leaderboard");
  const rows = (data ?? []).map((r, i) => ({
    rank: i + 1,
    handle: r.handle ?? "",
    display_name: r.display_name ?? "",
    headline: r.headline ?? "",
    avatar_url: r.avatar_url,
    specialties: r.specialties ?? [],
    project_count: r.project_count ?? 0,
    points: r.points ?? 0,
  }));
  return { rows, total: count ?? rows.length };
}

export async function getCommunitySnapshot(db: Db) {
  const [creators, projects, newest] = await Promise.all([
    db.from("portfolios").select("id", { count: "exact", head: true }).eq("published", true),
    db.from("portfolio_projects").select("id", { count: "exact", head: true }),
    db
      .from("portfolios")
      .select(CARD_COLUMNS)
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id")
      .limit(6),
  ]);
  if (creators.error || projects.error || newest.error) throw new Error("Could not load community data");
  return {
    creators: creators.count ?? 0,
    projects: projects.count ?? 0,
    newest: (newest.data ?? []) as PortfolioCard[],
  };
}

/** Portfolios staff picked for the home page. */
export async function getFeatured(db: Db): Promise<PortfolioCard[]> {
  const { data, error } = await db
    .from("portfolios")
    .select(CARD_COLUMNS)
    .eq("published", true)
    .eq("featured", true)
    .order("updated_at", { ascending: false })
    .order("id")
    .limit(6);
  if (error) throw new Error("Could not load featured creators");
  return (data ?? []) as PortfolioCard[];
}

const BUCKET = "portfolio-media";

function mediaPath(url: string | null | undefined, userId: string): string | null {
  if (!url || !url.startsWith(`${MEDIA_PREFIX}${userId}/`)) return null;
  return url.slice(MEDIA_PREFIX.length);
}

/** Best effort: pictures a member no longer uses are deleted so they don't pile up. */
export async function removeMedia(db: Db, userId: string, urls: (string | null | undefined)[]) {
  const paths = urls.map((u) => mediaPath(u, userId)).filter((path): path is string => path !== null);
  if (paths.length === 0) return;
  const { error } = await db.storage.from(BUCKET).remove(paths);
  if (error) console.error("Could not remove unused media", error.message);
}

/** Empties a member's whole picture folder, used when they delete their portfolio. */
export async function removeAllMedia(db: Db, userId: string) {
  const { data, error } = await db.storage.from(BUCKET).list(userId, { limit: 1000 });
  if (error) {
    console.error("Could not list media to remove", error.message);
    return;
  }
  const paths = (data ?? []).map((file) => `${userId}/${file.name}`);
  if (paths.length === 0) return;
  const removed = await db.storage.from(BUCKET).remove(paths);
  if (removed.error) console.error("Could not remove media", removed.error.message);
}
