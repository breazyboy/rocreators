import type { ReactNode } from "react";
import { WaveBackdrop } from "./WaveBackdrop";

export function PageHero({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <WaveBackdrop className="-z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-b from-transparent to-background"
      />
      <div className="shell pt-40 pb-14 sm:pt-48 sm:pb-16">
        <h1 className="display rise text-5xl sm:text-7xl">{title}</h1>
        <p
          className="rise mt-5 max-w-2xl text-lg font-semibold text-muted-foreground sm:text-xl"
          style={{ animationDelay: "90ms" }}
        >
          {description}
        </p>
        {children ? (
          <div className="rise mt-8" style={{ animationDelay: "160ms" }}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
