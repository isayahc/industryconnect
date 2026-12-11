import { Actor } from 'base44:runtime/actors';

const CAPACITY = 24;

export default class SpacePresence extends Actor {
  members = new Map();

  async handleStart() {
    const live = new Set(this.getConnections().map((conn) => conn.id));
    for (const [id, member] of (await this.storage.get('members')) || []) {
      if (live.has(id)) this.members.set(id, member);
    }
  }

  async loadRooms() {
    const [id, revision] = this.instanceId.split('.');
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id) || !/^\d{1,12}$/.test(revision || '')) return [];
    const space = await this.client.entities.Space.get(id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (space?.status !== 'published' || Number(revision) !== (space.revision || 1)) return [];
    const rooms = space.scene?.rooms;
    return Array.isArray(rooms) ? rooms.slice(0, 40).map((room) => ({
      x: Number(room.x), z: Number(room.y), w: Number(room.w), d: Number(room.d),
    })) : [];
  }

  async roomLayout() {
    if (this.layout) return this.layout;
    const rooms = await this.loadRooms();
    if (rooms.length) this.layout = rooms;
    return rooms;
  }

  async handleConnect(conn) {
    if (!(await this.roomLayout()).length) {
      conn.send({ type: 'unavailable', reason: 'scene' });
      conn.reject(4003, 'Room unavailable');
      return;
    }
    let member = this.members.get(conn.id);
    if (!member) {
      if (this.members.size >= CAPACITY) {
        conn.send({ type: 'unavailable', reason: 'full' });
        conn.reject(4001, 'Room full');
        return;
      }
      const identity = conn.identity;
      const guest = `Visitor ${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
      member = { id: crypto.randomUUID(), name: guest };
      this.members.set(conn.id, member);
      if (identity?.type === 'authenticated') {
        const user = await this.client.asServiceRole.entities.User.get(identity.userId).catch(() => null);
        if (typeof user?.display_name === 'string') {
          member.name = user.display_name.slice(0, 28).replace(/[\p{Cc}\p{Cf}]/gu, '').trim() || guest;
        }
      }
      await this.saveMembers();
    }
    conn.send({ type: 'welcome', id: member.id, walkers: [...this.members.values()]
      .filter((entry) => entry.pose && Date.now() - entry.poseAt < 7000)
      .map((entry) => ({ id: entry.id, name: entry.name, pose: entry.pose })) });
  }

  async handleMessage(conn, message) {
    const member = this.members.get(conn.id);
    if (!member || message?.type !== 'update') return;
    const now = Date.now();
    if (now - (member.lastUpdate || 0) < 45) { conn.send({ type: 'ack' }); return; }
    member.lastUpdate = now;
    const pose = message.pose;
    if (pose === null && member.pose) {
      member.pose = null;
      this.broadcast({ type: 'leave', id: member.id });
    } else if (Array.isArray(pose) && pose.length === 4 && pose.every(Number.isFinite)) {
      const [x, z, eye, yaw] = pose;
      const rooms = await this.roomLayout();
      if (eye > 0 && eye <= 1.65 && Math.abs(yaw) <= Math.PI + 0.001 && rooms.some((r) => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d)) {
        member.pose = [x, z, eye, yaw];
        member.poseAt = now;
        this.broadcast({ type: 'pose', id: member.id, name: member.name, pose: member.pose });
      }
    }
    conn.send({ type: 'ack' });
  }

  async handleClose(conn) {
    const member = this.members.get(conn.id);
    if (!member) return;
    this.members.delete(conn.id);
    if (member.pose) this.broadcast({ type: 'leave', id: member.id });
    await this.saveMembers();
  }

  saveMembers() {
    return this.storage.put('members', [...this.members].map(([key, { id, name }]) => [key, { id, name }]));
  }
}