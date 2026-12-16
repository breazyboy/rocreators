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
      <div aria-hidden="true" className="overflow-hidden py-7 sm:py-9">
        <div
          className="marquee-track flex w-max"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {WORDS.map((w, i) => (
                <span key={w} className="flex items-center">
                  <span
                    className={
                      i % 2 === 0
                        ? "display px-6 text-4xl whitespace-nowrap text-foreground sm:px-9 sm:text-6xl"
                        : "display px-6 text-4xl whitespace-nowrap text-primary sm:px-9 sm:text-6xl"
                    }
                  >
                    {w}
                  </span>
                  <span className="size-3 rounded-full bg-dot sm:size-4" />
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
