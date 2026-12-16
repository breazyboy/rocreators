import { Button, type ButtonProps } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import { DiscordIcon } from "./DiscordIcon";

export function DiscordButton({ children = "Join Discord", ...props }: ButtonProps) {
  return (
    <Button asChild {...props}>
      <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer">
        <DiscordIcon />
        {children}
      </a>
    </Button>
  );
}
