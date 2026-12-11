import { assetDraftSchema } from '@/lib/assetDraftSchema';

const MAX_BYTES = 64 * 1024;

async function readDraftBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      length += value.byteLength;
      if (length > MAX_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function submitAssetDraft(request, { Asset, AssetDraft }) {
  const text = await readDraftBody(request);
  if (text === null) return Response.json({ error: 'Draft is too large.' }, { status: 413 });
  let body;
  try { body = JSON.parse(text); } catch { return Response.json({ error: 'Expected JSON.' }, { status: 400 }); }
  const result = assetDraftSchema.safeParse(body);
  if (!result.success) return Response.json({ error: 'Invalid asset draft.', details: result.error.issues.slice(0, 8).map(({ path, message }) => ({ path, message })) }, { status: 400 });
  const { key } = result.data;
  const [live, pending] = await Promise.all([Asset.count({ key }), AssetDraft.count({ key, status: 'pending' })]);
  if (live || pending) return Response.json({ error: 'That key already belongs to a live asset or pending draft.' }, { status: 409 });
  const draft = await AssetDraft.create({ ...result.data, status: 'pending' });
  return Response.json({ id: draft.id, key: draft.key, status: 'pending' }, { status: 201 });
}