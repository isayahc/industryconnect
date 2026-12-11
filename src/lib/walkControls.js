import { MathUtils } from 'three';

export function walkControls(camera, orbit, canvas, collision, spawn, notify) {
  const keys = new Set(), allowed = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  const listeners = new AbortController();
  let active = false, drag = null, yaw = 0, pitch = 0, saved, rotation, last = 0;
  const listen = (el, name, fn) => el.addEventListener(name, fn, {signal:listeners.signal});
  const stop = () => { keys.clear(); drag = null; };
  function toggle() {
    if (!spawn) return;
    active = !active; orbit.enabled = !active; stop();
    if (active) {
      saved = camera.position.clone(); rotation = camera.quaternion.clone();
      camera.position.set(spawn.x, spawn.eye, spawn.z);
      yaw = spawn.yaw; pitch = -.08; camera.fov = 70;
      camera.rotation.set(pitch,yaw,0,'YXZ'); canvas.focus({preventScroll:true});
    } else { camera.position.copy(saved); camera.quaternion.copy(rotation); camera.fov = 42; }
    camera.updateProjectionMatrix(); notify(active);
  }
  canvas.tabIndex = 0; canvas.setAttribute('aria-label','Interactive space preview');
  listen(canvas,'keydown', e => { if (!active || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') {toggle();return;} if (allowed.includes(e.code)) {e.preventDefault();keys.add(e.code);} });
  listen(window,'keyup', e => keys.delete(e.code)); listen(window,'blur',stop); listen(canvas,'blur',stop);
  listen(canvas,'pointerdown',e=>{if (!active || drag) return; canvas.focus({preventScroll:true}); canvas.setPointerCapture(e.pointerId); drag = {id:e.pointerId,x:e.clientX,y:e.clientY};});
  listen(canvas,'pointermove',e=>{if (e.pointerId !== drag?.id) return; yaw -= (e.clientX-drag.x)*.005; pitch = MathUtils.clamp(pitch-(e.clientY-drag.y)*.005,-1.45,1.45); drag.x=e.clientX; drag.y=e.clientY; camera.rotation.set(pitch,yaw,0,'YXZ');});
  listen(canvas,'lostpointercapture',()=>{drag=null;});
  return { toggle, press:(key,down)=> down ? keys.add(key) : keys.delete(key), dispose:()=>listeners.abort(), update(now) {
    const dt=Math.min((now-last)/1000,.05); last=now;
    if (!active) {orbit.update();return;}
    const turn = Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'));
    const tilt = Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'));
    if (turn || tilt) {
      yaw += turn * dt * 1.8;
      pitch = MathUtils.clamp(pitch + tilt * dt * 1.8, -1.45, 1.45);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    }
    const f = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    const r = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    if (!f && !r) return;
    const step=dt*4/Math.max(1,Math.hypot(f,r));
    collision.move(camera.position, (Math.cos(yaw)*r-Math.sin(yaw)*f)*step, (-Math.sin(yaw)*r-Math.cos(yaw)*f)*step);
  }};
}