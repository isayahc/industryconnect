import { MathUtils } from 'three';

export function walkControls(camera, orbit, canvas, room, bounds, notify) {
  const keys = new Set(), allowed = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  const listeners = new AbortController();
  let active = false, drag = null, yaw = 0, pitch = 0, saved, rotation, last = 0;
  const listen = (el, name, fn) => el.addEventListener(name, fn, {signal:listeners.signal});
  const stop = () => { keys.clear(); drag = null; };
  function toggle() {
    if (!room) return;
    active = !active; orbit.enabled = !active; stop();
    if (active) {
      saved = camera.position.clone(); rotation = camera.quaternion.clone();
      camera.position.set(room.x + room.w * .22, Math.min(1.65,(room.h ?? 3)*.75),room.y + room.d * .8);
      yaw = -Math.atan2(room.w*.28,room.d*.3); pitch = -.08; camera.fov = 70;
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
    const f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    const r=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    const step=dt*4/Math.max(1,Math.hypot(f,r));
    camera.position.x=MathUtils.clamp(camera.position.x+(Math.cos(yaw)*r-Math.sin(yaw)*f)*step,bounds.minX-1,bounds.maxX+1);
    camera.position.z=MathUtils.clamp(camera.position.z+(-Math.sin(yaw)*r-Math.cos(yaw)*f)*step,bounds.minZ-1,bounds.maxZ+1);
  }};
}