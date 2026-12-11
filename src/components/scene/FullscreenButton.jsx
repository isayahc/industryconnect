import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';

export default function FullscreenButton({ viewerRef, canvasRef, expanded, setExpanded }) {
  const [native, setNative] = useState(false);
  const buttonRef = useRef(null);
  useEffect(() => {
    const sync = () => setNative(document.fullscreenElement === viewerRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [viewerRef]);

  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (event) => {
      if (event.key !== 'Escape' || viewerRef.current?.querySelector('[role="dialog"][data-state="open"]')) return;
      event.stopPropagation();
      setExpanded(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', escape, true);
    return () => {
      window.removeEventListener('keydown', escape, true);
      document.body.style.overflow = previous;
    };
  }, [expanded, setExpanded, viewerRef]);

  async function toggle() {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (document.fullscreenElement === viewer) { await document.exitFullscreen(); return; }
    if (expanded) { setExpanded(false); return; }
    // Some embedded previews and mobile browsers do not permit native fullscreen.
    try {
      if (!viewer.requestFullscreen) setExpanded(true);
      else await viewer.requestFullscreen();
    } catch {
      setExpanded(true);
    }
    canvasRef.current?.querySelector('canvas')?.focus({ preventScroll: true });
  }

  const active = native || expanded;
  const Icon = active ? Minimize : Maximize;
  const label = active ? 'Exit fullscreen' : 'Enter fullscreen';
  return <button ref={buttonRef} type="button" aria-label={label} title={label} onClick={toggle} className="absolute left-3 top-3 grid size-10 place-items-center rounded-full border bg-background/90 text-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><Icon size={17} aria-hidden="true" /></button>;
}