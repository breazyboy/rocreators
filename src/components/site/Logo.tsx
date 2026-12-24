import logo from "@/assets/spider-uncopylocked-logo.png.asset.json";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt={SITE.name}
      width={1920}
      height={310}
      decoding="async"
      className={cn("h-auto w-44 max-w-full sm:w-48", className)}
    />
  );
}
