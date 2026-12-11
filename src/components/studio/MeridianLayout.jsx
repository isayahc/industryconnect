import { useMemo, useState } from 'react';
import ScenePreview from '@/components/scene/ScenePreview';
import MeridianLayoutControls from '@/components/studio/MeridianLayoutControls';
import { useMeridianLayout } from '@/hooks/useMeridianLayout';

const runtimeLabel = {
  loading: 'Opening layout…', forma: 'FormaRust active',
  local: 'Local preview · FormaRust bindings not installed',
  failed: 'Local preview · FormaRust could not start',
};

export default function MeridianLayout({ scene, sceneId, storageKey }) {
  const { placements, revision, mode, status, setStatus, commit, save } = useMeridianLayout(scene, sceneId, storageKey);
  const [selectedId, setSelectedId] = useState('');
  const selected = placements.find(p => p.id === selectedId) ?? placements[0];
  const preview = useMemo(() => ({ ...scene, placements }), [scene, placements]);
  function apply(pose) {
    const room = scene.rooms.find(r => pose.x >= r.x && pose.x <= r.x + r.w && pose.y >= r.y && pose.y <= r.y + r.d);
    if (!room) { setStatus('Choose a position inside one of the rooms.'); return; }
    commit(placements.map(p => p.id === selected.id ? { ...p, ...pose, room: room.id } : p));
  }
  function add() {
    const item = { ...selected, id: crypto.randomUUID() };
    if (commit([...placements, item])) setSelectedId(item.id);
  }
  function remove() {
    if (placements.length > 1 && commit(placements.filter(p => p.id !== selected.id))) setSelectedId('');
  }
  return <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
    <section className="panel overflow-hidden" aria-label="3D layout preview">
      <div className="flex flex-wrap justify-between gap-2 border-b px-4 py-3"><span className="mono-label">{runtimeLabel[mode]}</span><span className="mono-label">Revision {revision}</span></div>
      <ScenePreview scene={preview} height={435} />
    </section>
    <MeridianLayoutControls key={selected?.id} placements={placements} selected={selected} select={setSelectedId} apply={apply} add={add} remove={remove} save={save} status={status} disabled={mode === 'loading'} />
  </div>;
}