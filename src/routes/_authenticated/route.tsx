import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// Pages in this folder need a signed-in member. Server functions still check
// the session themselves; this only decides which screen is shown.
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/login" });
  },
  component: () => <Outlet />,
});
