import { createFileRoute } from '@tanstack/react-router';
import { timingSafeEqual } from 'node:crypto';
import { secrets } from 'base44:runtime';
import { verifyCaller } from '@/lib/auth-middleware';
import { submitAssetDraft } from '@/lib/submitAssetDraft.server';

const keyPattern = /^[a-fA-F0-9]{64}$/;
const encoder = new TextEncoder();

function verifyOasis({ request }) {
  const expected = secrets.get('OASIS_ASSET_DRAFT_KEY');
  const provided = request.headers.get('X-Asset-Draft-Key');
  if (!expected || !provided || !keyPattern.test(expected) || !keyPattern.test(provided)) return null;
  return timingSafeEqual(encoder.encode(expected), encoder.encode(provided)) ? { source: 'oasis' } : null;
}

export const Route = createFileRoute('/api/public-routes/oasis-asset-draft')({
  server: {
    middleware: [verifyCaller(verifyOasis)],
    handlers: {
      POST: ({ request, context }) => {
        const mediaType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
        if (mediaType !== 'application/json') return Response.json({ error: 'Send the draft JSON as the request body with Content-Type: application/json.' }, { status: 415 });
        return submitAssetDraft(request, context.getBase44().asServiceRole.entities);
      },
    },
  },
});