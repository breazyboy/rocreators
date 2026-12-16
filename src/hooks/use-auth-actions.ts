import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable-client";
import { SITE } from "@/lib/site";

type AuthResult = { error?: unknown };

function messageOf(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message || fallback;
  }
  return fallback;
}

/** Sign-in, sign-up, sign-out and account controls; call each straight from a click handler. */
export function useAuthActions() {
  const router = useRouter();

  const finish = async (pending: Promise<AuthResult>, fallback: string, then?: () => void) => {
    const { error } = await pending;
    if (error) {
      toast.error(messageOf(error, fallback));
      return;
    }
    await router.invalidate();
    then?.();
  };

  const options = { callbackURL: "/dashboard", errorCallbackURL: "/login", locale: SITE.locale };
  const toDashboard = () => void router.navigate({ to: "/dashboard" });

  return {
    signIn: () => void finish(lovable.auth.signIn(options), "Sign-in did not complete.", toDashboard),
    signUp: () => void finish(lovable.auth.signUp(options), "Sign-up did not complete.", toDashboard),
    signOut: () => void finish(lovable.auth.signOut({ callbackURL: "/" }), "Sign-out did not complete."),
    openAccount: () => {
      const { error } = lovable.auth.openAccount({ locale: SITE.locale });
      if (error) toast.error(messageOf(error, "The account page could not be opened."));
    },
  };
}
