import * as THREE from 'three';

// Touch controls in the style of a 3D map:
//   one finger drags the floor, pinch zooms and twist turns about the spot between the fingers,
//   two fingers sliding up or down together tilt, a two-finger tap zooms out, and a flick coasts.
// Touch and pen events stop here, so OrbitControls only ever sees the mouse and wheel.

const SLOP = 9; // px a finger may wander and still count as a tap
const TAP_MS = 500;
const TILT_RATE = 2.2; // radians of tilt per screen height dragged
const MIN_POLAR = 0.03, MAX_POLAR = 1.3;
const MIN_DIST = 8;
const MIN_SLOPE = 0.2; // shallowest ray used to grab the floor; keeps drags near the horizon sane
const ZOOM_DEADZONE = 0.04; // ln(spread) change before a pinch engages
const TWIST_ARC = 20; // px a finger travels around the circle before a twist engages
const SAMPLE_MS = 120; // window used to measure the speed of a flick
const COAST_TAU = 325; // ms, the usual iOS deceleration

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Take the dead zone out of a value, so movement starts from zero when it engages
const past = (v, dead) => Math.sign(v) * Math.max(0, Math.abs(v) - dead);

export class MapGestures {
  // opts: surface(target) says whether a touch there belongs to the map; onTap(point), onMove(), onStart(),
  // requestRender(), bounds (Box3 the view may wander over), maxDistance(), flyTo(view, ms)
  constructor(el, camera, controls, opts) {
    Object.assign(this, { el, camera, controls, opts });
    this.pts = new Map(); // pointerId -> { x, y }
    this.mode = null; // 'wait' | 'pan' | 'two' | 'map' | 'tilt'
    this.samples = [];
    this.ray = new THREE.Raycaster();
    this.coast = null;
    this.muteClicksUntil = 0;

    const on = (type, fn, o) => el.addEventListener(type, fn, { capture: true, ...o });
    on('pointerdown', (e) => this._down(e));
    on('pointermove', (e) => this._move(e));
    on('pointerup', (e) => this._up(e, false));
    on('pointercancel', (e) => this._up(e, true));
    on('lostpointercapture', (e) => this._up(e, true));
    // A drag that began on a room label must not also press the label
    on('click', (e) => {
      if (performance.now() < this.muteClicksUntil && opts.surface(e.target)) { e.stopPropagation(); e.preventDefault(); }
    });
    // Keep Safari and the Home Assistant app from scrolling, refreshing or zooming the page underneath
    on('touchmove', (e) => { if (opts.surface(e.target) && e.cancelable) e.preventDefault(); }, { passive: false });
    this._bindTrackpad(on);
  }

  get active() { return this.pts.size > 0; }

  // Drop any touch in progress and stop coasting
  cancel() { this.pts.clear(); this.mode = null; this.samples = []; this.coast = null; }

  stopCoast() { this.coast = null; }

  // ---------- pointers ----------
  _down(e) {
    if (e.pointerType === 'mouse') { this.coast = null; return; }
    if (!this.opts.surface(e.target)) return;
    e.stopPropagation();
    if (e.pointerType === 'pen') e.target.setPointerCapture(e.pointerId);
    this._apply();
    const now = performance.now();
    if (!this.pts.size) {
      this.t0 = now;
      this.maxFingers = 0;
      this.dragged = false;
      // Touching a coasting view catches it; that touch is not a tap
      this.caught = !!this.coast;
      this.samples = [];
      this.liftT = 0;
    }
    this.coast = null;
    this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.maxFingers = Math.max(this.maxFingers, this.pts.size);
    this._rebase();
  }

  _move(e) {
    const p = this.pts.get(e.pointerId);
    if (!p) return;
    e.stopPropagation();
    p.x = e.clientX; p.y = e.clientY;
    // Both fingers report separately; apply them together on the next frame
    this.dirty = true;
    this.opts.requestRender();
  }

  _up(e, cancelled) {
    const p = this.pts.get(e.pointerId);
    if (!p) return;
    e.stopPropagation();
    if (!cancelled) { p.x = e.clientX; p.y = e.clientY; this.dirty = true; }
    this._apply();
    this.pts.delete(e.pointerId);
    const now = performance.now();
    if (this.dragged || this.caught) this.muteClicksUntil = now + 350;
    if (cancelled) { this.samples = []; this.dragged = true; }
    if (this.pts.size) {
      // Fingers rarely lift at the same instant; remember when the first one left
      if (!this.liftT) this.liftT = now;
      this._rebase();
      return;
    }
    this.mode = null;
    if (this.dragged) { this._release(now); return; }
    if (this.caught || now - this.t0 > TAP_MS) return;
    if (this.maxFingers === 1) {
      if (e.target === this.controls.domElement) this.opts.onTap({ clientX: p.x, clientY: p.y });
    } else if (this.maxFingers === 2) {
      this.muteClicksUntil = now + 350;
      this._zoomOut();
    }
  }

