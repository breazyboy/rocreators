import { Link } from "@tanstack/react-router";
import { NAV_LINKS, SITE } from "@/lib/site";
import { Logo } from "./Logo";

const footLink = "font-bold text-muted-foreground transition duration-200 hover:text-foreground";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="shell grid gap-10 py-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo className="h-8" />
          <p className="mt-5 max-w-sm font-semibold text-muted-foreground">
            A home for Roblox developers to share work, find people and keep building.
          </p>
        </div>
        <div>
          <h2 className="display text-lg">Explore</h2>
          <ul className="mt-4 grid gap-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={footLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="display text-lg">Join in</h2>
          <ul className="mt-4 grid gap-2.5">
            <li>
              <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className={footLink}>
                Discord
              </a>
            </li>
            <li>
              <Link to="/dashboard" className={footLink}>
                My portfolio
              </Link>
            </li>
            <li>
              <Link to="/login" className={footLink}>
                Log in
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="shell pt-6 pb-3 text-sm font-bold text-muted-foreground">
          © {new Date().getFullYear()} {SITE.name}. Built by developers, for developers.
        </p>
        <ul className="shell flex flex-wrap gap-x-6 gap-y-2 pb-6 text-sm">
          <li>
            <Link to="/rules" className={footLink}>
              Community rules
            </Link>
          </li>
          <li>
            <Link to="/privacy" className={footLink}>
              Privacy
            </Link>
          </li>
          <li>
            <Link to="/terms" className={footLink}>
              Terms
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
