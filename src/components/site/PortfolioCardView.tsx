import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { PortfolioCard } from "@/lib/portfolio-schema";
import { MemberAvatar } from "./MemberAvatar";

export function PortfolioCardView({ portfolio }: { portfolio: PortfolioCard }) {
  const p = portfolio;
  return (
    <Link
      to="/portfolios/$handle"
      params={{ handle: p.handle }}
      className="group flex h-full flex-col rounded-3xl border border-border bg-card/70 p-6 transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <MemberAvatar name={p.display_name} src={p.avatar_url} className="size-14" />
        <div className="min-w-0">
          <h3 className="display truncate text-xl">{p.display_name}</h3>
          <p className="truncate text-sm font-bold text-muted-foreground">@{p.handle}</p>
        </div>
      </div>
      {p.headline ? (
        <p className="mt-4 line-clamp-2 font-semibold text-foreground/90">{p.headline}</p>
      ) : null}
      {p.specialties.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {p.specialties.map((s) => (
            <li
              key={s}
              className="rounded-lg bg-primary/12 px-2.5 py-1 text-xs font-extrabold text-primary"
            >
              {s}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm font-bold text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5">
          {p.location ? (
            <>
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{p.location}</span>
            </>
          ) : null}
        </span>
        {p.open_to_work ? (
          <span className="flex shrink-0 items-center gap-1.5 text-success">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            Open to work
          </span>
        ) : null}
      </div>
    </Link>
  );
}
