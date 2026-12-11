import { Raycaster, Vector2 } from 'three';

export function sceneAssetPicking(canvas, camera, models, select) {
  const events = new AbortController();
  const listen = (type, fn) => canvas.addEventListener(type, fn, { signal: events.signal });
  const ray = new Raycaster();
  const point = new Vector2();
  let press;

  listen('pointerdown', (event) => {
    if (!event.isPrimary) { press = null; return; }
    if (event.button !== 0) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  const moved = (event) => Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6;
  listen('pointermove', (event) => {
    if (press?.id === event.pointerId && moved(event)) press = null;
  });
  listen('pointercancel', () => { press = null; });
  listen('pointerup', (event) => {
    if (!press || press.id !== event.pointerId) return;
    const tap = !moved(event);
    press = null;
    if (!tap) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    point.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects([...models.keys()], true).find(({ object }) => object.isMesh);
    for (let node = hit?.object; node; node = node.parent) {
      if (models.has(node)) { select(models.get(node)); break; }
    }
  });
  return () => events.abort();
}