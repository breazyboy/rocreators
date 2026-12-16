import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { SPECIALTIES, pluralSpecialty } from "@/lib/site";

const WORDS = SPECIALTIES.map(pluralSpecialty);

/** Endless strip of the kinds of developers in the community. */
export function SpecialtyMarquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="Developer specialties" className="relative border-y border-border bg-card/40">
      <ul className="sr-only">
        {WORDS.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <div aria-hidden="true" className="overflow-hidden py-6">
        <div
          className="marquee-track flex w-max"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {WORDS.map((w) => (
                <span
                  key={w}
                  className="mx-1.5 rounded-xl border border-border bg-card/80 px-5 py-2.5 text-[15px] font-extrabold whitespace-nowrap text-foreground/90 sm:mx-2"
                >
                  {w}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play scrolling specialties" : "Pause scrolling specialties"}
        className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-lg border border-border bg-background/80 text-muted-foreground transition duration-200 hover:text-foreground"
      >
        {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
      </button>
    </section>
  );
}
