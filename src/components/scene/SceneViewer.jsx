import { useEffect, useRef, useState } from "react";
import { walkControls } from '@/lib/walkControls';
import { createWalkCollision } from '@/lib/walkCollision';
import WalkToolbar from '@/components/scene/WalkToolbar';
import FullscreenButton from '@/components/scene/FullscreenButton';
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildAsset, disposeTree } from "@/lib/sceneGeometry";
import { sceneAssetPicking } from '@/lib/sceneAssetPicking';
import { connectScenePresence } from '@/lib/scenePresence';
import ScenePresenceBadge from '@/components/scene/ScenePresenceBadge';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';

export default function SceneViewer({ scene, accent, className = "", autoRotate = true, height = 420, fullscreen = false, onSelectAsset, presenceRoom }) {
  const catalog = useAssetCatalog();
  const viewerRef = useRef(null);
  const mountRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const driver = useRef(null);
  const presenceConnection = useRef(null);
  const [walking,setWalking] = useState(false);
  const [canWalk, setCanWalk] = useState(null);
  const [presence, setPresence] = useState({ status: 'connecting', count: 0 });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const rooms = scene?.rooms || [];
    const placements = scene?.placements || [];
    const acc = accent || scene?.palette?.accent || "#d4ff3f";
    const accentColor = new THREE.Color(acc);

    const width = mount.clientWidth || 640;
    const heightPx = mount.clientHeight || height;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.classList.add('absolute', 'inset-0', 'h-full', 'w-full', 'block');
    renderer.setSize(width, heightPx, false);
    mount.appendChild(renderer.domElement);

    const threeScene = new THREE.Scene();
    threeScene.fog = new THREE.Fog(0x07090d, 42, 96);

    const camera = new THREE.PerspectiveCamera(42, width / heightPx, 0.1, 400);
    const bounds = rooms.reduce(
      (b, r) => ({
        minX: Math.min(b.minX, r.x),
        maxX: Math.max(b.maxX, r.x + r.w),
        minZ: Math.min(b.minZ, r.y),
        maxZ: Math.max(b.maxZ, r.y + r.d),
      }),
      { minX: 0, maxX: 20, minZ: 0, maxZ: 16 }
    );
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cz = (bounds.minZ + bounds.maxZ) / 2;
    const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 10);
    camera.position.set(cx + span * 0.85, span * 0.72, cz + span * 1.05);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(cx, 0.8, cz);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = span * 0.6;
    controls.maxDistance = span * 3;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.45;

    threeScene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xdfe9ff, 1.1);
    key.position.set(cx + 12, 26, cz + 16);
    threeScene.add(key);
    const rim = new THREE.PointLight(accentColor, 90, 60);
    rim.position.set(cx, 8, cz);
    threeScene.add(rim);

    const grid = new THREE.GridHelper(span * 4, Math.round(span * 4), 0x1b2330, 0x141a24);
    grid.position.set(cx, 0, cz);
    threeScene.add(grid);

    rooms.forEach((room) => {
      const w = room.w;
      const d = room.d;
      const h = room.h ?? 3;
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshStandardMaterial({ color: scene?.palette?.floor || 0x0e1219, roughness: 0.95, metalness: 0.1 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(room.x + w / 2, 0.02, room.y + d / 2);
      threeScene.add(floor);

      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          color: 0x8fb7ff,
          transparent: true,
          opacity: 0.035,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      shell.position.set(room.x + w / 2, h / 2, room.y + d / 2);
      threeScene.add(shell);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
        new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.42 })
      );
      edges.position.copy(shell.position);
      threeScene.add(edges);
    });

    const collision = createWalkCollision(rooms);
    const models = new Map();
    placements.forEach((p) => {
      const asset = catalog[p.asset];
      if (!asset?.parts?.length) return;
      const group = buildAsset(asset, acc);
      group.position.set(p.x, 0, p.y);
      group.rotation.y = THREE.MathUtils.degToRad(p.rotation || 0);
      const scale = p.scale || 1;
      group.scale.setScalar(scale);
      threeScene.add(group);
      collision.addModel(group);
      if (onSelectAsset) models.set(group, p.asset);
    });
    const stopPicking = onSelectAsset && sceneAssetPicking(renderer.domElement, camera, models, (assetId) => {
      const viewer = viewerRef.current;
      const inFullscreen = document.fullscreenElement === viewer || viewer?.hasAttribute('data-viewer-expanded');
      onSelectAsset(assetId, renderer.domElement, inFullscreen ? viewer : undefined);
    });

    const spawn = collision.spawn();
    setCanWalk(Boolean(spawn));
    setWalking(false);
    let walkingNow = false;
    const walk = walkControls(camera, controls, renderer.domElement, collision, spawn, (active) => {
      walkingNow = active;
      setWalking(active);
    });
    let liveRoom;
    if (presenceRoom) {
      try {
        liveRoom = connectScenePresence(presenceRoom, threeScene, camera, setPresence);
        presenceConnection.current = liveRoom;
      } catch {
        setPresence({ status: 'unavailable', count: 0 });
      }
    }
    driver.current = walk;
    let frame = 0;
    let resizePending = false;
    let renderWidth = width;
    let renderHeight = heightPx;
    const observer = new ResizeObserver(() => { resizePending = true; });
    observer.observe(mount);

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (resizePending) {
        resizePending = false;
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (w > 0 && h > 0 && (w !== renderWidth || h !== renderHeight)) {
          renderWidth = w;
          renderHeight = h;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        }
      }
      const now = performance.now();
      walk.update(now);
      liveRoom?.tick(now, walkingNow && !document.hidden);
      renderer.render(threeScene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      driver.current = null;
      stopPicking?.();
      walk.dispose();
      controls.dispose();
      liveRoom?.dispose();
      presenceConnection.current = null;
      disposeTree(threeScene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [scene, accent, autoRotate, height, onSelectAsset, presenceRoom, catalog]);

  return (
    <div style={{ height }}>
      <div ref={viewerRef} data-viewer-expanded={expanded || undefined} className={`${expanded ? 'fixed inset-0 z-[100] bg-background' : 'relative h-full'} fullscreen:!h-full fullscreen:w-full fullscreen:bg-background ${className}`}>
        <div className="relative h-full w-full overflow-hidden" ref={mountRef} />
        {fullscreen && <FullscreenButton viewerRef={viewerRef} canvasRef={mountRef} expanded={expanded} setExpanded={setExpanded} />}
        {scene?.rooms?.length > 0 && <WalkToolbar walking={walking} driver={driver} canWalk={canWalk} />}
        {presenceRoom && <ScenePresenceBadge presence={presence} onRetry={() => {
          if (presenceConnection.current) presenceConnection.current.reconnect();
          else window.location.reload();
        }} />}
      </div>
    </div>
  );
}