  // Start measuring afresh from where the fingers are now, so adding or lifting one never jumps
  _rebase() {
    const f = this._fingers();
    this.dirty = false;
    this.base = f.map((p) => ({ x: p.x, y: p.y }));
    this.baseT = performance.now();
    this.mode = f.length > 1 ? 'two' : f.length ? 'wait' : null;
  }

  _fingers() { return [...this.pts.values()].slice(0, 2); }

  // ---------- per frame ----------
  // Called by the card before each render
  frame(now) {
    this._apply();
    if (this.coast) this._coastStep(now);
    // A lone still finger keeps a two-finger tilt waiting; look again next frame
    if (this.mode === 'two' && this.pending) this.opts.requestRender();
  }

  _apply() {
    if (!this.dirty && !this.pending) return;
    this.dirty = false;
    this.pending = false;
    const f = this._fingers();
    if (!f.length) return;
    if (this.mode === 'wait') {
      const d = Math.hypot(f[0].x - this.base[0].x, f[0].y - this.base[0].y);
      if (d < SLOP) return;
      this._begin('pan', f);
    } else if (this.mode === 'two') {
      const kind = this._classify(f);
      if (!kind) return;
      this._begin(kind, f);
    }
    if (this.mode === 'tilt') this._tilt(f); else this._map(f);
  }

  // Two fingers sliding up or down together tilt; anything else pans, zooms and turns
  _classify(f) {
    const [a, b] = f.map((p, i) => ({ x: p.x - this.base[i].x, y: p.y - this.base[i].y }));
    const la = Math.hypot(a.x, a.y), lb = Math.hypot(b.x, b.y);
    const most = Math.max(la, lb), least = Math.min(la, lb);
    if (most < SLOP) return null;
    const vertical = (v) => Math.abs(v.y) > 1.5 * Math.abs(v.x);
    const sx = Math.abs(this.base[1].x - this.base[0].x), sy = Math.abs(this.base[1].y - this.base[0].y);
    const sideBySide = sx > sy * 0.8;
    if (sideBySide && least < 3 && vertical(la > lb ? a : b) && most < 24 && performance.now() - this.baseT < 250) {
      this.pending = true; // one finger has started; give the other a moment
      return null;
    }
    if (sideBySide && vertical(a) && vertical(b) && a.y * b.y > 0 && least > most * 0.4) return 'tilt';
    return 'map';
  }

  _begin(mode, f) {
    this.mode = mode;
    if (!this.dragged) { this.dragged = true; this.opts.onStart(); }
    this.base = f.map((p) => ({ x: p.x, y: p.y }));
    this.liftT = 0;
    const c = this._center(f);
    this.lastY = c.y;
    this.zoomOn = this.twistOn = false;
    this.twist = 0;
    if (f.length > 1) {
      this.spread0 = this._spread(f);
      this.angle = this._angle(f);
      this.lnPrev = this.twPrev = 0;
    }
    // Grabbing above the horizon line holds on to the floor just below it instead
    this.camera.updateMatrixWorld();
    this.grabY = this._grabOffset(c);
    this.anchor = this._floor(c.x, c.y + this.grabY);
  }

  _center(f) {
    const n = f.length;
    return { x: f.reduce((s, p) => s + p.x, 0) / n, y: f.reduce((s, p) => s + p.y, 0) / n };
  }

  _spread(f) { return Math.max(20, Math.hypot(f[1].x - f[0].x, f[1].y - f[0].y)); }

  _angle(f) { return Math.atan2(f[1].y - f[0].y, f[1].x - f[0].x); }

