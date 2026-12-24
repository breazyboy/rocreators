import backdrop from "@/assets/black-yellow-waves.webp.asset.json";
import { cn } from "@/lib/utils";

/**
 * Owner-uploaded black-and-yellow artwork shared by page banners.
 * Purely decorative; `flip` mirrors it for the bottom of a section.
 */
export function WaveBackdrop({ flip = false, className }: { flip?: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <img
        src={backdrop.url}
        alt=""
        width={1228}
        height={768}
        fetchPriority={flip ? "auto" : "high"}
        loading={flip ? "lazy" : "eager"}
        className={cn("scene size-full object-cover object-top", flip && "-scale-y-100")}
      />
    </div>
  );
}
