import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  stripSearchParams,
  type ErrorComponentProps,
  useRouter,
} from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { PageHero } from "@/components/site/PageHero";
import { PortfolioCardView } from "@/components/site/PortfolioCardView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { portfoliosQuery } from "@/lib/portfolio-queries";
import { SITE, SPECIALTIES } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = `Portfolios — ${SITE.name}`;
const DESCRIPTION =
  "Browse Roblox developer portfolios: scripters, builders, UI designers, VFX artists, animators and more.";

const searchSchema = z.object({
  // Coerced so a typed-in number such as "2048" is still treated as search text.
  q: z.coerce.string().default("").catch(""),
  specialty: z.string().default("").catch(""),
  page: z.number().int().default(1).catch(1),
});

function cleanDeps(search: { q: string; specialty: string; page: number }) {
  return {
    q: search.q.slice(0, 80),
    specialty: (SPECIALTIES as readonly string[]).includes(search.specialty) ? search.specialty : "",
    page: Math.max(1, Math.min(500, search.page)),
  };
}

export const Route = createFileRoute("/portfolios/")({
  validateSearch: searchSchema,
  // Keep default values out of the address, so /portfolios stays /portfolios.
  search: { middlewares: [stripSearchParams({ q: "", specialty: "", page: 1 })] },
  loaderDeps: ({ search }) => cleanDeps(search),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(portfoliosQuery(deps)),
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
  errorComponent: PortfoliosError,
  notFoundComponent: () => (
    <div className="shell py-40 text-center font-semibold text-muted-foreground">
      No portfolios here.
    </div>
  ),
  component: PortfoliosPage,
});

function PortfoliosError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="shell py-48 text-center">
      <h1 className="display text-4xl">Portfolios didn't load</h1>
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

const chip =
  "rounded-xl border px-3.5 py-2 text-sm font-extrabold transition duration-200 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60";

function PortfoliosPage() {
  const search = Route.useSearch();
  const deps = cleanDeps(search);
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(portfoliosQuery(deps));
  const [term, setTerm] = useState(deps.q);
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const filtered = deps.q !== "" || deps.specialty !== "";

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    void navigate({ to: ".", search: (prev) => ({ ...prev, q: term.trim(), page: 1 }) });
  };

  return (
    <>
      <PageHero
        title="Portfolios"
        description="Find the people behind the games. Browse by specialty or search by name."
      >
        <Button asChild size="lg">
          <Link to="/dashboard">Create your portfolio</Link>
        </Button>
      </PageHero>

      <section className="shell pb-28">
        <form
          onSubmit={onSearch}
          role="search"
          method="get"
          action="/portfolios"
          className="flex max-w-xl gap-2"
        >
          {deps.specialty ? <input type="hidden" name="specialty" value={deps.specialty} /> : null}
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="q"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search by name or headline"
              aria-label="Search portfolios"
              maxLength={80}
              className="h-12 rounded-xl border-border bg-card/70 pl-12 text-base font-semibold"
            />
          </div>
          <Button type="submit" size="lg">
            Search
          </Button>
        </form>

        <ul aria-label="Filter by specialty" className="mt-6 flex flex-wrap gap-2">
          <li>
            <Link
              from={Route.fullPath}
              to="."
              search={(prev) => ({ ...prev, specialty: "", page: 1 })}
              className={cn(
                chip,
                deps.specialty === ""
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card/70 text-muted-foreground hover:border-primary/50 hover:text-foreground",
              )}
            >
              Everyone
            </Link>
          </li>
          {SPECIALTIES.map((s) => (
            <li key={s}>
              <Link
                from={Route.fullPath}
                to="."
                search={(prev) => ({ ...prev, specialty: s, page: 1 })}
                aria-current={deps.specialty === s ? "true" : undefined}
                className={cn(
                  chip,
                  deps.specialty === s
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card/70 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                )}
              >
                {s}s
              </Link>
            </li>
          ))}
        </ul>

        {data.items.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-border bg-card/40 px-6 py-20 text-center">
            <h2 className="display text-3xl sm:text-4xl">
              {filtered ? "No portfolios match that yet." : "Be the first portfolio here."}
            </h2>
            <p className="mx-auto mt-3 max-w-md font-semibold text-muted-foreground">
              {filtered
                ? "Try another specialty or a shorter search."
                : "Nobody has published a portfolio yet. Create yours and it will show up right here."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {filtered ? (
                <Button asChild variant="outline">
                  <Link to="/portfolios" onClick={() => setTerm("")}>
                    Clear filters
                  </Link>
                </Button>
              ) : null}
              <Button asChild>
                <Link to="/dashboard">Create your portfolio</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-10 text-sm font-bold text-muted-foreground" aria-live="polite">
              {data.total} {data.total === 1 ? "portfolio" : "portfolios"}
            </p>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((p) => (
                <li key={p.handle}>
                  <PortfolioCardView portfolio={p} />
                </li>
              ))}
            </ul>
            {pages > 1 ? (
              <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-3">
                <Button asChild variant="outline" disabled={data.page <= 1}>
                  <Link
                    from={Route.fullPath}
                    to="."
                    search={(prev) => ({ ...prev, page: Math.max(1, data.page - 1) })}
                    disabled={data.page <= 1}
                    className={data.page <= 1 ? "pointer-events-none opacity-45" : undefined}
                  >
                    <ChevronLeft /> Previous
                  </Link>
                </Button>
                <span className="text-sm font-extrabold text-muted-foreground">
                  Page {data.page} of {pages}
                </span>
                <Button asChild variant="outline">
                  <Link
                    from={Route.fullPath}
                    to="."
                    search={(prev) => ({ ...prev, page: Math.min(pages, data.page + 1) })}
                    disabled={data.page >= pages}
                    className={data.page >= pages ? "pointer-events-none opacity-45" : undefined}
                  >
                    Next <ChevronRight />
                  </Link>
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
