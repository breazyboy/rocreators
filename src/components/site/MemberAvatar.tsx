import { initials } from "@/lib/portfolio-schema";
import { cn } from "@/lib/utils";

export function MemberAvatar({
  name,
  src,
  className,
  eager = false,
}: {
  name: string;
  src?: string | null | undefined;
  /** Sets the box size and, for the initials fallback, the text size. */
  className?: string;
  eager?: boolean;
}) {
  const base = cn(
    "grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-secondary text-lg",
    className,
  );
  if (src) {
    return (
      <span className={base}>
        <img
          src={src}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={cn(base, "display text-primary")}>
      {initials(name)}
    </span>
  );
}
