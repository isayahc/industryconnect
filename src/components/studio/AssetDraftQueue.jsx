import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { listAssetDrafts, reviewAssetDraft } from '@/lib/assetDraftReview';

const queryKey = ['admin', 'asset-drafts'];

export default function AssetDraftQueue() {
  const list = useServerFn(listAssetDrafts);
  const review = useServerFn(reviewAssetDraft);
  const queryClient = useQueryClient();
  const router = useRouter();
  const drafts = useInfiniteQuery({ queryKey, initialPageParam: undefined,
    queryFn: ({ pageParam }) => list({ data: { cursor: pageParam } }),
    getNextPageParam: page => page.has_more ? page.next_cursor : undefined,
  });
  const action = useMutation({ mutationFn: data => review({ data }),
    onSuccess: async (_, { decision }) => {
      toast.success(decision === 'approved' ? 'Asset added to the live catalog.' : 'Draft rejected.');
      await queryClient.invalidateQueries({ queryKey });
      if (decision === 'approved') await router.invalidate();
    },
    onError: error => toast.error(error.message || 'Could not review the draft.'),
  });
  const items = drafts.data?.pages.flatMap(page => page.items) ?? [];
  return <section className="mt-12 border-t pt-8" aria-labelledby="asset-drafts-heading">
    <h2 id="asset-drafts-heading" className="text-2xl font-semibold">Asset drafts</h2>
    <p className="mt-1 text-sm text-muted-foreground">Only approved drafts appear in the live catalog.</p>
    {drafts.isPending && <p className="mt-4 text-sm" role="status">Loading asset drafts…</p>}
    {drafts.isError && <p className="mt-4 text-sm text-destructive" role="alert">Could not load asset drafts. <button className="underline" onClick={() => drafts.refetch()}>Retry</button></p>}
    {drafts.isSuccess && !items.length && <p className="mt-4 text-sm text-muted-foreground">No drafts waiting for review.</p>}
    <div className="mt-5 space-y-3">
      {items.map(draft => <article key={draft.id} className="panel p-4">
        <h3 className="font-semibold">{draft.label}</h3>
        <p className="text-xs text-muted-foreground">{draft.key} · {draft.footprint.join(' × ')} m · {draft.parts.length} parts</p>
        <details className="mt-3 text-xs"><summary className="cursor-pointer">View model definition</summary><pre className="mt-2 max-h-48 overflow-auto rounded-md bg-background p-3">{JSON.stringify(draft.parts, null, 2)}</pre></details>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" disabled={action.isPending} onClick={() => action.mutate({ id: draft.id, decision: 'approved' })}>Approve and add to catalog</Button>
          <Button size="sm" variant="outline" disabled={action.isPending} onClick={() => action.mutate({ id: draft.id, decision: 'rejected' })}>Reject</Button>
        </div>
      </article>)}
    </div>
    {drafts.hasNextPage && <Button className="mt-3" variant="outline" disabled={drafts.isFetchingNextPage} onClick={() => drafts.fetchNextPage()}>{drafts.isFetchingNextPage ? 'Loading…' : 'Load more'}</Button>}
  </section>;
}