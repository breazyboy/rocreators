import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getMyStandingFn } from "@/lib/staff.functions";

const LABEL: Record<string, string> = {
  warn: "Warning from staff",
  hide: "Hidden by staff",
  restore: "Shown again by staff",
  delete: "Removed by staff",
  ban: "Banned by staff",
  unban: "Ban lifted",
};

/** Tells a member, on their own dashboard, what staff did to their portfolio and why. */
export function StandingNotice() {
  const load = useServerFn(getMyStandingFn);
  const { data } = useQuery({ queryKey: ["my-standing"], queryFn: () => load() });
  if (!data || (!data.hidden && !data.banned && data.notices.length === 0)) return null;
  const serious = data.hidden || data.banned !== null;

  return (
    <section
      aria-label="Notices from staff"
      className={
        serious
          ? "mt-10 rounded-3xl border border-destructive/50 bg-destructive/10 p-6 sm:p-7"
          : "mt-10 rounded-3xl border border-border bg-card/70 p-6 sm:p-7"
      }
    >
      <h2 className="display text-2xl">
        {data.banned
          ? "You are banned from publishing a portfolio."
          : data.hidden
            ? "Your portfolio is hidden by staff."
            : "Notices from staff"}
      </h2>
      {serious ? (
        <p className="mt-2 font-semibold text-muted-foreground">
          Visitors can't see your portfolio right now. Read the{" "}
          <Link to="/rules" className="font-extrabold text-primary underline-offset-4 hover:underline">
            community rules
          </Link>{" "}
          and contact staff on Discord if you think this is a mistake.
        </p>
      ) : null}
      <ul className="mt-5 grid gap-3">
        {data.notices.map((n) => (
          <li key={n.id} className="rounded-2xl border border-border bg-background/50 p-4">
            <p className="text-sm font-extrabold">
              {LABEL[n.action] ?? "Staff notice"}
              <span className="ml-2 font-bold text-muted-foreground">
                {new Date(n.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
              </span>
            </p>
            {n.reason ? <p className="mt-1 font-semibold text-muted-foreground">{n.reason}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
