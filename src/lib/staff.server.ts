import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import type {
  BanRow,
  MemberStanding,
  ModerationAction,
  StaffMemberInput,
  StaffMemberRow,
  StaffPortfolioRow,
} from "./portfolio-schema";
import { removeAllMedia } from "./portfolios.server";

type Db = SupabaseClient<Database>;
export type Access = { staff: boolean; owner: boolean };
export type StaffResult = { ok: true } | { ok: false; error: string };

const FAILED: StaffResult = { ok: false, error: "That didn't go through. Please try again." };

/** Asked with the caller's own session, so nobody can claim a role they don't hold. */
export async function getAccess(db: Db, userId: string): Promise<Access> {
  const [owner, staff] = await Promise.all([
    db.rpc("has_role", { _user_id: userId, _role: "owner" }),
    db.rpc("has_role", { _user_id: userId, _role: "staff" }),
  ]);
  if (owner.error || staff.error) throw new Error("Could not check staff access");
  return { owner: owner.data === true, staff: owner.data === true || staff.data === true };
}

export async function requireStaff(db: Db, userId: string): Promise<Access> {
  const access = await getAccess(db, userId);
  if (!access.staff) throw new Error("Forbidden: staff only");
  return access;
}

export async function listStaffMembers(db: Db): Promise<StaffMemberRow[]> {
  const { data, error } = await db
    .from("staff_members")
    .select("id, department, name, title, handle")
    .order("position")
    .order("created_at")
    .order("id")
    .limit(500);
  if (error) throw new Error("Could not load the staff list");
  return data ?? [];
}

