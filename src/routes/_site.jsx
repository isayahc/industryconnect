import { Outlet, createFileRoute } from "@tanstack/react-router";
import AppLayout from "@/components/layout/AppLayout";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}