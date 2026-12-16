import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MemberAvatar } from "@/components/site/MemberAvatar";
import { PageHero } from "@/components/site/PageHero";
import { STAFF_DEPARTMENTS } from "@/content/staff";
import { staffListQuery } from "@/lib/portfolio-queries";
import { SITE } from "@/lib/site";

const TITLE = `Staff — ${SITE.name}`;
const DESCRIPTION = `Meet the leadership, moderators, post approvers, organizers and helpers who keep ${SITE.name} running.`;

export const Route = createFileRoute("/staff")({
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
  loader: ({ context }) => context.queryClient.ensureQueryData(staffListQuery()),
  component: StaffPage,
});

function StaffPage() {
  const { data: people } = useSuspenseQuery(staffListQuery());
  const known = new Set(STAFF_DEPARTMENTS.map((d) => d.name));
  const departments = [
    ...STAFF_DEPARTMENTS,
    ...[...new Set(people.map((p) => p.department))]
      .filter((name) => !known.has(name))
      .map((name) => ({ name, description: "" })),
  ]
    .map((dept) => ({ ...dept, members: people.filter((p) => p.department === dept.name) }))
    .filter((dept) => dept.members.length > 0);

  return (
    <>
      <PageHero title="Staff" description={DESCRIPTION} />
      <div className="shell grid gap-16 pb-28">
        {departments.length === 0 ? (
          <p className="text-lg font-semibold text-muted-foreground">The staff list is being updated.</p>
        ) : null}
        {departments.map((dept) => (
          <section key={dept.name} aria-labelledby={`dept-${dept.name}`} className="reveal">
            <div className="grid gap-2 border-b border-border pb-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-end md:gap-10">
              <h2 id={`dept-${dept.name}`} className="display text-3xl sm:text-4xl">
                {dept.name}
              </h2>
              <p className="font-semibold text-muted-foreground">{dept.description}</p>
            </div>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {dept.members.map((m) => (
                <li
                  key={m.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card/70 p-4"
                >
                  <MemberAvatar name={m.name} className="size-14 text-xl" />
                  <div className="min-w-0">
                    <h3 className="display truncate text-xl">{m.name}</h3>
                    {m.handle ? (
                      <p className="truncate text-sm font-bold text-muted-foreground">@{m.handle}</p>
                    ) : null}
                    <p className="mt-1 truncate text-sm font-extrabold text-primary">{m.title}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
