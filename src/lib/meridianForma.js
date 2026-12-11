import { ASSET_BY_ID } from '@/lib/assetCatalog';

// Optional, locally compiled upstream wasm-bindgen --target web output. Never load remote code.
const bindings = import.meta.glob('@/vendor/forma/forma_wasm.js');
const runtime = Object.values(bindings)[0];

export async function openFormaLayout(scene, id, placements, revision) {
  if (!runtime) return null;
  const { default: init, Scene } = await runtime();
  await init();
  const minX = Math.min(...scene.rooms.map(r => r.x));
  const minZ = Math.min(...scene.rooms.map(r => r.y));
  const products = [...new Set(scene.placements.map(p => p.asset))];
  const assets = await Promise.all(products.map(async (asset) => {
    const { label, footprint } = ASSET_BY_ID[asset];
    const descriptor = JSON.stringify({ asset, label, footprint });
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(descriptor));
    const digest = Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join('');
    return { id: asset, name: label, dimensions: footprint, source: { kind: 'generated', generator: 'oi-fixture', filename: `${asset}.json`, digest } };
  }));
  function document(items) {
    return {
      format: 'astra.scene', version: 1, units: 'm', upAxis: 'Y',
      room: [Math.max(...scene.rooms.map(r => r.x + r.w)) - minX, Math.max(...scene.rooms.map(r => r.y + r.d)) - minZ, Math.max(...scene.rooms.map(r => r.h ?? 3))],
      assets, animation: { duration: 3, loop: true, tracks: [] },
      instances: items.map(p => ({ id: p.id, name: ASSET_BY_ID[p.asset].label, assetId: p.asset, position: [p.x, 0, p.y], rotation: [0, p.rotation ?? 0, 0], visible: true })),
    };
  }
  let editor = new Scene(JSON.stringify(document(placements)), id);
  if (revision) {
    const snapshot = JSON.parse(editor.snapshot());
    editor.free();
    editor = new Scene(JSON.stringify({ ...snapshot, revision }), id);
  }
  return {
    close: () => editor.free(),
    commit(items) {
      const before = JSON.parse(editor.snapshot());
      editor.apply(JSON.stringify({ schema_version: before.schema_version, scene_id: id, command_id: crypto.randomUUID(), expected_scene_revision: before.revision, action: { operation: 'replace_oi', document: document(items) } }));
      const after = JSON.parse(editor.snapshot());
      const poses = new Map(after.instances.map(i => [i.id, i.transform]));
      return { revision: after.revision, placements: items.map(p => {
        const pose = poses.get(p.id);
        return { ...p, x: pose.translation_m[0], y: pose.translation_m[2], rotation: pose.rotation_xyz_deg[1] };
      }) };
    },
  };
}