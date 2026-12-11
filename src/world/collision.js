// 2D collision on the XZ plane. Locations are built from axis-aligned boxes,
// which keeps collision cheap, exact and easy to reconfigure when reality
// revises a room (colliders are toggled, never rebuilt).
export class Collision {
  constructor() { this.boxes = []; }
  add(b) { b.enabled = b.enabled !== false; this.boxes.push(b); return b; }
  clear() { this.boxes.length = 0; }

  // Push a circle (x, z, r) out of every enabled box.
  resolve(x, z, r) {
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const b of this.boxes) {
        if (!b.enabled) continue;
        const cx = Math.max(b.x0, Math.min(x, b.x1));
        const cz = Math.max(b.z0, Math.min(z, b.z1));
        let dx = x - cx, dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2), push = r - d;
          x += (dx / d) * push; z += (dz / d) * push;
        } else {
          // Centre inside the box: exit along the shallowest axis.
          const l = x - b.x0, rr = b.x1 - x, t = z - b.z0, bb = b.z1 - z;
          const m = Math.min(l, rr, t, bb);
          if (m === l) x = b.x0 - r; else if (m === rr) x = b.x1 + r; else if (m === t) z = b.z0 - r; else z = b.z1 + r;
        }
        moved = true;
      }
      if (!moved) break;
    }
    return { x, z };
  }

  // First hit fraction along segment a->b against enabled boxes (slab test).
  raycast(ax, az, bx, bz, filter = null) {
    const dx = bx - ax, dz = bz - az;
    let best = 1;
    for (const b of this.boxes) {
      if (!b.enabled || (filter && !filter(b))) continue;
      let tmin = 0, tmax = best;
      if (Math.abs(dx) < 1e-9) { if (ax < b.x0 || ax > b.x1) continue; }
      else {
        let t1 = (b.x0 - ax) / dx, t2 = (b.x1 - ax) / dx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dz) < 1e-9) { if (az < b.z0 || az > b.z1) continue; }
      else {
        let t1 = (b.z0 - az) / dz, t2 = (b.z1 - az) / dz;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (tmin < best) best = tmin;
    }
    return best;
  }

  blocked(ax, az, bx, bz, filter) { return this.raycast(ax, az, bx, bz, filter) < 0.999; }
}
