import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { DiscordButton } from "@/components/site/DiscordButton";
import { PageHero } from "@/components/site/PageHero";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PREMIUM_FAQ, PREMIUM_PERKS } from "@/content/premium";
import { SITE } from "@/lib/site";

const TITLE = `Premium — ${SITE.name}`;
const DESCRIPTION = `${SITE.name} Premium is coming soon: extra perks for members who want to back the community that helps them build.`;

export const Route = createFileRoute("/premium")({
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
  component: PremiumPage,
});

function Mark({ on }: { on: boolean }) {
  return on ? (
    <>
      <Check className="mx-auto size-5 text-primary" aria-hidden="true" />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus className="mx-auto size-5 text-muted-foreground/50" aria-hidden="true" />
      <span className="sr-only">Not included</span>
    </>
  );
}

function PremiumPage() {
  return (
    <>
      <PageHero title="Premium" description={DESCRIPTION}>
        <div className="flex flex-wrap items-center gap-4">
          <span className="rounded-xl border border-primary/50 bg-primary/12 px-4 py-2.5 font-extrabold text-primary">
            Coming soon
          </span>
          <DiscordButton size="lg">Join Discord to hear first</DiscordButton>
        </div>
      </PageHero>

      <section className="shell reveal pb-24">
        <h2 className="display text-4xl sm:text-6xl">
          What Premium <span className="text-primary">will include.</span>
        </h2>
        <div className="relative mt-10 overflow-x-auto rounded-3xl border border-border bg-card/70">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">Perks included for members and for Premium members</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-5 text-sm font-extrabold text-muted-foreground sm:p-6">
                  Perk
                </th>
                <th scope="col" className="display w-28 p-5 text-center text-lg sm:w-36 sm:p-6">
                  Member
                </th>
                <th scope="col" className="display w-28 p-5 text-center text-lg text-primary sm:w-36 sm:p-6">
                  Premium
                </th>
              </tr>
            </thead>
            {PREMIUM_PERKS.map((group) => (
              <tbody key={group.group}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={3}
                    className="bg-secondary/50 px-5 py-3 text-sm font-extrabold tracking-wide text-muted-foreground uppercase sm:px-6"
                  >
                    {group.group}
                  </th>
                </tr>
                {group.items.map((item) => (
                  <tr key={item.label} className="border-t border-border">
                    <th scope="row" className="p-5 font-bold sm:px-6">
                      {item.label}
                    </th>
                    <td className="p-5 text-center">
                      <Mark on={item.free} />
                    </td>
                    <td className="p-5 text-center">
                      <Mark on={item.premium} />
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section className="border-t border-border bg-card/30">
        <div className="shell grid gap-10 py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <h2 className="display reveal text-4xl sm:text-6xl">
            Questions people <span className="text-primary">actually ask.</span>
          </h2>
          <div className="reveal">
            <Accordion type="single" collapsible className="grid gap-3">
              {PREMIUM_FAQ.map((f) => (
                <AccordionItem
                  key={f.q}
                  value={f.q}
                  className="rounded-2xl border border-border bg-card/70 px-6"
                >
                  <AccordionTrigger className="display py-5 text-left text-xl hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-base font-semibold text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <p className="mt-6 font-semibold text-muted-foreground">
              Not a member yet? Everything on the Member side is free.{" "}
              <Link to="/dashboard" className="font-extrabold text-primary hover:underline">
                Start with a portfolio
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
