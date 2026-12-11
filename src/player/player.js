// Player controller: camera-relative movement with acceleration, running,
// collision and footstep timing.
import { Figure, LOOKS } from './figure.js';
import { dampAngle } from '../utils/math.js';
import { audio } from '../audio/audio.js';

export class Player {
  constructor() {
    this.fig = new Figure(LOOKS.ellis);
    this.x = 0; this.z = 0; this.rot = 0;
    this.vx = 0; this.vz = 0;
    this.radius = 0.26;
    this.walk = 1.9; this.runSpeed = 3.6;
    this.stepAcc = 0;
    this.y = 0;
    this.frozen = false;
  }
  get obj() { return this.fig.root; }
  get headY() { return this.y + this.fig.height; }
  place(x, z, rot = 0) { this.x = x; this.z = z; this.rot = rot; this.vx = this.vz = 0; this.sync(); }
  sync() { this.fig.root.position.set(this.x, this.y, this.z); this.fig.root.rotation.y = this.rot; }

  update(dt, move, run, camFwd, collision, floor = 'wood', heightAt = null) {
    let ix = 0, iz = 0;
    if (!this.frozen && (move.x || move.y)) {
      const rx = -camFwd.z, rz = camFwd.x; // right vector
      ix = camFwd.x * move.y + rx * move.x;
      iz = camFwd.z * move.y + rz * move.x;
    }
    const mag = Math.min(1, Math.hypot(move.x, move.y));
    const target = (run ? this.runSpeed : this.walk) * mag;
    const len = Math.hypot(ix, iz) || 1;
    const tvx = (ix / len) * target, tvz = (iz / len) * target;
    const accel = mag > 0.01 ? 10 : 12;
    this.vx += (tvx - this.vx) * Math.min(1, accel * dt);
    this.vz += (tvz - this.vz) * Math.min(1, accel * dt);
    let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;
    if (collision) ({ x: nx, z: nz } = collision.resolve(nx, nz, this.radius));
    const speed = Math.hypot(nx - this.x, nz - this.z) / Math.max(dt, 1e-4);
    this.x = nx; this.z = nz;
    if (heightAt) this.y = heightAt(nx, nz);
    if (speed > 0.2 && mag > 0.01) this.rot = dampAngle(this.rot, Math.atan2(this.vx, this.vz), 12, dt);
    this.fig.animate(dt, speed);
    this.sync();
    // Footsteps follow the walk cycle.
    this.stepAcc += speed * dt;
    const stride = run ? 0.95 : 0.7;
    if (this.stepAcc > stride) { this.stepAcc = 0; audio.footstep(floor, run); }
    this.speed = speed;
  }
}
