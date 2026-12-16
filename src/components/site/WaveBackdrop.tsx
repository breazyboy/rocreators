import { useId } from "react";
import { cn } from "@/lib/utils";

const DOTS: { cx: number; cy: number; r: number; o: number; delay: number }[] = [
  { cx: 210, cy: 70, r: 13, o: 0.55, delay: 0 },
  { cx: 440, cy: 95, r: 34, o: 0.4, delay: 1.2 },
  { cx: 305, cy: 172, r: 30, o: 0.45, delay: 2.4 },
  { cx: 208, cy: 246, r: 26, o: 1, delay: 0.6 },
  { cx: 88, cy: 468, r: 21, o: 0.8, delay: 3.1 },
  { cx: 885, cy: 46, r: 13, o: 0.6, delay: 1.8 },
  { cx: 1076, cy: 112, r: 38, o: 0.42, delay: 0.3 },
  { cx: 1228, cy: 152, r: 12, o: 1, delay: 2.9 },
  { cx: 1322, cy: 282, r: 13, o: 0.8, delay: 1.1 },
  { cx: 1392, cy: 436, r: 27, o: 1, delay: 2.2 },
];

/**
 * The layered waves, striped ribbon and floating dots behind page headers.
 * Purely decorative; `flip` mirrors it for use at the bottom of a section.
 */
export function WaveBackdrop({ flip = false, className }: { flip?: boolean; className?: string }) {
  const id = useId();
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMin slice"
        className={cn("scene size-full", flip && "-scale-y-100")}
      >
        <defs>
          <pattern
            id={`${id}-stripes`}
            width="46"
            height="46"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-38)"
          >
            <rect width="46" height="46" className="fill-ribbon" />
            <rect width="46" height="21" className="fill-ribbon-stripe" />
          </pattern>
        </defs>
        <path
          className="fill-wave-1"
          d="M0,90 C240,40 480,200 720,120 C960,40 1200,60 1440,200 L1440,560 C1200,440 960,380 720,330 C480,280 240,520 0,570 Z"
        />
        <path
          className="fill-wave-2"
          d="M0,210 C260,300 420,120 720,210 C1000,290 1200,170 1440,260 L1440,480 C1180,380 980,470 720,400 C460,330 260,430 0,440 Z"
        />
        <path
          fill={`url(#${id}-stripes)`}
          d="M0,320 C200,360 380,180 620,200 C860,220 960,400 1200,300 C1300,260 1380,290 1440,310 L1440,385 C1380,365 1300,335 1200,375 C960,475 860,275 620,270 C380,255 200,435 0,400 Z"
        />
        {DOTS.map((d) => (
          <circle
            key={`${d.cx}-${d.cy}`}
            cx={d.cx}
            cy={d.cy}
            r={d.r}
            opacity={d.o}
            className="float-slow fill-dot"
            style={{ animationDelay: `${d.delay}s`, transformBox: "fill-box" }}
          />
        ))}
      </svg>
    </div>
  );
}
