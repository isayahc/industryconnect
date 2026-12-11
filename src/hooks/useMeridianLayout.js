import { useEffect, useRef, useState } from 'react';
import { openFormaLayout } from '@/lib/meridianForma';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';

export function useMeridianLayout(scene, sceneId, storageKey) {
  const catalog = useAssetCatalog();
  const initial = { placements: scene.placements, revision: 0 };
  const [layout, setLayout] = useState(initial);
  const [mode, setMode] = useState('loading');
  const [status, setStatus] = useState('');
  const engine = useRef(null);
  useEffect(() => {
    let active = true;
    let opened;
    let saved = { placements: scene.placements, revision: 0 };
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        saved = JSON.parse(raw);
        if (!Number.isSafeInteger(saved?.revision) || saved.revision < 0 || !Array.isArray(saved.placements)) throw new Error();
        setStatus('Saved layout reopened.');
      }
    } catch {
      saved = { placements: scene.placements, revision: 0 };
      setStatus('Saved layout could not be reopened. Showing the original.');
    }
    setLayout(saved);
    openFormaLayout(scene, sceneId, saved.placements, saved.revision, catalog).then(result => {
      opened = result;
      if (!active) { result?.close(); return; }
      engine.current = result;
      setMode(result ? 'forma' : 'local');
    }).catch(() => { if (active) setMode('failed'); });
    return () => { active = false; opened?.close(); engine.current = null; };
  }, [scene, sceneId, storageKey, catalog]);
  function commit(placements) {
    try {
      setLayout(engine.current ? engine.current.commit(placements) : { placements, revision: layout.revision + 1 });
      setStatus('Unsaved changes.');
      return true;
    } catch (error) { setStatus(error.message || 'The edit could not be applied.'); return false; }
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(layout)); setStatus('Saved in this browser.'); }
    catch { setStatus('This browser could not save the layout.'); }
  }
  return { ...layout, mode, status, setStatus, commit, save };
}