  _map(f) {
    let zoom = 0, turn = 0;
    if (f.length > 1) {
      const spread = this._spread(f);
      const ln = Math.log(spread / this.spread0);
      const ang = this._angle(f);
      this.twist += wrap(ang - this.angle);
      this.angle = ang;
      // A clear pinch makes an accidental twist harder to start, and the other way round
      const zDead = ZOOM_DEADZONE * (this.twistOn ? 2.5 : 1);
      const tDead = clamp((TWIST_ARC / (spread / 2)) * (this.zoomOn ? 1.25 : 1), 0.1, 0.35);
      if (!this.zoomOn && Math.abs(ln) > zDead) { this.zoomOn = true; this.zDead = zDead; }
      if (!this.twistOn && Math.abs(this.twist) > tDead) { this.twistOn = true; this.tDead = tDead; }
      if (this.zoomOn) { const v = past(ln, this.zDead); zoom = -(v - this.lnPrev); this.lnPrev = v; }
      if (this.twistOn) { const v = past(this.twist, this.tDead); turn = v - this.twPrev; this.twPrev = v; }
    }
    const c = this._center(f);
    const done = this._zoomTurn(this.anchor, zoom, turn);
    const under = this._floor(c.x, c.y + this.grabY);
    const dx = this.anchor.x - under.x, dz = this.anchor.z - under.z;
    const held = this._shift(dx, dz);
    // At the edge of the map, take a new hold so dragging back responds at once
    if (held) this.anchor = this._floor(c.x, c.y + this.grabY);
    this._sample({ zoom: done, turn, dx: held ? 0 : dx, dz: held ? 0 : dz, tilt: 0 });
    this._commit();
  }

  _tilt(f) {
    const c = this._center(f);
    const tilt = -((c.y - this.lastY) / this.el.clientHeight) * TILT_RATE;
    this.lastY = c.y;
    this._sample({ zoom: 0, turn: 0, dx: 0, dz: 0, tilt: this._pitch(tilt) });
    this._commit();
  }

  // ---------- camera moves ----------
  // Point of the floor plane (at the height of the orbit target) under a screen position
  _floor(x, y) {
    const d = this._dir(x, y);
    const cam = this.camera.position, drop = cam.y - this.controls.target.y;
    const flat = Math.hypot(d.x, d.z) || 1e-6;
    const run = drop / Math.max(-d.y / flat, MIN_SLOPE);
    return new THREE.Vector3(cam.x + (d.x / flat) * run, this.controls.target.y, cam.z + (d.z / flat) * run);
  }

