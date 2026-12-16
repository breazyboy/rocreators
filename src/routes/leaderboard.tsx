import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { MemberAvatar } from "@/components/site/MemberAvatar";
import { PageHero } from "@/components/site/PageHero";
import { Button } from "@/components/ui/button";
import { leaderboardQuery } from "@/lib/portfolio-queries";
import type { LeaderboardRow } from "@/lib/portfolio-schema";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = `Leaderboard — ${SITE.name}`;
const DESCRIPTION = `See which ${SITE.name} members have contributed the most work to the community.`;

export const Route = createFileRoute("/leaderboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(leaderboardQuery()),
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
  errorComponent: LeaderboardError,
  notFoundComponent: () => (
    <div className="shell py-40 text-center font-semibold text-muted-foreground">Nothing here.</div>
  ),
  component: LeaderboardPage,
});

function LeaderboardError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell py-48 text-center">
      <h1 className="display text-4xl">The leaderboard didn't load</h1>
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

const POINT_RULES = [
  { label: "Publishing a portfolio", points: "100" },
  { label: "Each project you add (up to 12)", points: "50" },
  { label: "Each skill you list (up to 10)", points: "10" },
  { label: "A written bio", points: "40" },
  { label: "Written experience", points: "40" },
  { label: "A profile picture", points: "30" },
  { label: "At least one contact link", points: "20" },
];

const fmt = new Intl.NumberFormat("en-US");

function Podium({ row }: { row: LeaderboardRow }) {
  return (
    <Link
      to="/portfolios/$handle"
      params={{ handle: row.handle }}
      className={cn(
        "flex h-full flex-col rounded-3xl border bg-card/70 p-6 transition duration-200 hover:-translate-y-1 hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60 sm:p-7",
        row.rank === 1 ? "border-primary/70" : "border-border hover:border-primary/50",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={cn("display text-5xl", row.rank === 1 ? "text-primary" : "text-muted-foreground")}>
          #{row.rank}
        </span>
        <MemberAvatar name={row.display_name} src={row.avatar_url} className="size-16 text-2xl" />
      </div>
      <h3 className="display mt-6 line-clamp-2 text-2xl break-words">{row.display_name}</h3>
      <p className="truncate text-sm font-bold text-muted-foreground">@{row.handle}</p>
      <p className="mt-auto pt-6 font-extrabold">
        {fmt.format(row.points)} <span className="text-muted-foreground">points</span>
        <span className="mx-2 text-muted-foreground">/</span>
        {row.project_count}{" "}
        <span className="text-muted-foreground">{row.project_count === 1 ? "project" : "projects"}</span>
      </p>
    </Link>
  );
}

function LeaderboardPage() {
  const { data } = useSuspenseQuery(leaderboardQuery());
  const top = data.rows.slice(0, 3);
  const rest = data.rows.slice(3);
  const best = data.rows[0]?.points ?? 1;

  return (
    <>
      <PageHero
        title="Leaderboard"
        description={`See who has put the most work in front of the ${SITE.name} community.`}
      >
        {data.total > 0 ? (
          <p className="font-extrabold text-muted-foreground">
            {fmt.format(data.total)} {data.total === 1 ? "member is" : "members are"} ranked.
          </p>
        ) : null}
      </PageHero>

      <div className="shell grid gap-12 pb-28 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <section aria-labelledby="top-members">
          <h2 id="top-members" className="display text-3xl sm:text-4xl">
            Top members
          </h2>
          {data.rows.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
              <h3 className="display text-3xl">The board is wide open.</h3>
              <p className="mx-auto mt-3 max-w-md font-semibold text-muted-foreground">
                Nobody is ranked yet. Publish a portfolio and you'll take the first spot.
              </p>
              <Button asChild className="mt-7">
                <Link to="/dashboard">Create your portfolio</Link>
              </Button>
            </div>
          ) : (
            <>
              <ol className="mt-6 grid gap-5 md:grid-cols-3">
                {top.map((row) => (
                  <li key={row.handle}>
                    <Podium row={row} />
                  </li>
                ))}
              </ol>
              {rest.length > 0 ? (
                <ol start={4} className="mt-5 grid gap-2">
                  {rest.map((row) => (
                    <li key={row.handle}>
                      <Link
                        to="/portfolios/$handle"
                        params={{ handle: row.handle }}
                        className="grid grid-cols-[2.5rem_auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card/70 px-4 py-3 transition duration-200 hover:border-primary/50 hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60"
                      >
                        <span className="display text-xl text-muted-foreground">
                          {String(row.rank).padStart(2, "0")}
                        </span>
                        <MemberAvatar name={row.display_name} src={row.avatar_url} className="size-11" />
                        <div className="min-w-0">
                          <p className="truncate font-extrabold">{row.display_name}</p>
                          <div
                            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${Math.max(4, Math.round((row.points / best) * 100))}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-right text-sm font-extrabold">
                          {fmt.format(row.points)}
                          <span className="block text-xs text-muted-foreground">points</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : null}
            </>
          )}
        </section>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <section className="rounded-3xl border border-border bg-card/70 p-6">
            <h2 className="display text-xl">How points work</h2>
            <p className="mt-2 text-sm font-semibold text-muted-foreground">
              Points come from the work you share in your portfolio.
            </p>
            <ul className="mt-5 grid gap-3">
              {POINT_RULES.map((r) => (
                <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 text-sm font-bold">
                  <span>{r.label}</span>
                  <span className="text-primary">+{r.points}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
