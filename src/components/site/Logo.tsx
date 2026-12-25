import logo from "@/assets/spider-wordmark-new.png.asset.json";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt={SITE.name}
      width={1908}
      height={306}
      decoding="async"
      className={cn("h-auto w-44 max-w-full sm:w-48", className)}
    />
  );
}
