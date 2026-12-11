import { createFileRoute } from '@tanstack/react-router';
import { requireUserRoute } from '@/lib/auth-middleware';
import { submitAssetDraft } from '@/lib/submitAssetDraft.server';

export const Route = createFileRoute('/api/mcp/submit-asset-draft')({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user.role !== 'admin') return Response.json({ error: 'Only an app admin can authorize draft submissions.' }, { status: 403 });
        return submitAssetDraft(request, context.getBase44().entities);
      },
    },
  },
});