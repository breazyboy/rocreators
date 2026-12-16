import { createFileRoute, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { WaveBackdrop } from "@/components/site/WaveBackdrop";
import { useAuthActions } from "@/hooks/use-auth-actions";
import { SITE } from "@/lib/site";

const TITLE = `Log in — ${SITE.name}`;
const DESCRIPTION = `Log in or create a ${SITE.name} account to publish your developer portfolio.`;

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description.slice(0, 300) } : {}),
    };
  },
  beforeLoad: ({ context }) => {
    if (context.session) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const auth = useAuthActions();
  const failed = Boolean(search.error);

  return (
    <section className="relative isolate flex min-h-[46rem] items-center overflow-hidden">
      <WaveBackdrop className="-z-10 opacity-70" />
      <div className="shell pt-40 pb-24">
        <div className="rise mx-auto max-w-md rounded-3xl border border-border bg-card/90 p-8 backdrop-blur-xl sm:p-10">
          <h1 className="display text-4xl sm:text-5xl">Welcome in.</h1>
          <p className="mt-4 font-semibold text-muted-foreground">
            Log in to manage your portfolio, or create an account to publish your first one.
          </p>
          {failed ? (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-destructive/50 bg-destructive/10 p-4 font-semibold"
            >
              <p className="font-extrabold">Sign-in did not complete.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {search.error === "access_denied"
                  ? "This account isn't allowed to sign in here."
                  : (search.error_description ?? "Please try again.")}
              </p>
            </div>
          ) : null}
          <div className="mt-8 grid gap-3">
            <Button size="lg" onClick={auth.signIn}>
              {failed ? "Try again" : "Log in"}
            </Button>
            <Button size="lg" variant="outline" onClick={auth.signUp}>
              Create account
            </Button>
          </div>
          <p className="mt-6 text-sm font-semibold text-muted-foreground">
            You'll choose how to sign in on the next screen: Google, or a code sent to your email.
          </p>
        </div>
      </div>
    </section>
  );
}