  _dir(x, y) {
    const r = this.el.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.camera);
    return this.ray.ray.direction;
  }

  _grabOffset(c) {
    let off = 0;
    const h = this.el.clientHeight;
    for (; off < h; off += 8) {
      const d = this._dir(c.x, c.y + off);
      if (-d.y / (Math.hypot(d.x, d.z) || 1e-6) > MIN_SLOPE * 1.3) break;
    }
    return off;
  }

  // Scale and spin camera and target together about a floor point: that point stays put on screen
  _zoomTurn(a, zoom, turn) {
    const cam = this.camera.position, tgt = this.controls.target;
    const dist = cam.distanceTo(tgt);
    const max = Math.max(this.opts.maxDistance(), dist);
    const next = clamp(dist * Math.exp(zoom), Math.min(MIN_DIST, dist), max);
    const s = next / dist, up = THREE.Object3D.DEFAULT_UP;
    for (const v of [cam, tgt]) v.sub(a).multiplyScalar(s).applyAxisAngle(up, turn).add(a);
    this._look();
    return Math.log(s);
  }

  // Slide the view; returns true when the edge of the map stopped it
  _shift(dx, dz) {
    const tgt = this.controls.target, b = this.opts.bounds;
    const x = clamp(tgt.x + dx, Math.min(b.min.x, tgt.x), Math.max(b.max.x, tgt.x));
    const z = clamp(tgt.z + dz, Math.min(b.min.z, tgt.z), Math.max(b.max.z, tgt.z));
    const held = Math.abs(x - tgt.x - dx) + Math.abs(z - tgt.z - dz) > 1e-6;
    this.camera.position.x += x - tgt.x;
    this.camera.position.z += z - tgt.z;
    tgt.x = x; tgt.z = z;
    this._look();
    return held;
  }

  _pitch(tilt) {
    const tgt = this.controls.target;
    const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(tgt));
    const was = s.phi;
    s.phi = clamp(s.phi + tilt, MIN_POLAR, MAX_POLAR);
    this.camera.position.setFromSpherical(s).add(tgt);
    this._look();
    return s.phi - was;
  }

  _look() { this.camera.lookAt(this.controls.target); this.camera.updateMatrixWorld(); }

  _commit() {
    this.controls.update();
    this.opts.onMove();
    this.opts.requestRender();
  }

  // ---------- coasting ----------
  _sample(d) {
    // Lifting a finger reports its last position again; counting that as movement would dilute the speed
    if (!Object.values(d).some((v) => Math.abs(v) > 1e-9)) return;
    this.samples.push({ ...d, t: performance.now() });
    if (this.samples.length > 60) this.samples.shift();
  }

  _release(now) {
    // Both fingers of a twist lifting a moment apart still count as one flick
    const end = this.liftT && now - this.liftT < 150 ? this.liftT : now;
    const recent = this.samples.filter((s) => end - s.t < SAMPLE_MS);
    this.samples = [];
    if (recent.length < 2 || end - recent[recent.length - 1].t > 70) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The first sample's movement happened before its timestamp
    const span = Math.max(16, recent[recent.length - 1].t - recent[0].t);
    const v = { zoom: 0, turn: 0, dx: 0, dz: 0, tilt: 0 };
    for (const s of recent.slice(1)) for (const k in v) v[k] += s[k] / span;
    const dist = this.camera.position.distanceTo(this.controls.target);
    const speed = Math.hypot(v.dx, v.dz), top = dist * 0.004;
    if (speed > top) { v.dx *= top / speed; v.dz *= top / speed; }
    v.zoom = clamp(v.zoom, -0.004, 0.004) * 0.6;
    v.turn = clamp(v.turn, -0.005, 0.005) * 0.4;
    v.tilt = clamp(v.tilt, -0.004, 0.004) * 0.5;
    if (speed < dist * 0.00004) v.dx = v.dz = 0;
    if (Math.abs(v.zoom) < 0.0003) v.zoom = 0;
    if (Math.abs(v.turn) < 0.0003) v.turn = 0;
    if (Math.abs(v.tilt) < 0.0003) v.tilt = 0;
    if (!Object.values(v).some(Boolean)) return;
    this.coast = { v, t: now, t0: now, anchor: this.anchor };
    this.opts.requestRender();
  }

  _coastStep(now) {
    const c = this.coast;
    // Exact travel of an exponential slowdown, so it feels the same at 60 and 120 Hz
    const k = COAST_TAU * (Math.exp(-(c.t - c.t0) / COAST_TAU) - Math.exp(-(now - c.t0) / COAST_TAU));
    c.t = now;
    if (k > 0) {
      if (c.v.zoom || c.v.turn) this._zoomTurn(c.anchor, c.v.zoom * k, c.v.turn * k);
      if ((c.v.dx || c.v.dz) && this._shift(c.v.dx * k, c.v.dz * k)) c.v.dx = c.v.dz = 0;
      if (c.v.tilt) this._pitch(c.v.tilt * k);
    }
    if (now - c.t0 > COAST_TAU * 5) this.coast = null;
    this._commit();
  }

  _zoomOut() {
    const cam = this.camera.position, tgt = this.controls.target;
    const dist = cam.distanceTo(tgt);
    const next = Math.min(dist * 1.7, Math.max(dist, this.opts.maxDistance()));
    if (next <= dist * 1.01) return;
    const pos = cam.clone().sub(tgt).multiplyScalar(next / dist).add(tgt);
    this.opts.onStart();
    this.opts.flyTo({ pos, target: tgt.clone() }, 320);
    this.opts.onMove();
  }

  // ---------- trackpad ----------
  // Safari reports trackpad pinch and twist (Magic Keyboard, Mac) as gesture events. It also sends them
  // alongside touches, which are already handled above.
  _bindTrackpad(on) {
    let last = null;
    on('gesturestart', (e) => {
      e.preventDefault();
      last = null;
      if (this.active || e.target !== this.controls.domElement) return;
      this.coast = null;
      this.opts.onStart();
      this.camera.updateMatrixWorld();
      last = { scale: 1, rotation: 0, a: this._floor(e.clientX, e.clientY + this._grabOffset({ x: e.clientX, y: e.clientY })) };
    }, { passive: false });
    on('gesturechange', (e) => {
      e.preventDefault();
      if (!last || this.active) return;
      const scale = e.scale || 1, rotation = e.rotation || 0;
      this._zoomTurn(last.a, -Math.log(scale / last.scale), THREE.MathUtils.degToRad(rotation - last.rotation));
      last.scale = scale; last.rotation = rotation;
      this._commit();
    }, { passive: false });
    on('gestureend', (e) => { e.preventDefault(); last = null; }, { passive: false });
  }
}
