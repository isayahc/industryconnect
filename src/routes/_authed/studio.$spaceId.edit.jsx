import { createFileRoute, notFound } from "@tanstack/react-router";
import SpaceEditor from "@/components/studio/SpaceEditor";
import { getSpace } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/studio/$spaceId/edit")({
  loader: async ({ params }) => {
    const space = await getSpace({ data: { spaceId: params.spaceId } });
    if (!space) throw notFound();
    return space;
  },
  head: () => ({ meta: [{ title: "Edit space — Imaginable Spaces" }] }),
  component: EditSpace,
});

function EditSpace() {
  const space = Route.useLoaderData();
  return <SpaceEditor space={space} />;
}