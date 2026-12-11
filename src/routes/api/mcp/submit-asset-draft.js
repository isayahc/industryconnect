import { createFileRoute } from '@tanstack/react-router';
import { requireUserRoute } from '@/lib/auth-middleware';
import { assetDraftSchema } from '@/lib/assetDraftSchema';

export const Route = createFileRoute('/api/mcp/submit-asset-draft')({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user.role !== 'admin') return Response.json({ error: 'Only an app admin can authorize draft submissions.' }, { status: 403 });
        const text = await request.text();
        if (text.length > 65536) return Response.json({ error: 'Draft is too large.' }, { status: 413 });
        let body;
        try { body = JSON.parse(text); } catch { return Response.json({ error: 'Expected JSON.' }, { status: 400 }); }
        const result = assetDraftSchema.safeParse(body);
        if (!result.success) return Response.json({ error: 'Invalid asset draft.', details: result.error.issues.slice(0, 8).map(({ path, message }) => ({ path, message })) }, { status: 400 });
        const { Asset, AssetDraft } = context.getBase44().entities;
        const { key } = result.data;
        const [live, pending] = await Promise.all([Asset.count({ key }), AssetDraft.count({ key, status: 'pending' })]);
        if (live || pending) return Response.json({ error: 'That key already belongs to a live asset or pending draft.' }, { status: 409 });
        const draft = await AssetDraft.create({ ...result.data, status: 'pending' });
        return Response.json({ id: draft.id, key: draft.key, status: 'pending' }, { status: 201 });
      },
    },
  },
});