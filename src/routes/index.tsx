import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, Images, Trophy, UsersRound } from "lucide-react";
import logo from "@/assets/rocreators-logo.png.asset.json";
import { CornerBlobs } from "@/components/site/CornerBlobs";
import { DiscordButton } from "@/components/site/DiscordButton";
import { PortfolioCardView } from "@/components/site/PortfolioCardView";
import { SpecialtyMarquee } from "@/components/site/SpecialtyMarquee";
import { WaveBackdrop } from "@/components/site/WaveBackdrop";
import { Button } from "@/components/ui/button";
import { TESTIMONIALS } from "@/content/testimonials";
import { homeQuery } from "@/lib/portfolio-queries";
import { SITE } from "@/lib/site";

const TITLE = `${SITE.name} — ${SITE.tagline}`;

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: SITE.description },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: SITE.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery()),
  component: Index,
});

// Each quote sits a little lower than the one before it on wide screens.
const STAGGER = ["", "lg:mt-12", "lg:mt-24"] as const;

const PILLARS = [
  {
    icon: Images,
    title: "Showcase your work",
    body: "Build a portfolio with your games, past projects, skills and links, and share one page instead of ten screenshots.",
    to: "/dashboard",
    cta: "Create a portfolio",
  },
  {
    icon: UsersRound,
    title: "Find talented developers",
    body: "Browse creators by specialty, from scripters and builders to VFX artists and sound designers.",
    to: "/portfolios",
    cta: "Browse portfolios",
  },
  {
    icon: BriefcaseBusiness,
    title: "Discover opportunities",
    body: "Hiring posts, commissions, collaborations and game jams all pass through the community every week.",
    to: "/community",
    cta: "See the community",
  },
  {
    icon: Trophy,
    title: "Grow alongside others",
    body: "Earn your place on the leaderboard as your portfolio grows, and learn from people a step ahead of you.",
    to: "/leaderboard",
    cta: "View the leaderboard",
  },
] as const;

function Index() {
  const { data } = useSuspenseQuery(homeQuery());
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <WaveBackdrop className="-z-20" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-20 h-1/3 bg-linear-to-b from-transparent to-background"
        />
        <CornerBlobs />
        <div className="shell flex flex-col items-center pt-36 pb-24 text-center sm:pt-44 sm:pb-32">
          <img
            src={logo.url}
            alt=""
            width={900}
            height={155}
            fetchPriority="high"
            className="rise h-auto w-64 sm:w-96 lg:w-[30rem]"
          />
          {data.members !== null ? (
            <p className="rise mt-8 text-sm font-bold text-muted-foreground" style={{ animationDelay: "60ms" }}>
              <span className="font-extrabold text-foreground">{data.members.toLocaleString("en-US")}</span>{" "}
              members
            </p>
          ) : null}
          <h1
            className="display rise mt-6 max-w-4xl text-5xl sm:text-7xl lg:text-8xl"
            style={{ animationDelay: "100ms" }}
          >
            A place for
            <br />
            Roblox developers.
          </h1>
          <p
            className="rise mt-7 max-w-2xl text-lg font-semibold text-muted-foreground sm:text-xl"
            style={{ animationDelay: "160ms" }}
          >
            Connect with creators, showcase your work, discover opportunities, find talented
            developers, and grow alongside the {SITE.name} community.
          </p>
          <div
            className="rise mt-9 flex flex-wrap justify-center gap-3"
            style={{ animationDelay: "220ms" }}
          >
            <DiscordButton size="lg" />
            <Button asChild variant="outline" size="lg">
              <Link to="/community">
                Explore Community <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SpecialtyMarquee />

      <section className="relative isolate overflow-hidden">
        <WaveBackdrop flip className="-z-10 opacity-35" />
        <div className="shell py-24 sm:py-32">
          <div className="reveal text-center">
            <h2 className="display text-5xl sm:text-6xl">Why people stay.</h2>
            <p className="mt-5 text-lg font-semibold text-muted-foreground">
              A few things members have actually said.
            </p>
          </div>
          <ul className="mt-16 grid gap-10 lg:grid-cols-3 lg:items-start lg:gap-6">
            {TESTIMONIALS.map((t, i) => (
              <li key={t.name} className={`reveal ${STAGGER[i % STAGGER.length] ?? ""}`}>
                <figure className="border-t border-border pt-8">
                  <blockquote className="display text-xl leading-snug sm:text-2xl">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-6">
                    <span className="inline-block rounded-md bg-primary/12 px-2 py-0.5 text-sm font-bold text-primary">
                      @{t.name}
                    </span>
                    <span className="mt-2 block text-sm font-extrabold text-muted-foreground">
                      {t.role}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {data.featured.length > 0 ? (
        <section className="border-t border-border">
          <div className="shell py-24 sm:py-28">
            <div className="reveal flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="display text-4xl sm:text-5xl">Featured creators.</h2>
                <p className="mt-4 text-lg font-semibold text-muted-foreground">
                  Portfolios our staff think you should see.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link to="/portfolios">
                  All portfolios <ArrowRight />
                </Link>
              </Button>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.featured.map((p) => (
                <li key={p.handle} className="reveal">
                  <PortfolioCardView portfolio={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="border-t border-border bg-card/30">
        <div className="shell py-24 sm:py-32">
          <div className="reveal max-w-3xl">
            <h2 className="display text-5xl sm:text-7xl">
              What is <span className="text-primary">{SITE.name}?</span>
            </h2>
            <p className="mt-6 text-lg font-semibold text-muted-foreground sm:text-xl">
              {SITE.name} is a community of people who make things on Roblox. Some of us ship
              full games, some are placing their first part. Everyone is here to share what
              they are working on, get honest feedback and find the people to build it with.
            </p>
          </div>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2">
            {PILLARS.map((p) => (
              <li key={p.title} className="reveal">
                <Link
                  to={p.to}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-card/70 p-7 transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60 sm:p-8"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary/12 text-primary">
                    <p.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="display mt-6 text-2xl sm:text-3xl">{p.title}</h3>
                  <p className="mt-3 font-semibold text-muted-foreground">{p.body}</p>
                  <span className="mt-auto flex items-center gap-2 pt-6 font-extrabold text-primary">
                    {p.cta}
                    <ArrowRight
                      className="size-4 transition duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative isolate overflow-hidden border-t border-border">
        <WaveBackdrop flip className="-z-10 opacity-80" />
        <div className="shell reveal py-28 text-center sm:py-36">
          <h2 className="display mx-auto max-w-3xl text-5xl sm:text-7xl">Come build with us.</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg font-semibold text-muted-foreground">
            Join the Discord to meet the community, then put your work where people can find it.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <DiscordButton size="lg" />
            <Button asChild variant="outline" size="lg">
              <Link to="/dashboard">Create your portfolio</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
