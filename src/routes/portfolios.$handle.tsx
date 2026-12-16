import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  notFound,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Globe, MapPin, Play } from "lucide-react";
import { useState } from "react";
import { DiscordIcon } from "@/components/site/DiscordIcon";
import { MemberAvatar } from "@/components/site/MemberAvatar";
import { WaveBackdrop } from "@/components/site/WaveBackdrop";
import { Button } from "@/components/ui/button";
import { portfolioQuery } from "@/lib/portfolio-queries";
import { youtubeId, type Project, type Socials } from "@/lib/portfolio-schema";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/portfolios/$handle")({
  loader: async ({ context, params }) => {
    const portfolio = await context.queryClient.ensureQueryData(portfolioQuery(params.handle));
    if (!portfolio) throw notFound();
    return { displayName: portfolio.display_name, headline: portfolio.headline };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: `Portfolio — ${SITE.name}` }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.displayName} — ${SITE.name} portfolio`;
    const description =
      loaderData.headline || `${loaderData.displayName}'s Roblox developer portfolio on ${SITE.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: PortfolioError,
  notFoundComponent: PortfolioMissing,
  component: PortfolioPage,
});

function PortfolioMissing() {
  const { handle } = Route.useParams();
  return (
    <div className="shell py-48 text-center">
      <h1 className="display text-4xl sm:text-5xl">No portfolio at @{handle}</h1>
      <p className="mt-3 font-semibold text-muted-foreground">
        It may have been renamed, or it isn't published yet.
      </p>
      <Button asChild className="mt-7">
        <Link to="/portfolios">Browse portfolios</Link>
      </Button>
    </div>
  );
}

function PortfolioError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell py-48 text-center">
      <h1 className="display text-4xl">This portfolio didn't load</h1>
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

const SOCIAL_LABELS: { key: Exclude<keyof Socials, "discord">; label: string }[] = [
  { key: "roblox", label: "Roblox" },
  { key: "twitter", label: "X / Twitter" },
  { key: "youtube", label: "YouTube" },
  { key: "github", label: "GitHub" },
  { key: "website", label: "Website" },
];

