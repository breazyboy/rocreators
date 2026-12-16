import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  CalendarDays,
  Handshake,
  MessagesSquare,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DiscordButton } from "@/components/site/DiscordButton";
import { PageHero } from "@/components/site/PageHero";
import { PortfolioCardView } from "@/components/site/PortfolioCardView";
import { Button } from "@/components/ui/button";
import { communityQuery } from "@/lib/portfolio-queries";
import { SITE } from "@/lib/site";

const TITLE = `Community — ${SITE.name}`;
const DESCRIPTION = `What happens inside ${SITE.name}: feedback, game jams, hiring and for-hire posts, collaborations and a place to show your work.`;

export const Route = createFileRoute("/community")({
  loader: ({ context }) => context.queryClient.ensureQueryData(communityQuery()),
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
  errorComponent: CommunityError,
  notFoundComponent: () => (
    <div className="shell py-40 text-center font-semibold text-muted-foreground">Nothing here.</div>
  ),
  component: CommunityPage,
});

function CommunityError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell py-48 text-center">
      <h1 className="display text-4xl">This page didn't load</h1>
      <p className="mt-3 font-semibold text-muted-foreground">Something went wrong on our end.</p>
      <Button
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const ACTIVITIES = [
  {
    icon: MessagesSquare,
    title: "Feedback that helps",
    body: "Post a build, a script or a UI mock-up and get notes from people who do the same work.",
  },
  {
    icon: CalendarDays,
    title: "Game jams and events",
    body: "Short, themed jams and showcases give you a reason to finish something and a team to finish it with.",
  },
  {
    icon: Sparkles,
    title: "Showcases",
    body: "Share work in progress and finished games, and see what everyone else is making this week.",
  },
  {
    icon: ShieldCheck,
    title: "A safer place to trade",
    body: "Staff review hiring posts and look into scam reports, so you can focus on the work.",
  },
] as const;

const OPPORTUNITIES = [
  {
    icon: BriefcaseBusiness,
    title: "Hiring",
    body: "Studios and solo developers post paid roles, from one-off commissions to long-term positions.",
  },
  {
    icon: Search,
    title: "For hire",
    body: "Put your portfolio in front of people looking for exactly your specialty.",
  },
  {
    icon: Handshake,
    title: "Collaborations",
    body: "Find a scripter for your map, a builder for your systems, or a whole team for a new idea.",
  },
  {
    icon: Rocket,
    title: "Launch support",
    body: "Recruit testers before release and share your game with the community when it ships.",
  },
] as const;

const fmt = new Intl.NumberFormat("en-US");

function CommunityPage() {
  const { data } = useSuspenseQuery(communityQuery());

  return (
    <>
      <PageHero
        title="Community"
        description={`${SITE.name} is where Roblox developers meet, share what they're making and find people to build with.`}
      >
        <div className="flex flex-wrap gap-3">
          <DiscordButton size="lg" />
          <Button asChild variant="outline" size="lg">
            <Link to="/portfolios">Browse portfolios</Link>
          </Button>
        </div>
      </PageHero>

      {data.creators > 0 ? (
        <section aria-label="Community in numbers" className="shell pb-20">
          <dl className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-border bg-card/70 p-7">
              <dd className="display text-6xl text-primary">{fmt.format(data.creators)}</dd>
              <dt className="mt-2 font-extrabold text-muted-foreground">
                {data.creators === 1 ? "published portfolio" : "published portfolios"}
              </dt>
            </div>
            <div className="rounded-3xl border border-border bg-card/70 p-7">
              <dd className="display text-6xl text-primary">{fmt.format(data.projects)}</dd>
              <dt className="mt-2 font-extrabold text-muted-foreground">
                {data.projects === 1 ? "project shared" : "projects shared"}
              </dt>
            </div>
          </dl>
        </section>
      ) : null}

      <section className="shell pb-24">
        <h2 className="display reveal text-4xl sm:text-6xl">
          What goes on <span className="text-primary">in here.</span>
        </h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {ACTIVITIES.map((a) => (
            <li key={a.title} className="reveal rounded-3xl border border-border bg-card/70 p-7">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary/12 text-primary">
                <a.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="display mt-5 text-2xl">{a.title}</h3>
              <p className="mt-2 font-semibold text-muted-foreground">{a.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-border bg-card/30">
        <div className="shell grid gap-10 py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="reveal lg:sticky lg:top-28 lg:self-start">
            <h2 className="display text-4xl sm:text-6xl">
              Find your next <span className="text-primary">opportunity.</span>
            </h2>
            <p className="mt-5 text-lg font-semibold text-muted-foreground">
              Work finds people who show their work. Hiring happens in the Discord, and your
              portfolio here is the link you send.
            </p>
            <Button asChild className="mt-7" size="lg">
              <Link to="/dashboard">Create your portfolio</Link>
            </Button>
          </div>
          <ul className="grid gap-4">
            {OPPORTUNITIES.map((o) => (
              <li
                key={o.title}
                className="reveal grid grid-cols-[auto_minmax(0,1fr)] gap-5 rounded-3xl border border-border bg-card/70 p-6"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/12 text-primary">
                  <o.icon className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="display text-2xl">{o.title}</h3>
                  <p className="mt-1 font-semibold text-muted-foreground">{o.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {data.newest.length > 0 ? (
        <section className="shell py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-4xl sm:text-6xl">Newest creators</h2>
            <Button asChild variant="outline">
              <Link to="/portfolios">See everyone</Link>
            </Button>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.newest.map((p) => (
              <li key={p.handle}>
                <PortfolioCardView portfolio={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="shell reveal py-24 text-center">
        <h2 className="display mx-auto max-w-3xl text-4xl sm:text-6xl">
          The conversation is already going.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg font-semibold text-muted-foreground">
          Say hello, post what you're working on and meet the people behind the portfolios.
        </p>
        <div className="mt-8 flex justify-center">
          <DiscordButton size="lg" />
        </div>
      </section>
    </>
  );
}
