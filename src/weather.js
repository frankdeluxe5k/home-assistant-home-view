import * as THREE from 'three';

// Outdoor light and weather: how bright it is outside (sun elevation plus cloud cover) shows in the window glass,
// in soft daylight on the balcony and on the floors inside the windows, and rain or snow falls just past the balcony.
// Both windows face north, so the light is diffuse: no hard sun patches.

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// How much each weather condition dims the daylight, and how grey it makes it
const CONDITIONS = {
  'clear-night': [1, 0], sunny: [1, 0], windy: [0.95, 0.1], 'windy-variant': [0.85, 0.3], partlycloudy: [0.85, 0.25],
  cloudy: [0.65, 0.7], fog: [0.6, 0.85], rainy: [0.55, 0.8], pouring: [0.45, 0.9], snowy: [0.72, 0.75],
  'snowy-rainy': [0.55, 0.8], hail: [0.5, 0.85], lightning: [0.5, 0.8], 'lightning-rainy': [0.45, 0.9], exceptional: [0.8, 0.5],
};
const PRECIP = { rainy: 'rain', pouring: 'rain', 'lightning-rainy': 'rain', hail: 'rain', snowy: 'snow', 'snowy-rainy': 'snow' };

const C = {
  night: new THREE.Color('#1a2340'), dusk: new THREE.Color('#f39a6a'), day: new THREE.Color('#d4e6ff'),
  overcast: new THREE.Color('#b9bfc9'), warmPatch: new THREE.Color('#ffc59a'), coolPatch: new THREE.Color('#dce8ff'),
};

// The volume the rain or snow falls through: just past the railing, drifting a little onto the balcony
const VOL = { x1: 12.9, x2: 22.6, z1: -2.6, z2: 1.4, y1: 0, y2: 8.6 };

function fadeTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Outdoors {
  constructor(scene, glassMaterial, baseBackground) {
    this.scene = scene;
    this.glass = glassMaterial;
    this.bg0 = new THREE.Color(baseBackground);
    this.bgDay = this.bg0.clone().lerp(new THREE.Color('#2a3a52'), 0.55);
    this.key = '';
    this.precip = null;
    this.animating = false;

    // Soft daylight on the floor inside each window, brightest at the glass and fading into the room
    const tex = fadeTexture();
    this.patches = [];
    const patch = (x1, x2, zGlass, depth, y, strength) => {
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffffff' });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, depth), mat);
      m.rotation.x = -Math.PI / 2; // texture top (bright) ends up at -z, the window side
      m.position.set((x1 + x2) / 2, y, zGlass + depth / 2);
      m.renderOrder = 2;
      scene.add(m);
      this.patches.push({ mat, strength });
    };
    patch(3.0, 9.8, 2.05, 4.5, 0.03, 0.55);   // bedroom, under the window
    patch(16.5, 20.5, 7.85, 4.0, 0.03, 0.5);  // living room, inside the balcony slider
    // The open balcony gets an even wash
    const washMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffffff' });
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 7.5), washMat);
    wash.rotation.x = -Math.PI / 2;
    wash.position.set(17.45, 0.04, 3.95);
    wash.renderOrder = 2;
    scene.add(wash);
    this.patches.push({ mat: washMat, strength: 0.42 });
  }

  // state: { elevation, condition }
  update(elevation, condition) {
    const key = `${Math.round(elevation * 2)}|${condition}`;
    if (key === this.key) return false;
    this.key = key;
    const [dim, grey] = CONDITIONS[condition] || [0.85, 0.3];
    const day = smooth(-6, 10, elevation);           // 0 at night, 1 in full daylight
    const low = day > 0 ? 1 - smooth(0, 18, elevation) : 0; // low sun: warmer light
    const lit = day * dim;

    const sky = C.night.clone().lerp(C.day, day).lerp(C.dusk, low * (1 - grey) * 0.75).lerp(C.overcast, grey * day * 0.8);
    this.glass.emissive.copy(sky);
    this.glass.emissiveIntensity = 0.1 + lit * 0.85;
    this.glass.opacity = 0.22 + lit * 0.2;

    const patchColor = C.coolPatch.clone().lerp(C.warmPatch, low * (1 - grey)).lerp(C.overcast, grey * 0.6);
    for (const p of this.patches) {
      p.mat.color.copy(patchColor);
      p.mat.opacity = lit * p.strength;
    }
    this.scene.background.copy(this.bg0).lerp(this.bgDay, lit);

    this.setPrecip(PRECIP[condition] || null, day);
    return true;
  }

  setPrecip(kind, day) {
    if (this.precip && this.precip.kind === kind) { this.precip.mat.opacity = this.precip.base * (0.55 + 0.45 * day); return; }
    if (this.precip) { this.scene.remove(this.precip.obj); this.precip.obj.geometry.dispose(); this.precip.mat.dispose(); this.precip = null; }
    this.animating = !!kind;
    if (!kind) return;
    const rnd = (a, b) => a + Math.random() * (b - a);
    if (kind === 'rain') {
      const n = 170, pos = new Float32Array(n * 6), drops = [];
      for (let i = 0; i < n; i++) drops.push({ x: rnd(VOL.x1, VOL.x2), y: rnd(VOL.y1, VOL.y2), z: rnd(VOL.z1, VOL.z2), v: rnd(17, 23) });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.LineBasicMaterial({ color: '#c3d4ea', transparent: true, opacity: 0.3, depthWrite: false });
      const obj = new THREE.LineSegments(geo, mat);
      obj.frustumCulled = false;
      this.precip = { kind, obj, mat, base: 0.3, drops, pos };
    } else {
      const n = 150, pos = new Float32Array(n * 3), drops = [];
      for (let i = 0; i < n; i++) drops.push({ x: rnd(VOL.x1, VOL.x2), y: rnd(VOL.y1, VOL.y2), z: rnd(VOL.z1, VOL.z2), v: rnd(1.6, 2.6), ph: rnd(0, 6.28) });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: '#f4f7ff', size: 0.09, transparent: true, opacity: 0.6, depthWrite: false });
      const obj = new THREE.Points(geo, mat);
      obj.frustumCulled = false;
      this.precip = { kind, obj, mat, base: 0.6, drops, pos };
    }
    this.precip.mat.opacity = this.precip.base * (0.55 + 0.45 * day);
    this.scene.add(this.precip.obj);
    this.tick(0);
  }

  tick(dt) {
    const p = this.precip;
    if (!p) return;
    const t = performance.now() / 1000;
    const span = VOL.y2 - VOL.y1;
    p.drops.forEach((d, i) => {
      d.y -= d.v * dt;
      if (d.y < VOL.y1) { d.y += span; d.x = VOL.x1 + Math.random() * (VOL.x2 - VOL.x1); }
      if (p.kind === 'rain') {
        const o = i * 6;
        p.pos[o] = d.x; p.pos[o + 1] = d.y; p.pos[o + 2] = d.z;
        p.pos[o + 3] = d.x + 0.06; p.pos[o + 4] = d.y + 0.55; p.pos[o + 5] = d.z;
      } else {
        const o = i * 3;
        p.pos[o] = d.x + Math.sin(t * 0.9 + d.ph) * 0.25; p.pos[o + 1] = d.y; p.pos[o + 2] = d.z + Math.cos(t * 0.7 + d.ph) * 0.15;
      }
    });
    p.obj.geometry.attributes.position.needsUpdate = true;
  }
}
