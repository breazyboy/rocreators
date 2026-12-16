import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Menu, Settings, ShieldCheck, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthActions } from "@/hooks/use-auth-actions";
import { lovable } from "@/integrations/lovable-client";
import { NAV_LINKS, SITE } from "@/lib/site";
import { getMyAccessFn } from "@/lib/staff.functions";
import { cn } from "@/lib/utils";
import { DiscordButton } from "./DiscordButton";
import { Logo } from "./Logo";
import { MemberAvatar } from "./MemberAvatar";

const navLink =
  "rounded-xl px-4 py-2 text-[15px] font-extrabold text-muted-foreground transition duration-200 hover:bg-primary/10 hover:text-foreground data-[status=active]:text-foreground";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: session } = lovable.auth.useSession();
  const auth = useAuthActions();
  const user = session?.user;
  const userName = user?.name ?? user?.email ?? "Member";
  const loadAccess = useServerFn(getMyAccessFn);
  const access = useQuery({
    queryKey: ["my-access", user?.id],
    queryFn: () => loadAccess(),
    enabled: !!user,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={cn(
          "border-b transition duration-300",
          open
            ? "border-border bg-background"
            : scrolled
              ? "border-border bg-background/85 backdrop-blur-xl"
              : "border-transparent bg-transparent",
        )}
      >
        <nav aria-label="Main" className="shell flex h-18 items-center justify-between gap-4">
          <Link to="/" aria-label={`${SITE.name} home`} className="flex shrink-0 items-center">
            <Logo className="h-7 sm:h-8" />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} activeOptions={{ exact: l.to === "/" }} className={navLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-card/75 py-1.5 pr-3 pl-1.5 text-[15px] font-extrabold transition duration-200 hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60"
                  >
                    <MemberAvatar name={userName} src={user.image} className="size-8 rounded-lg" eager />
                    <span className="hidden max-w-32 truncate sm:block">{userName}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl">
                  <DropdownMenuLabel className="truncate">{userName}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard">
                      <UserRound /> My portfolio
                    </Link>
                  </DropdownMenuItem>
                  {access.data?.staff ? (
                    <DropdownMenuItem asChild>
                      <Link to="/staff-tools">
                        <ShieldCheck /> Staff tools
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem onSelect={auth.openAccount}>
                    <Settings /> Manage account
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={auth.signOut}>
                    <LogOut /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link to="/login">Log in</Link>
              </Button>
            )}
            <DiscordButton className="hidden min-h-12 px-5 sm:inline-flex" />
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className="grid size-11 place-items-center rounded-xl border border-border bg-card/75 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {open ? (
          <div id="mobile-menu" className="shell pb-6 lg:hidden">
            <ul className="grid gap-1">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    activeOptions={{ exact: l.to === "/" }}
                    onClick={() => setOpen(false)}
                    className={cn(navLink, "block text-lg")}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2 sm:hidden">
              {user ? null : (
                <Button asChild variant="outline" size="lg">
                  <Link to="/login" onClick={() => setOpen(false)}>
                    Log in
                  </Link>
                </Button>
              )}
              <DiscordButton size="lg" />
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
