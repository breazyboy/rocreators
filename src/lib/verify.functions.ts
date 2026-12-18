import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  cancelChallenge,
  endVerifySession,
  getVerifyState,
  linkAccount,
  restoreRoles,
  startChallenge,
} from "./verify.server";

// These identify the caller by the Discord login kept in the verification
// session cookie, which is only ever set by the Discord callback.
export const getVerifyStateFn = createServerFn({ method: "GET" }).handler(async () => getVerifyState());

export const startChallengeFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ roblox: z.string().trim().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => startChallenge(data.roblox));

export const cancelChallengeFn = createServerFn({ method: "POST" }).handler(async () => cancelChallenge());

export const linkAccountFn = createServerFn({ method: "POST" }).handler(async () => linkAccount());

export const restoreRolesFn = createServerFn({ method: "POST" }).handler(async () => restoreRoles());

export const signOutDiscordFn = createServerFn({ method: "POST" }).handler(async () => {
  await endVerifySession();
  return { ok: true as const };
});
