import { createFileRoute } from "@tanstack/react-router";
import SpaceEditor from "@/components/studio/SpaceEditor";

export const Route = createFileRoute("/_authed/studio/new")({
  head: () => ({ meta: [{ title: "New space — Imaginable Spaces" }] }),
  component: NewSpace,
});

function NewSpace() {
  return <SpaceEditor />;
}