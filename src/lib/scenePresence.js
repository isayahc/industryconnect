import { MathUtils } from 'three';
import { base44 } from '@/api/base44Client';
import { createSceneAvatar } from '@/lib/sceneAvatar';

export function connectScenePresence(roomId, scene, camera, notify) {
  const avatars = new Map();
  const roomRef = base44.actors.SpacePresence(roomId);
  let room, sub, refusal;
  let self, awaiting = false, nextSend = 0, lastSent = 0, previous;
  let lastReply = performance.now(), lastFrame = lastReply, status = '', count = -1;

  function remove(id) {
    avatars.get(id)?.dispose();
    avatars.delete(id);
  }
  function update({ id, name, pose }) {
    if (id === self) return;
    const [x, z, eye, yaw] = pose;
    let avatar = avatars.get(id);
    if (!avatar) {
      avatar = createSceneAvatar(name, id);
      avatar.root.position.set(x, 0, z);
      avatar.body.rotation.y = yaw;
      avatars.set(id, avatar);
      scene.add(avatar.root);
    }
    avatar.body.scale.setScalar(eye / 1.65);
    avatar.tag.position.y = eye + 0.45;
    avatar.target = { x, z, yaw };
    avatar.seen = performance.now();
  }
  function onMessage(msg) {
    const now = performance.now();
    if (msg.type === 'unavailable') {
      refusal = msg.reason;
      sub?.unsubscribe();
      room?.close();
    } else if (msg.type === 'welcome') {
      for (const id of avatars.keys()) remove(id);
      self = msg.id;
      msg.walkers.forEach(update);
      previous = undefined;
      awaiting = false;
      lastReply = now;
      nextSend = 0;
    } else if (msg.type === 'ack') {
      awaiting = false;
      lastReply = now;
    } else if (msg.type === 'pose') {
      update(msg);
    } else if (msg.type === 'leave') remove(msg.id);
  }

  function reconnect() {
    sub?.unsubscribe();
    room?.close();
    for (const id of avatars.keys()) remove(id);
    self = undefined;
    refusal = undefined;
    awaiting = false;
    lastReply = performance.now();
    room = roomRef.connect();
    sub = room.subscribe(onMessage);
  }
  reconnect();

  return {
    reconnect,
    tick(now, walking) {
      const blend = 1 - Math.exp(-16 * Math.max(0, now - lastFrame) / 1000);
      lastFrame = now;
      for (const [id, avatar] of avatars) {
        if (now - avatar.seen > 7000) { remove(id); continue; }
        const { x, z, yaw } = avatar.target;
        const p = avatar.root.position;
        p.x = MathUtils.lerp(p.x, x, blend);
        p.z = MathUtils.lerp(p.z, z, blend);
        const angle = avatar.body.rotation.y;
        avatar.body.rotation.y += Math.atan2(Math.sin(yaw - angle), Math.cos(yaw - angle)) * blend;
      }
      if (!refusal && self && !awaiting && now >= nextSend) {
        const p = camera.position;
        const pose = walking ? [p.x, p.z, p.y, Math.atan2(Math.sin(camera.rotation.y), Math.cos(camera.rotation.y))] : null;
        const changed = pose ? !previous || pose.some((value, i) => Math.abs(value - previous[i]) >= 0.005) : previous !== null;
        if (changed || now - lastSent >= 2500) {
          room.send({ type: 'update', pose });
          awaiting = true;
          previous = pose;
          lastSent = now;
          nextSend = now + 80;
        }
      }
      const current = refusal || (now - lastReply > 7500 ? 'unavailable' : self ? 'live' : 'connecting');
      if (status !== current || count !== avatars.size) {
        status = current;
        count = avatars.size;
        notify({ status, count });
      }
    },
    dispose() {
      sub.unsubscribe();
      room.close();
      for (const id of avatars.keys()) remove(id);
    },
  };
}