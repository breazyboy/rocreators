import logo from "@/assets/rocreators-logo.png.asset.json";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt={SITE.name}
      width={900}
      height={155}
      decoding="async"
      className={cn("h-8 w-auto", className)}
    />
  );
}
