import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import MeridianLayout from '@/components/studio/MeridianLayout';
import { getSpace } from '@/lib/server-fns';

export const Route = createFileRoute('/_authed/studio/$spaceId_/layout')({
  ssr: false,
  loader: async ({ params, context }) => {
    const space = await getSpace({ data: { spaceId: params.spaceId } });
    if (space?.scene?.showcase !== 'meridian-supply' || !space.scene.rooms?.length || (space.created_by_id !== context.user.id && context.user.role !== 'admin')) throw notFound();
    return space;
  },
  head: () => ({ meta: [{ title: 'Meridian Supply layout prototype' }] }),
  component: LayoutPage,
});

function LayoutPage() {
  const space = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const key = `meridian-layout:v1:${user.id}:${space.id}:${space.revision ?? 1}`;
  return <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
    <Link to="/studio" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Back to Studio</Link>
    <p className="mono-label mt-7">Studio prototype</p>
    <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{space.title} layout</h1>
    <p className="mt-2 text-sm text-muted-foreground">Arrange products in 3D and save a copy in this browser without changing the listing.</p>
    <MeridianLayout key={key} storageKey={key} scene={space.scene} sceneId={space.id} />
  </main>;
}