// Cinematic third-person follow camera with orbit, damping, wall-obstruction
// handling (2D raycast against wall colliders) and ceiling clamping.
// Locations may request fixed framings for puzzle rooms via `fixedCams`.
import * as THREE from 'three';
import { damp, dampAngle, clamp } from '../utils/math.js';
import { settings } from '../settings/settings.js';

export class FollowCamera {
  constructor(aspect) {
    this.cam = new THREE.PerspectiveCamera(58, aspect, 0.05, 80);
    this.yaw = Math.PI;        // camera yaw around player (radians)
    this.pitch = 0.32;
    this.dist = 3.1;
    this.curDist = 3.1;
    this.target = new THREE.Vector3();
    this.pos = new THREE.Vector3();
    this.frustum = new THREE.Frustum();
    this.m = new THREE.Matrix4();
    this.shake = 0;
    this.fixed = null;
    this.maxY = 2.45;
  }
  setAspect(a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); }
  snap(player) { this.target.set(player.x, player.headY, player.z); this.update(0.016, player, null, 0, 0, true); }

  // look: { dx, dy } pixel deltas.
  update(dt, player, collision, dx, dy, instant = false) {
    const reduce = settings.values.reducedMotion;
    this.yaw -= dx * 0.0042;
    this.pitch = clamp(this.pitch + dy * 0.003, -0.15, 0.95);
    const k = instant ? 1e6 : 10;
    this.target.x = damp(this.target.x, player.x, k, dt);
    this.target.z = damp(this.target.z, player.z, k, dt);
    this.target.y = damp(this.target.y, player.headY - 0.15, k, dt);
    if (this.fixed) {
      const f = this.fixed;
      this.pos.set(damp(this.cam.position.x, f.x, 4, dt), damp(this.cam.position.y, f.y, 4, dt), damp(this.cam.position.z, f.z, 4, dt));
      this.cam.position.copy(this.pos);
      this.cam.lookAt(f.lx ?? this.target.x, f.ly ?? this.target.y, f.lz ?? this.target.z);
      this.updateFrustum();
      return;
    }
    // Desired offset on a sphere around the target.
    let want = this.dist;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    let ox = Math.sin(this.yaw) * cp, oz = Math.cos(this.yaw) * cp, oy = sp;
    // Ceiling: shorten distance so the camera never pokes through.
    if (this.maxY && oy > 0) want = Math.min(want, Math.max(0.6, ((player.y || 0) + this.maxY - this.target.y) / oy));
    // Walls: pull in front of the first wall hit.
    if (collision) {
      const t = collision.raycast(this.target.x, this.target.z, this.target.x + ox * want, this.target.z + oz * want, (b) => b.wall);
      if (t < 1) want = Math.max(0.35, want * t - 0.22);
    }
    this.curDist = want < this.curDist || instant ? want : damp(this.curDist, want, 4, dt);
    this.pos.set(this.target.x + ox * this.curDist, this.target.y + oy * this.curDist + 0.15, this.target.z + oz * this.curDist);
    if (this.shake > 0 && !reduce) { this.pos.x += (Math.random() - 0.5) * this.shake; this.pos.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 0.6); }
    this.cam.position.copy(this.pos);
    // Hide the player when the camera is forced right up against them.
    if (player.obj) player.obj.visible = this.curDist > 0.85;
    this.cam.lookAt(this.target.x, this.target.y + 0.1, this.target.z);
    this.updateFrustum();
  }
  updateFrustum() {
    this.cam.updateMatrixWorld();
    this.m.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.m);
  }
  // Forward direction on the ground plane (for camera-relative movement).
  forward() { return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) }; }
}
