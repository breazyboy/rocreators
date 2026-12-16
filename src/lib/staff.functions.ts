import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { HANDLE_PATTERN, moderationInputSchema, staffMemberInputSchema } from "./portfolio-schema";
import { publicDb } from "./portfolios.server";
import {
  deleteStaffMember,
  getAccess,
  getStanding,
  liftBan,
  listForModeration,
  listStaffAccess,
  listStaffMembers,
  moderate,
  moveStaffMember,
  requireStaff,
  saveStaffMember,
  setStaffAccess,
} from "./staff.server";

export const listStaffFn = createServerFn({ method: "GET" }).handler(async () => listStaffMembers(publicDb()));

export const getMyAccessFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getAccess(context.supabase, context.userId));

export const getMyStandingFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => getStanding(context.supabase, context.userId));

// Every function below checks the caller's role first; the page guard is only for show.
export const listForModerationFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ q: z.string().max(80) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireStaff(context.supabase, context.userId);
    return listForModeration(data.q);
  });

export const moderateFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => moderationInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    const access = await requireStaff(context.supabase, context.userId);
    return moderate(context.userId, access, data);
  });

export const liftBanFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireStaff(context.supabase, context.userId);
    return liftBan(context.userId, data.userId);
  });

export const saveStaffMemberFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => staffMemberInputSchema.parse(d))
  .handler(async ({ data, context }) => {
    await requireStaff(context.supabase, context.userId);
    return saveStaffMember(data);
  });

export const deleteStaffMemberFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireStaff(context.supabase, context.userId);
    return deleteStaffMember(data.id);
  });

export const moveStaffMemberFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), direction: z.enum(["up", "down"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireStaff(context.supabase, context.userId);
    return moveStaffMember(data.id, data.direction);
  });

export const listStaffAccessFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const access = await requireStaff(context.supabase, context.userId);
    if (!access.owner) throw new Error("Forbidden: owner only");
    return listStaffAccess();
  });

export const setStaffAccessFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ handle: z.string().trim().toLowerCase().regex(HANDLE_PATTERN), grant: z.boolean() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const access = await requireStaff(context.supabase, context.userId);
    if (!access.owner) throw new Error("Forbidden: owner only");
    return setStaffAccess(data.handle, data.grant);
  });