export async function getStanding(db: Db, userId: string): Promise<MemberStanding> {
  const [portfolio, ban, notices] = await Promise.all([
    db.from("portfolios").select("staff_hidden").eq("user_id", userId).maybeSingle(),
    db.from("member_bans").select("reason").eq("user_id", userId).maybeSingle(),
    db
      .from("moderation_actions")
      .select("id, action, reason, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  if (portfolio.error || ban.error || notices.error) throw new Error("Could not load notices");
  return {
    hidden: portfolio.data?.staff_hidden === true,
    banned: ban.data ? { reason: ban.data.reason } : null,
    notices: notices.data ?? [],
  };
}

async function rolesFor(userIds: string[]): Promise<Map<string, "owner" | "staff">> {
  const roles = new Map<string, "owner" | "staff">();
  if (userIds.length === 0) return roles;
  const { data, error } = await supabaseAdmin.from("user_roles").select("user_id, role").in("user_id", userIds);
  if (error) throw new Error("Could not load roles");
  for (const row of data ?? []) {
    if (row.role === "owner" || !roles.has(row.user_id)) roles.set(row.user_id, row.role);
  }
  return roles;
}

export async function listForModeration(q: string): Promise<{ portfolios: StaffPortfolioRow[]; bans: BanRow[] }> {
  let query = supabaseAdmin
    .from("portfolios")
    .select("user_id, handle, display_name, published, staff_hidden, featured, created_at");
  const term = q.replace(/[^\p{L}\p{N} _.-]/gu, " ").trim().slice(0, 60).replace(/[%_]/g, "");
  if (term) query = query.or(`display_name.ilike.%${term}%,handle.ilike.%${term}%`);
  const { data, error } = await query.order("created_at", { ascending: false }).order("id").limit(50);
  if (error) throw new Error("Could not load portfolios");
  const rows = data ?? [];

  const bansResult = await supabaseAdmin
    .from("member_bans")
    .select("user_id, reason, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (bansResult.error) throw new Error("Could not load bans");
  const banRows = bansResult.data ?? [];
  const banned = new Set(banRows.map((b) => b.user_id));

  // A banned member may have no portfolio left, so their handle comes from the staff log.
  const handles = new Map<string, string>();
  if (banRows.length > 0) {
    const log = await supabaseAdmin
      .from("moderation_actions")
      .select("user_id, handle, created_at")
      .in("user_id", [...banned])
      .order("created_at", { ascending: false })
      .limit(1000);
    for (const entry of log.data ?? []) {
      if (entry.handle && !handles.has(entry.user_id)) handles.set(entry.user_id, entry.handle);
    }
  }

  const roles = await rolesFor(rows.map((r) => r.user_id));
  return {
    portfolios: rows.map((r) => ({
      handle: r.handle,
      display_name: r.display_name,
      published: r.published,
      staff_hidden: r.staff_hidden,
      featured: r.featured,
      banned: banned.has(r.user_id),
      role: roles.get(r.user_id) ?? null,
      created_at: r.created_at,
    })),
    bans: banRows.map((b) => ({
      user_id: b.user_id,
      handle: handles.get(b.user_id) ?? "",
      reason: b.reason,
      created_at: b.created_at,
    })),
  };
}

async function logAction(userId: string, handle: string, action: string, reason: string, staffUserId: string) {
  const { error } = await supabaseAdmin
    .from("moderation_actions")
    .insert({ user_id: userId, handle, action, reason, staff_user_id: staffUserId });
  if (error) console.error("Could not record the staff action", error.message);
}

export async function moderate(
  staffUserId: string,
  access: Access,
  input: { handle: string; action: ModerationAction; reason: string },
): Promise<StaffResult> {
  const { data: target, error } = await supabaseAdmin
    .from("portfolios")
    .select("id, user_id, handle, published, staff_hidden")
    .eq("handle", input.handle)
    .maybeSingle();
  if (error) return FAILED;
  if (!target) return { ok: false, error: "That portfolio no longer exists." };

  const restricts = input.action !== "feature" && input.action !== "unfeature" && input.action !== "restore";
  if (restricts) {
    const role = (await rolesFor([target.user_id])).get(target.user_id);
    if (role === "owner") return { ok: false, error: "The owner's portfolio can't be moderated." };
    if (role === "staff" && !access.owner) {
      return { ok: false, error: "Only the owner can act on a staff member's portfolio." };
    }
  }

  const portfolios = supabaseAdmin.from("portfolios");
  switch (input.action) {
    case "warn":
      break;
    case "hide": {
      const res = await portfolios.update({ staff_hidden: true, featured: false }).eq("id", target.id);
      if (res.error) return FAILED;
      break;
    }
    case "restore": {
      const ban = await supabaseAdmin.from("member_bans").select("user_id").eq("user_id", target.user_id).maybeSingle();
      if (ban.error) return FAILED;
      if (ban.data) return { ok: false, error: "This member is banned. Lift the ban to show their portfolio again." };
      const res = await portfolios.update({ staff_hidden: false }).eq("id", target.id);
      if (res.error) return FAILED;
      break;
    }
    case "delete": {
      const res = await portfolios.delete().eq("id", target.id);
      if (res.error) return FAILED;
      await removeAllMedia(supabaseAdmin, target.user_id);
      break;
    }
    case "ban": {
      const ban = await supabaseAdmin
        .from("member_bans")
        .upsert({ user_id: target.user_id, reason: input.reason, created_by: staffUserId }, { onConflict: "user_id" });
      if (ban.error) return FAILED;
      const res = await portfolios.update({ staff_hidden: true, featured: false }).eq("id", target.id);
      if (res.error) return FAILED;
      break;
    }
    case "feature": {
      if (!target.published || target.staff_hidden) {
        return { ok: false, error: "Only a published, visible portfolio can be featured." };
      }
      const res = await portfolios.update({ featured: true }).eq("id", target.id);
      return res.error ? FAILED : { ok: true };
    }
    case "unfeature": {
      const res = await portfolios.update({ featured: false }).eq("id", target.id);
      return res.error ? FAILED : { ok: true };
    }
  }
  await logAction(target.user_id, target.handle, input.action, input.reason, staffUserId);
  return { ok: true };
}

export async function liftBan(staffUserId: string, userId: string): Promise<StaffResult> {
  const { data, error } = await supabaseAdmin.from("member_bans").delete().eq("user_id", userId).select("user_id");
  if (error) return FAILED;
  if (!data?.length) return { ok: false, error: "That ban was already lifted." };
  const shown = await supabaseAdmin
    .from("portfolios")
    .update({ staff_hidden: false })
    .eq("user_id", userId)
    .select("handle");
  if (shown.error) return FAILED;
  const handle: unknown = shown.data?.[0]?.["handle"];
  await logAction(userId, typeof handle === "string" ? handle : "", "unban", "", staffUserId);
  return { ok: true };
}

export async function saveStaffMember(input: StaffMemberInput): Promise<StaffResult> {
  const fields = {
    department: input.department,
    name: input.name,
    title: input.title,
    handle: input.handle || null,
  };
  if (input.id) {
    const { error } = await supabaseAdmin.from("staff_members").update(fields).eq("id", input.id);
    return error ? FAILED : { ok: true };
  }
  const last = await supabaseAdmin
    .from("staff_members")
    .select("position")
    .eq("department", input.department)
    .order("position", { ascending: false })
    .limit(1);
  if (last.error) return FAILED;
  const position = (last.data?.[0]?.position ?? -1) + 1;
  const { error } = await supabaseAdmin.from("staff_members").insert({ ...fields, position });
  return error ? FAILED : { ok: true };
}

export async function deleteStaffMember(id: string): Promise<StaffResult> {
  const { error } = await supabaseAdmin.from("staff_members").delete().eq("id", id);
  return error ? FAILED : { ok: true };
}

/** Moves one person up or down inside their department. */
export async function moveStaffMember(id: string, direction: "up" | "down"): Promise<StaffResult> {
  const { data: row, error } = await supabaseAdmin.from("staff_members").select("department").eq("id", id).maybeSingle();
  if (error || !row) return FAILED;
  const list = await supabaseAdmin
    .from("staff_members")
    .select("id")
    .eq("department", row.department)
    .order("position")
    .order("created_at")
    .order("id");
  if (list.error) return FAILED;
  const ids = (list.data ?? []).map((r) => r.id);
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  const other = ids[to];
  if (from < 0 || other === undefined) return { ok: true };
  ids[to] = id;
  ids[from] = other;
  const results = await Promise.all(
    ids.map((rowId, position) => supabaseAdmin.from("staff_members").update({ position }).eq("id", rowId)),
  );
  return results.some((r) => r.error) ? FAILED : { ok: true };
}

export async function listStaffAccess(): Promise<{ handle: string; display_name: string; role: "owner" | "staff" }[]> {
  const { data, error } = await supabaseAdmin.from("user_roles").select("user_id, role").limit(200);
  if (error) throw new Error("Could not load staff access");
  const rows = data ?? [];
  if (rows.length === 0) return [];
  const names = await supabaseAdmin
    .from("portfolios")
    .select("user_id, handle, display_name")
    .in("user_id", rows.map((r) => r.user_id));
  if (names.error) throw new Error("Could not load staff access");
  const byUser = new Map((names.data ?? []).map((n) => [n.user_id, n]));
  return rows
    .map((r) => ({
      handle: byUser.get(r.user_id)?.handle ?? "",
      display_name: byUser.get(r.user_id)?.display_name ?? "Member without a portfolio",
      role: r.role,
    }))
    .sort((a, b) => (a.role === b.role ? a.handle.localeCompare(b.handle) : a.role === "owner" ? -1 : 1));
}

export async function setStaffAccess(handle: string, grant: boolean): Promise<StaffResult> {
  const { data: target, error } = await supabaseAdmin
    .from("portfolios")
    .select("user_id")
    .eq("handle", handle)
    .maybeSingle();
  if (error) return FAILED;
  if (!target) return { ok: false, error: "No portfolio uses that handle. The member needs a portfolio first." };
  if (grant) {
    const res = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: target.user_id, role: "staff" }, { onConflict: "user_id,role", ignoreDuplicates: true });
    return res.error ? FAILED : { ok: true };
  }
  const res = await supabaseAdmin.from("user_roles").delete().eq("user_id", target.user_id).eq("role", "staff");
  return res.error ? FAILED : { ok: true };
}