function VideoEmbed({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={`${title} video`}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="aspect-video w-full rounded-2xl border border-border"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group grid aspect-video w-full place-items-center rounded-2xl border border-border bg-secondary/60 transition duration-200 hover:border-primary/50"
    >
      <span className="flex items-center gap-3 font-extrabold">
        <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground transition duration-200 group-hover:scale-110">
          <Play className="size-5 fill-current" aria-hidden="true" />
        </span>
        Play video
      </span>
    </button>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const video = youtubeId(project.video_url);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card/70">
      {project.image_url ? (
        <img
          src={project.image_url}
          alt={`${project.title} screenshot`}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full object-cover"
        />
      ) : null}
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          <h3 className="display text-2xl">{project.title}</h3>
          {project.role ? (
            <p className="mt-1 text-sm font-extrabold text-primary">{project.role}</p>
          ) : null}
        </div>
        {project.description ? (
          <p className="font-semibold whitespace-pre-line text-muted-foreground">
            {project.description}
          </p>
        ) : null}
        {video ? <VideoEmbed id={video} title={project.title} /> : null}
        <div className="mt-auto flex flex-wrap gap-2">
          {project.link_url ? (
            <Button asChild variant="outline" size="sm">
              <a href={project.link_url} target="_blank" rel="noopener noreferrer nofollow">
                Open project <ArrowUpRight />
              </a>
            </Button>
          ) : null}
          {project.video_url && !video ? (
            <Button asChild variant="outline" size="sm">
              <a href={project.video_url} target="_blank" rel="noopener noreferrer nofollow">
                Watch video <ArrowUpRight />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function PortfolioPage() {
  const { handle } = Route.useParams();
  const { data: p } = useSuspenseQuery(portfolioQuery(handle));
  if (!p) return <PortfolioMissing />;
  const links = SOCIAL_LABELS.filter((s) => p.socials[s.key] !== "");
  const hasContact = links.length > 0 || p.socials.discord !== "";

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <WaveBackdrop className="-z-10 opacity-60" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-b from-transparent to-background"
        />
        <div className="shell pt-32 pb-12 sm:pt-40">
          <Link
            to="/portfolios"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> All portfolios
          </Link>
          <div className="rise mt-8 grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <MemberAvatar
              name={p.display_name}
              src={p.avatar_url}
              eager
              className="size-28 rounded-3xl text-4xl sm:size-36 sm:text-5xl"
            />
            <div className="min-w-0">
              <h1 className="display text-5xl break-words sm:text-7xl">{p.display_name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-bold text-muted-foreground">
                <span>@{p.handle}</span>
                {p.location ? (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4" aria-hidden="true" /> {p.location}
                  </span>
                ) : null}
                {p.open_to_work ? (
                  <span className="flex items-center gap-1.5 text-success">
                    <span className="size-2 rounded-full bg-success" aria-hidden="true" /> Open to
                    work
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          {p.headline ? (
            <p className="rise mt-7 max-w-3xl text-xl font-semibold sm:text-2xl">{p.headline}</p>
          ) : null}
          {p.specialties.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {p.specialties.map((s) => (
                <li
                  key={s}
                  className="rounded-xl bg-primary/12 px-3.5 py-1.5 text-sm font-extrabold text-primary"
                >
                  {s}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <div className="shell grid gap-12 pb-28 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="grid gap-14">
          {p.bio ? (
            <section aria-labelledby="about">
              <h2 id="about" className="display text-3xl sm:text-4xl">
                About
              </h2>
              <p className="mt-4 text-lg font-semibold whitespace-pre-line text-muted-foreground">
                {p.bio}
              </p>
            </section>
          ) : null}
          {p.experience ? (
            <section aria-labelledby="experience">
              <h2 id="experience" className="display text-3xl sm:text-4xl">
                Experience
              </h2>
              <p className="mt-4 text-lg font-semibold whitespace-pre-line text-muted-foreground">
                {p.experience}
              </p>
            </section>
          ) : null}
          <section aria-labelledby="projects">
            <h2 id="projects" className="display text-3xl sm:text-4xl">
              Games and projects
            </h2>
            {p.projects.length === 0 ? (
              <p className="mt-4 font-semibold text-muted-foreground">
                {p.display_name} hasn't added any projects yet.
              </p>
            ) : (
              <ul className="mt-6 grid gap-5 md:grid-cols-2">
                {p.projects.map((project) => (
                  <li key={project.id}>
                    <ProjectCard project={project} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="grid content-start gap-5 lg:sticky lg:top-28 lg:self-start">
          {hasContact ? (
            <section className="rounded-3xl border border-border bg-card/70 p-6">
              <h2 className="display text-xl">Find me</h2>
              <ul className="mt-4 grid gap-3">
                {p.socials.discord ? (
                  <li className="flex items-center gap-3 font-bold">
                    <DiscordIcon className="size-5 shrink-0 text-primary" />
                    <span className="min-w-0 truncate">{p.socials.discord}</span>
                  </li>
                ) : null}
                {links.map((s) => (
                  <li key={s.key}>
                    <a
                      href={p.socials[s.key]}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="flex items-center gap-3 font-bold transition hover:text-primary"
                    >
                      <Globe className="size-5 shrink-0 text-primary" aria-hidden="true" />
                      {s.label}
                      <ArrowUpRight className="ml-auto size-4 text-muted-foreground" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {p.skills.length > 0 ? (
            <section className="rounded-3xl border border-border bg-card/70 p-6">
              <h2 className="display text-xl">Skills</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.skills.map((s) => (
                  <li
                    key={s}
                    className="rounded-lg border border-border bg-secondary/50 px-2.5 py-1 text-sm font-bold"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
