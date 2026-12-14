import { Outdoors } from './weather.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as L from './layout.js';
import { buildLegoWall } from './detail.js';
import { MapGestures } from './gestures.js';
import { buildFurniture, buildLamp, buildStringLights } from './furniture.js';

const VERSION = '0.3.0';
const DEFAULT_ON_RGB = [255, 196, 137];
const OVERVIEW_POLAR = 0.78; // radians from straight down
const WALL_H = L.WALL_HEIGHT;
const FADED = 0.14; // wall opacity when it blocks the view

const CSS = `
:host { display: block; }
.card { position: relative; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px);
  background: var(--hv-background, #0e1117); height: var(--hv-height, 75vh); min-height: 420px;
  font-family: var(--primary-font-family, -apple-system, system-ui, sans-serif); color: #e9ecf1;
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  touch-action: none; }
canvas { display: block; width: 100%; height: 100%; outline: none; }
.overlay { position: absolute; inset: 0; pointer-events: none; }
.room-label { position: absolute; transform: translate(-50%, -50%); font-size: 12px; font-weight: 500;
  letter-spacing: .02em; padding: 3px 9px; border-radius: 999px; background: rgba(14,17,23,.62);
  border: 1px solid rgba(255,255,255,.12); white-space: nowrap; pointer-events: auto; cursor: pointer; }
.top { position: absolute; left: 12px; top: 12px; display: flex; gap: 8px; align-items: center; pointer-events: auto; }
.compass { position: absolute; right: 12px; top: 12px; width: 44px; height: 44px; padding: 0; border-radius: 50%;
  background: rgba(14,17,23,.72); border: 1px solid rgba(255,255,255,.16); cursor: pointer; pointer-events: auto;
  display: flex; align-items: center; justify-content: center; transition: opacity .2s, visibility .2s; }
@media (max-width: 700px) { .compass { top: 58px; } } /* below the buttons, clear of the room name */
.compass.off { opacity: 0; visibility: hidden; pointer-events: none; }
.compass svg { width: 26px; height: 26px; }
.btn { font: inherit; font-size: 13px; color: #e9ecf1; background: rgba(14,17,23,.72);
  border: 1px solid rgba(255,255,255,.16); border-radius: 999px; padding: 6px 12px; cursor: pointer; }
.btn[hidden] { display: none; }
.btn.on { border-color: rgba(242,162,58,.55); color: var(--hv-accent, #f2a23a); }
.title { font-size: 15px; font-weight: 500; text-shadow: 0 1px 3px rgba(0,0,0,.6); }
.panel { position: absolute; box-sizing: border-box; width: 236px; padding: 12px; border-radius: 14px; pointer-events: auto;
  background: rgba(20,23,31,.94); border: 1px solid rgba(255,255,255,.14);
  box-shadow: 0 10px 30px rgba(0,0,0,.45); }
.panel[hidden] { display: none; }
.panel-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.panel-name { flex: 1; font-size: 14px; font-weight: 500; line-height: 1.2; }
.x { background: none; border: 0; color: #9aa3b2; font-size: 18px; cursor: pointer; padding: 0 2px; line-height: 1; }
.switch { position: relative; width: 40px; height: 22px; border-radius: 999px; background: #3a4050;
  border: 0; cursor: pointer; flex: none; transition: background .15s; }
.switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px;
  border-radius: 50%; background: #fff; transition: transform .15s; }
.switch.on { background: var(--hv-accent, #f2a23a); }
.switch.on::after { transform: translateX(18px); }
.row { display: flex; align-items: center; gap: 8px; margin: 8px 0; font-size: 12px; color: #aab2c0; }
.row input[type=range] { flex: 1; min-width: 0; width: 100%; accent-color: var(--hv-accent, #f2a23a); }
.bri-val { width: 34px; text-align: right; font-variant-numeric: tabular-nums; }
.wheel-wrap { display: flex; justify-content: center; margin-top: 6px; }
.wheel { width: 150px; height: 150px; border-radius: 50%; cursor: crosshair; touch-action: none; }
.whites { display: flex; gap: 6px; justify-content: center; margin-top: 8px; }
.white { width: 30px; height: 18px; border-radius: 6px; border: 1px solid rgba(255,255,255,.25); cursor: pointer; }
.unavail { font-size: 12px; color: #e7a0a0; }
.menu { position: absolute; left: 12px; top: 54px; bottom: 12px; width: 224px; box-sizing: border-box; padding: 8px;
  overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; pointer-events: auto;
  background: rgba(14,17,23,.46); -webkit-backdrop-filter: blur(12px) saturate(1.2); backdrop-filter: blur(12px) saturate(1.2);
  border: 1px solid rgba(255,255,255,.12); border-radius: 14px; scrollbar-width: none; }
.menu::-webkit-scrollbar { display: none; }
.menu[hidden] { display: none; }
.menu-head { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #8d96a6; padding: 4px 6px 8px; }
.scene { border-radius: 10px; border: 1px solid transparent; margin-bottom: 4px; transition: background .15s, border-color .15s; }
.scene.active { background: rgba(242,162,58,.10); border-color: rgba(242,162,58,.38); }
.scene-row { display: flex; align-items: center; gap: 4px; min-height: 44px; }
.bulb { flex: none; width: 40px; height: 40px; border: 0; border-radius: 50%; background: none; cursor: pointer;
  display: grid; place-items: center; color: #6f7888; }
.bulb svg { width: 22px; height: 22px; }
.scene.active .bulb { color: var(--hv-accent, #f2a23a); filter: drop-shadow(0 0 6px rgba(242,162,58,.7)); }
.scene-name { flex: 1; min-width: 0; text-align: left; font: inherit; font-size: 14px; color: #e9ecf1; background: none; border: 0;
  padding: 10px 4px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
.scene-name span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chev { color: #8d96a6; font-size: 12px; transition: transform .15s; }
.scene.open .chev { transform: rotate(90deg); }
.members { padding: 0 6px 8px 12px; }
.members[hidden] { display: none; }
.member { display: flex; align-items: center; gap: 8px; min-height: 34px; font-size: 12.5px; color: #c4cbd6; }
.member .dot { flex: none; width: 10px; height: 10px; border-radius: 50%; background: #3d4048; box-shadow: none; }
.member .mname { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; padding: 6px 0; }
.scenes[hidden], .rooms[hidden] { display: none; }
.room-item { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; margin-bottom: 4px; padding: 8px 10px;
  box-sizing: border-box; font: inherit; color: #e9ecf1; text-align: left; background: none; cursor: pointer;
  border: 1px solid transparent; border-radius: 10px; }
.room-item .rname { flex: 1; font-size: 14px; }
.room-item .rcount { font-size: 11.5px; color: #8d96a6; }
.room-item.active { background: rgba(242,162,58,.10); border-color: rgba(242,162,58,.38); }
.title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.member .switch { transform: scale(.8); transform-origin: right center; }
`;

function hsvToRgb(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  };
  return [Math.round(f(5) * 255), Math.round(f(3) * 255), Math.round(f(1) * 255)];
}

function throttle(fn, ms) {
  let last = 0, timer = null, pending = null;
  return (...args) => {
    pending = args;
    const now = Date.now();
    const run = () => { last = Date.now(); timer = null; fn(...pending); };
    if (now - last >= ms) run();
    else if (!timer) timer = setTimeout(run, ms - (now - last));
  };
}

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,.55)');
  grad.addColorStop(0.6, 'rgba(255,255,255,.14)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const FLOOR_COLORS = { wood: '#8c6d52', carpet: '#5d6068', outdoor: '#6f7378' };

class HomeViewCard extends HTMLElement {
  static getStubConfig() { return {}; }

  setConfig(config) {
    this._config = config || {};
  }

  getCardSize() { return 9; }

  getGridOptions() { return { columns: 'full', min_rows: 6 }; }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    this._syncStates();
  }

  connectedCallback() {
    if (this._built) { this._resize(); this._requestRender(); }
  }

  disconnectedCallback() {
    if (this._gestures) this._gestures.cancel();
  }

  // ---------- build ----------
  _build() {
    this._built = true;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <div class="card">
        <canvas></canvas>
        <div class="overlay">
          <div class="labels"></div>
          <div class="top">
            <button class="btn menu-btn" data-tab="scenes">&#9776; Scenes</button>
            <button class="btn menu-btn" data-tab="rooms">Rooms</button>
            <button class="btn back" hidden>&#8592; Home</button>
            <div class="title"></div>
          </div>
          <button class="compass off" aria-label="Straighten the view"><svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l4 10H8z" fill="#ff5d4d"/><path d="M12 22l4-10H8z" fill="#c9ced8"/></svg></button>
          <div class="menu" hidden><div class="menu-head"></div><div class="scenes"></div><div class="rooms"></div></div>
          <div class="panel" hidden></div>
        </div>
      </div>`;
    this._el = {
      card: root.querySelector('.card'),
      canvas: root.querySelector('canvas'),
      labels: root.querySelector('.labels'),
      back: root.querySelector('.back'),
      compass: root.querySelector('.compass'),
      needle: root.querySelector('.compass svg'),
      title: root.querySelector('.title'),
      panel: root.querySelector('.panel'),
      menu: root.querySelector('.menu'),
      scenes: root.querySelector('.scenes'),
      rooms: root.querySelector('.rooms'),
      menuHead: root.querySelector('.menu-head'),
      menuBtns: [...root.querySelectorAll('.menu-btn')],
    };
    this._tab = 'scenes';
    for (const b of this._el.menuBtns) {
      b.addEventListener('click', () => {
        const t = b.dataset.tab;
        this._setMenu(this._el.menu.hidden || this._tab !== t, t);
      });
    }
    this._buildRoomList();
    this._open = new Set();
    if (this._config.height) this._el.card.style.setProperty('--hv-height', this._config.height);
    this._el.back.addEventListener('click', () => this._goOverview());
    this._el.compass.addEventListener('click', () => this._straighten());

    const renderer = new THREE.WebGLRenderer({ canvas: this._el.canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    this._renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(this._config.background || '#0e1117');
    this._scene = scene;

    this._camera = new THREE.PerspectiveCamera(38, 1, 0.5, 400);
    const controls = new OrbitControls(this._camera, this._el.canvas);
    controls.enableDamping = false;
    controls.maxPolarAngle = 1.3;
    controls.minDistance = 8;
    controls.maxDistance = 140;
    controls.screenSpacePanning = false;
    controls.addEventListener('change', () => this._requestRender());
    this._controls = controls;

    scene.add(new THREE.HemisphereLight('#c9d4ff', '#2a2420', 0.9));
    const sun = new THREE.DirectionalLight('#ffffff', 1.1);
    sun.position.set(-20, 40, 10);
    scene.add(sun);

    this._glowTex = makeGlowTexture();
    this._pickables = [];
    this._roomFloors = [];
    this._lightObjs = new Map();

    this._buildFloors();
    this._buildWalls();
    this._buildFurniture();
    buildLegoWall(this._scene);
    this._buildLights();
    this._buildFixtures();
    this._buildRoomLabels();
    this._outdoors = new Outdoors(scene, this._glassMat, this._config.background || '#0e1117');

    this._bounds = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(25.5, 2, 36.5));
    this._view = { room: null };
    this._anim = null;

    this._bindPointer();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(this._el.card);
    this._resize();
    this._goOverview(true);
  }

  _buildFloors() {
    const mats = {};
    const mat = (kind) => mats[kind] || (mats[kind] = new THREE.MeshStandardMaterial({ color: FLOOR_COLORS[kind] || '#777', roughness: 0.95 }));
    const addFloor = (r, room) => {
      const w = r.x2 - r.x1, d = r.z2 - r.z1;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), mat(r.floor));
      m.position.set(r.x1 + w / 2, -0.1, r.z1 + d / 2);
      if (room) { m.userData.room = room; this._roomFloors.push(m); }
      this._scene.add(m);
    };
    L.rooms.forEach((r) => addFloor(r, r));
    L.extraFloors.forEach((r) => addFloor(r, null));
    // Base slab under everything
    const base = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.5, 34.4), new THREE.MeshStandardMaterial({ color: '#1b1f27', roughness: 1 }));
    base.position.set(12.5, -0.46, 17);
    this._scene.add(base);
  }

  _buildWalls() {
    const t = 0.35;
    this._walls = [];
    const capMat = new THREE.MeshStandardMaterial({ color: '#3a3f4a', roughness: 1, transparent: true });
    const addWall = (x1, z1, x2, z2, y1, y2, color) => {
      const len = Math.hypot(x2 - x1, z2 - z1) + t;
      const side = new THREE.MeshStandardMaterial({ color, roughness: 0.9, transparent: true });
      const top = capMat.clone();
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, y2 - y1, t), [side, side, top, side, side, side]);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      m.renderOrder = 2;
      this._scene.add(m);
      this._walls.push({ mesh: m, mats: [side, top], mid: new THREE.Vector2((x1 + x2) / 2, (z1 + z2) / 2), seg: [x1, z1, x2, z2], op: 1 });
    };
    const onBalcony = (x1, z1, x2, z2) => Math.max(z1, z2) <= 7.9 && Math.min(x1, x2) >= 12.8 && !(z1 === 7.8 && z2 === 7.8);
    for (const [x1, z1, x2, z2] of L.walls) addWall(x1, z1, x2, z2, 0, WALL_H, onBalcony(x1, z1, x2, z2) ? '#4d5a5c' : '#d8d4cc');
    for (const [x1, z1, x2, z2, y1, y2] of L.headers) addWall(x1, z1, x2, z2, y1, y2, '#d8d4cc');
    const glassMat = this._glassMat = new THREE.MeshStandardMaterial({ color: '#9ec3d8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false });
    for (const [x1, z1, x2, z2, y1, y2] of L.glass) {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, y2 - y1, 0.06), glassMat);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      this._scene.add(m);
    }
    // Balcony railing
    const rail = new THREE.MeshStandardMaterial({ color: '#555b66', roughness: 0.6 });
    const r = new THREE.Mesh(new THREE.BoxGeometry(9.1, 3, 0.15), rail);
    r.position.set(17.45, 1.5, 0.2);
    this._scene.add(r);
  }

  // Fade walls that sit between the camera and what it is looking at.
  _updateWallFade() {
    const cam = this._camera.position, tgt = this._controls.target;
    const dir = new THREE.Vector2(tgt.x - cam.x, tgt.z - cam.z);
    if (dir.lengthSq() < 1e-6) dir.set(0, -1); else dir.normalize();
    const room = this._view.room;
    const focus = room ? new THREE.Vector2((room.x1 + room.x2) / 2, (room.z1 + room.z2) / 2) : new THREE.Vector2(tgt.x, tgt.z);
    const camXZ = new THREE.Vector2(cam.x, cam.z);
    let moving = false;
    for (const w of this._walls) {
      // How far toward the camera this wall sits, measured from the focus point
      const toward = -w.mid.clone().sub(focus).dot(dir);
      let target = 1;
      if (room) {
        const pad = 0.6;
        const [x1, z1, x2, z2] = w.seg;
        const inX = Math.max(x1, x2) >= room.x1 - pad && Math.min(x1, x2) <= room.x2 + pad;
        const inZ = Math.max(z1, z2) >= room.z1 - pad && Math.min(z1, z2) <= room.z2 + pad;
        const onRoom = inX && inZ;
        const blocks = toward > 0.4 && w.mid.distanceTo(camXZ) < focus.distanceTo(camXZ) + 1;
        if (blocks) target = FADED;
        else if (!onRoom) target = 0.55;
      } else if (toward > 1.5) {
        target = FADED;
      }
      const next = w.op + (target - w.op) * 0.22;
      w.op = Math.abs(next - target) < 0.01 ? target : next;
      if (w.op !== target) moving = true;
      for (const m of w.mats) { m.opacity = w.op; m.depthWrite = w.op > 0.95; }
    }
    return moving;
  }

  _buildFurniture() {
    buildFurniture(this._scene, L.furniture);
    buildStringLights(this._scene, L.balconyStrings.pts, L.balconyStrings.y);
  }

  _buildLights() {
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    for (const def of L.lights) {
      const obj = { def, parts: {} };
      const grp = new THREE.Group();
      if (def.kind === 'strip' || def.kind === 'plug') {
        const runs = def.runs || [[def.from, def.to]];
        obj.parts.cores = []; obj.parts.glows = [];
        let anchorSum = new THREE.Vector3();
        for (const [from, to] of runs) {
        const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
        const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a).normalize();
        const core = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.07), new THREE.MeshBasicMaterial({ color: '#333' }));
        core.position.copy(mid);
        core.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
        grp.add(core);
        obj.parts.cores.push(core);
        const n = Math.max(2, Math.round(len / 1.2));
        for (let i = 0; i <= n; i++) {
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
          s.position.lerpVectors(a, b, i / n);
          s.scale.setScalar(2.2);
          grp.add(s);
          obj.parts.glows.push(s);
        }
        if (def.kind === 'plug') {
          const colors = ['#ff3b3b', '#2ee66b', '#3b8bff', '#ffd23b', '#ff5ce1'];
          obj.parts.bulbs = [];
          const count = Math.round(len / 0.7);
          for (let i = 0; i <= count; i++) {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
            bulb.position.lerpVectors(a, b, i / count);
            bulb.position.y -= 0.12 + 0.12 * Math.sin(i * 1.7);
            grp.add(bulb);
            obj.parts.bulbs.push(bulb);
          }
        }
        const hit = new THREE.Mesh(new THREE.BoxGeometry(len + 0.6, 1.4, 1.4), hitMat);
        hit.position.copy(mid);
        hit.quaternion.copy(core.quaternion);
        hit.userData.light = obj;
        grp.add(hit);
        this._pickables.push(hit);
        anchorSum.add(mid);
        }
        obj.anchor = anchorSum.multiplyScalar(1 / runs.length);
      } else {
        const p = new THREE.Vector3(...def.pos);
        const bulb = buildLamp(grp, def.style, def.pos);
        obj.parts.bulb = bulb;
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        glow.position.copy(p);
        glow.renderOrder = 3;
        grp.add(glow);
        obj.parts.glow = glow;
        const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshBasicMaterial({ map: this._glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(p.x, 0.03, p.z);
        grp.add(pool);
        obj.parts.pool = pool;
        const hit = new THREE.Mesh(new THREE.SphereGeometry(1.0, 8, 6), hitMat);
        hit.position.copy(p);
        hit.userData.light = obj;
        grp.add(hit);
        this._pickables.push(hit);
        obj.anchor = p;
      }
      this._scene.add(grp);
      this._lightObjs.set(def.entity, obj);
    }
  }

  _buildFixtures() {
    const m = new THREE.MeshStandardMaterial({ color: '#efefef', emissive: '#3a3a3a', roughness: 0.4 });
    const night = new THREE.MeshBasicMaterial({ color: '#c46be0' });
    for (const f of L.fixtures) {
      const geo = f.small ? new THREE.CylinderGeometry(0.15, 0.18, 0.4, 14) : new THREE.CylinderGeometry(0.6, 0.5, 0.15, 24);
      const s = new THREE.Mesh(geo, f.small ? night : m);
      s.position.set(...f.pos);
      this._scene.add(s);
    }
  }

  _buildRoomLabels() {
    this._roomLabels = [];
    for (const r of L.rooms) {
      if (r.id === 'balcony') continue;
      const el = document.createElement('div');
      el.className = 'room-label';
      el.textContent = r.name;
      el.addEventListener('click', (e) => { e.stopPropagation(); this._goRoom(r); });
      this._el.labels.appendChild(el);
      this._roomLabels.push({ el, room: r, pos: new THREE.Vector3((r.x1 + r.x2) / 2, 1.2, (r.z1 + r.z2) / 2) });
    }
  }

  // ---------- state ----------
  _stateOf(entity) {
    const s = this._hass && this._hass.states[entity];
    if (!s) return { available: false, on: false, rgb: DEFAULT_ON_RGB, bri: 0, modes: [] };
    const a = s.attributes || {};
    const on = s.state === 'on';
    const modes = a.supported_color_modes || (entity.startsWith('switch.') ? [] : ['onoff']);
    const bri = entity.startsWith('switch.') || modes.includes('onoff') ? (on ? 1 : 0) : on ? (a.brightness ?? 255) / 255 : 0;
    return { available: s.state !== 'unavailable', on, rgb: a.rgb_color || DEFAULT_ON_RGB, bri, modes, attrs: a, name: a.friendly_name };
  }

  _syncStates() {
    if (!this._built) return;
    for (const [entity, obj] of this._lightObjs) {
      const st = this._stateOf(entity);
      obj.state = st;
      const col = new THREE.Color().setRGB(st.rgb[0] / 255, st.rgb[1] / 255, st.rgb[2] / 255, THREE.SRGBColorSpace);
      const k = st.on ? 0.35 + 0.65 * st.bri : 0;
      const p = obj.parts;
      if (p.bulb) {
        p.bulb.material.color.copy(st.on ? col.clone().multiplyScalar(0.6 + 0.4 * st.bri) : new THREE.Color(st.available ? '#3d4048' : '#5a2a2a'));
        p.glow.visible = st.on;
        p.glow.material.color.copy(col);
        p.glow.material.opacity = 0.9 * k;
        p.glow.scale.setScalar(1.6 + 2.6 * k);
        p.pool.visible = st.on;
        p.pool.material.color.copy(col);
        p.pool.material.opacity = 0.55 * k;
      } else {
        const show = st.on;
        for (const c of p.cores) c.material.color.copy(show ? col : new THREE.Color('#333'));
        const glowCol = obj.def.kind === 'plug' ? new THREE.Color('#ffb36b') : col;
        for (const g of p.glows) { g.visible = show; g.material.color.copy(glowCol); g.material.opacity = 0.55 * (obj.def.kind === 'plug' ? 0.6 : k); }
        if (p.bulbs) for (const b of p.bulbs) b.visible = show;
      }
    }
    if (this._panelObj) this._refreshPanel(false);
    this._refreshMenu();
    this._refreshRoomList();
    this._syncOutdoors();
    this._requestRender();
  }

  // Daylight from the sun's elevation, dimmed and greyed by the weather; rain or snow past the balcony
  _syncOutdoors() {
    if (!this._outdoors || !this._hass) return;
    const sun = this._hass.states['sun.sun'];
    const wx = this._hass.states[this._config.weather_entity || 'weather.home'];
    const elev = sun ? Number(sun.attributes.elevation) : 30;
    this._outdoors.update(Number.isFinite(elev) ? elev : 30, wx ? wx.state : 'sunny');
  }

  // ---------- camera ----------
  _fit(box, polar, azimuth = 0) {
    const size0 = box.getSize(new THREE.Vector3());
    // Looking from the side swaps which footprint dimension runs across the screen
    const sideways = Math.abs(Math.sin(azimuth)) > 0.7;
    const size = sideways ? new THREE.Vector3(size0.z, size0.y, size0.x) : size0;
    const center = box.getCenter(new THREE.Vector3());
    const cam = this._camera;
    const vfov = THREE.MathUtils.degToRad(cam.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * cam.aspect);
    // Footprint seen from the tilt: depth foreshortens by cos(polar)
    const needH = (size.z * Math.cos(polar) + size.y * Math.sin(polar)) / 2;
    const needW = size.x / 2;
    const dist = Math.max(needH / Math.tan(vfov / 2), needW / Math.tan(hfov / 2)) * 1.2 + 1.5;
    const pos = new THREE.Vector3(
      center.x + dist * Math.sin(polar) * Math.sin(azimuth),
      center.y + dist * Math.cos(polar),
      center.z + dist * Math.sin(polar) * Math.cos(azimuth),
    );
    return { pos, target: center, polar, azimuth, dist };
  }

  _flyTo({ pos, target }, instant, dur = 750) {
    const cam = this._camera, ctl = this._controls;
    if (this._gestures) this._gestures.stopCoast();
    this._anim = null;
    if (instant) {
      cam.position.copy(pos); ctl.target.copy(target); ctl.update(); this._requestRender(); return;
    }
    // Swing around the target the short way, so a turned view never flies through the middle of the scene
    const from = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));
    const to = new THREE.Spherical().setFromVector3(pos.clone().sub(target));
    to.theta = from.theta + Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
    this._anim = { t0: performance.now(), dur, from, to, fromTgt: ctl.target.clone(), target };
    this._requestRender();
  }

  _goOverview(instant) {
    this._view.room = null;
    this._refreshRoomList();
    this._closePanel();
    this._el.back.hidden = true;
    this._el.title.textContent = this._config.title || '';
    const polar = this._camera.aspect < 0.8 ? 0.5 : OVERVIEW_POLAR;
    this._preset = this._fit(this._bounds, polar);
    this._flyTo(this._preset, instant);
  }

  _goRoom(room) {
    this._view.room = room;
    this._refreshRoomList();
    this._closePanel();
    this._el.back.hidden = false;
    this._el.title.textContent = room.name;
    const box = new THREE.Box3(new THREE.Vector3(room.x1, 0, room.z1), new THREE.Vector3(room.x2, 4, room.z2));
    let az = room.view || 0;
    // On tall screens keep the room's long side running up the screen
    if (this._camera.aspect < 0.8 && Math.abs(Math.sin(az)) > 0.7) az = 0;
    this._preset = this._fit(box, room.polar ?? 0.62, az);
    this._flyTo(this._preset);
  }

  _resize() {
    const r = this._el.card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this._renderer.setSize(r.width, r.height, false);
    this._camera.aspect = r.width / r.height;
    this._camera.updateProjectionMatrix();
    this._size = { w: r.width, h: r.height };
    if (this._menuInit === undefined) { this._menuInit = true; this._setMenu(r.width >= 700); }
    this._requestRender();
  }

  // After the view is moved by hand: offer the way home, and let go of the room once it is left behind
  _viewMoved() {
    this._el.back.hidden = false;
    const room = this._view.room;
    if (!room) return;
    const tgt = this._controls.target, pad = 2;
    const outside = tgt.x < room.x1 - pad || tgt.x > room.x2 + pad || tgt.z < room.z1 - pad || tgt.z > room.z2 + pad;
    if (!outside && this._camera.position.distanceTo(tgt) < this._preset.dist * 1.7) return;
    this._view.room = null;
    this._el.title.textContent = this._config.title || '';
    this._refreshRoomList();
  }

  // Compass: turn and tilt back to the preset angle without moving or zooming
  _straighten() {
    const tgt = this._controls.target, p = this._preset;
    const dist = this._camera.position.distanceTo(tgt);
    const pos = new THREE.Vector3().setFromSphericalCoords(dist, p.polar, this._view.room ? p.azimuth : 0).add(tgt);
    this._flyTo({ pos, target: tgt.clone() }, false, 450);
  }

  _placeCompass() {
    const az = this._controls.getAzimuthalAngle();
    const off = az - (this._view.room ? this._preset.azimuth : 0);
    const turned = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > 0.03
      || Math.abs(this._controls.getPolarAngle() - this._preset.polar) > 0.06;
    this._el.compass.classList.toggle('off', !turned || !!this._anim);
    this._el.needle.style.transform = `rotate(${az}rad)`;
  }

  // ---------- render on demand ----------
  _requestRender() {
    if (this._raf || !this._renderer) return;
    this._raf = requestAnimationFrame(() => { this._raf = null; this._render(); });
  }

  _render() {
    if (this._anim) {
      const a = this._anim;
      let t = Math.min(1, (performance.now() - a.t0) / a.dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const mix = THREE.MathUtils.lerp;
      this._controls.target.lerpVectors(a.fromTgt, a.target, e);
      this._camera.position.setFromSphericalCoords(
        mix(a.from.radius, a.to.radius, e), mix(a.from.phi, a.to.phi, e), mix(a.from.theta, a.to.theta, e),
      ).add(this._controls.target);
      this._controls.update();
      if (t >= 1) { this._anim = null; if (a.byHand) this._viewMoved(); } else this._requestRender();
    }
    this._gestures.frame(performance.now());
    if (this._updateWallFade()) this._requestRender();
    if (this._outdoors && this._outdoors.animating) {
      // Falling rain or snow: about 30 frames a second, and only while the card is on screen
      const now = performance.now();
      this._outdoors.tick(Math.min(0.1, (now - (this._lastTick || now)) / 1000));
      this._lastTick = now;
      clearTimeout(this._tickTimer);
      if (this.isConnected) this._tickTimer = setTimeout(() => this._requestRender(), 33);
    } else {
      this._lastTick = 0;
    }
    this._renderer.render(this._scene, this._camera);
    this._placeOverlays();
  }

  _project(v) {
    const p = v.clone().project(this._camera);
    return { x: (p.x * 0.5 + 0.5) * this._size.w, y: (-p.y * 0.5 + 0.5) * this._size.h, behind: p.z > 1 };
  }

  _placeOverlays() {
    if (!this._size) return;
    this._placeCompass();
    const inRoom = !!this._view.room;
    for (const lab of this._roomLabels) {
      const show = !inRoom;
      lab.el.style.display = show ? '' : 'none';
      if (!show) continue;
      const s = this._project(lab.pos);
      lab.el.style.left = s.x + 'px';
      lab.el.style.top = s.y + 'px';
    }
    if (this._panelObj) {
      const s = this._project(this._panelObj.anchor);
      const pw = 236, ph = this._el.panel.offsetHeight || 260, pad = 10;
      let x = s.x + 18, y = s.y - ph / 2;
      if (x + pw > this._size.w - pad) x = s.x - pw - 18;
      const minX = this._el.menu.hidden ? pad : 12 + 224 + pad;
      if (x < minX) x = s.x + 18;
      x = Math.max(minX, Math.min(x, this._size.w - pw - pad));
      y = Math.max(52, Math.min(y, this._size.h - ph - pad));
      this._el.panel.style.left = x + 'px';
      this._el.panel.style.top = y + 'px';
    }
  }

  // ---------- input ----------
  _bindPointer() {
    const c = this._el.canvas;
    this._gestures = new MapGestures(this._el.card, this._camera, this._controls, {
      surface: (t) => t === c || this._el.labels.contains(t),
      bounds: new THREE.Box3(new THREE.Vector3(-3, 0, -3), new THREE.Vector3(28, 0, 37)),
      maxDistance: () => this._fit(this._bounds, OVERVIEW_POLAR).dist * 1.35,
      onStart: () => { this._anim = null; },
      onMove: () => this._viewMoved(),
      onTap: (p) => this._tap(p),
      requestRender: () => this._requestRender(),
      flyTo: (view, ms) => { this._flyTo(view, false, ms); this._anim.byHand = true; },
    });
    // The mouse: OrbitControls moves the view, a still click taps. Touches never get this far.
    let down = null;
    this._controls.addEventListener('start', () => this._gestures.stopCoast());
    c.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    c.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const quick = performance.now() - down.t < 500;
      down = null;
      if (moved < 7 && quick) this._tap(e);
    });
  }

  _tap(e) {
    const r = this._el.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this._camera);
    const hitLight = ray.intersectObjects(this._pickables, false)[0];
    if (hitLight) {
      const obj = hitLight.object.userData.light;
      const room = L.rooms.find((x) => x.id === obj.def.room);
      if (!this._view.room || this._view.room.id !== room.id) this._goRoom(room);
      this._openPanel(obj);
      return;
    }
    const hitFloor = ray.intersectObjects(this._roomFloors, false)[0];
    if (hitFloor) {
      const room = hitFloor.object.userData.room;
      if (this._panelObj) { this._closePanel(); return; }
      if (!this._view.room || this._view.room.id !== room.id) this._goRoom(room);
      return;
    }
    this._closePanel();
  }


  // ---------- scenes menu ----------
  _setMenu(open, tab = this._tab) {
    this._tab = tab;
    this._el.menu.hidden = !open;
    this._el.menuHead.textContent = tab === 'rooms' ? 'Rooms' : 'Scenes';
    this._el.scenes.hidden = tab !== 'scenes';
    this._el.rooms.hidden = tab !== 'rooms';
    for (const b of this._el.menuBtns) b.classList.toggle('on', open && b.dataset.tab === tab);
    this._requestRender();
  }

  // ---------- rooms list ----------
  _buildRoomList() {
    const order = ['living', 'kitchen', 'hall', 'bedroom', 'bath', 'walkin', 'balcony'];
    const rooms = [...L.rooms].sort((a, b) => (order.indexOf(a.id) + 99) % 99 - (order.indexOf(b.id) + 99) % 99);
    const items = [{ id: null, name: 'Whole home' }, ...rooms];
    this._roomItems = items.map((room) => {
      const el = document.createElement('button');
      el.className = 'room-item';
      el.innerHTML = '<span class="rname"></span><span class="rcount"></span>';
      el.querySelector('.rname').textContent = room.name;
      el.addEventListener('click', () => {
        if (this._size && this._size.w < 700) this._setMenu(false);
        if (room.id) this._goRoom(room); else this._goOverview();
      });
      this._el.rooms.appendChild(el);
      return { room, el, count: el.querySelector('.rcount') };
    });
  }

  _refreshRoomList() {
    if (!this._roomItems) return;
    const cur = this._view && this._view.room ? this._view.room.id : null;
    for (const it of this._roomItems) {
      it.el.classList.toggle('active', it.room.id === cur);
      let on = 0, total = 0;
      for (const [, obj] of this._lightObjs) {
        if (it.room.id && obj.def.room !== it.room.id) continue;
        total++;
        if (obj.state && obj.state.on) on++;
      }
      it.count.textContent = total ? `${on} of ${total} on` : '';
    }
  }

  _sceneIds() {
    const st = this._hass ? this._hass.states : {};
    if (Array.isArray(this._config.scenes)) return this._config.scenes.filter((id) => st[id]);
    // Scenes saved in Home Assistant carry an id; scenes made on the fly (scene.create) do not
    return Object.keys(st).filter((id) => id.startsWith('scene.') && st[id].attributes && st[id].attributes.id)
      .sort((a, b) => (st[a].attributes.friendly_name || a).localeCompare(st[b].attributes.friendly_name || b));
  }

  _sceneLights(id) {
    const s = this._hass.states[id];
    return ((s && s.attributes.entity_id) || []).filter((e) => e.startsWith('light.'));
  }

  // The active scene is the one activated last, as long as any of its lights is still on
  _activeScene(ids) {
    let latest = null, t = 0;
    for (const id of ids) {
      const v = Date.parse(this._hass.states[id].state);
      if (v > t) { t = v; latest = id; }
    }
    if (!latest) return null;
    return this._sceneLights(latest).some((e) => this._stateOf(e).on) ? latest : null;
  }

  _lightName(entity) {
    const obj = this._lightObjs.get(entity);
    return obj ? obj.def.name : this._stateOf(entity).name || entity;
  }

  _refreshMenu() {
    if (!this._hass) return;
    const ids = this._sceneIds();
    const key = ids.map((id) => id + ':' + this._sceneLights(id).join(',')).join('|');
    if (key !== this._menuKey) { this._menuKey = key; this._buildMenu(ids); }
    const active = this._activeScene(ids);
    for (const item of this._sceneEls) {
      item.el.classList.toggle('active', item.id === active);
      item.bulb.setAttribute('aria-label', item.id === active ? 'Turn off this scene’s lights' : 'Activate scene');
      for (const m of item.members) {
        const st = this._stateOf(m.entity);
        m.dot.style.background = st.on ? `rgb(${st.rgb.join(',')})` : st.available ? '#3d4048' : '#5a2a2a';
        m.dot.style.boxShadow = st.on ? `0 0 8px rgba(${st.rgb.join(',')},.8)` : 'none';
        m.sw.classList.toggle('on', st.on);
      }
    }
  }

  _buildMenu(ids) {
    const box = this._el.scenes;
    box.innerHTML = '';
    this._sceneEls = [];
    const bulbSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2zM9 20a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1H9v1z"/></svg>';
    for (const id of ids) {
      const s = this._hass.states[id];
      const el = document.createElement('div');
      el.className = 'scene' + (this._open.has(id) ? ' open' : '');
      el.innerHTML = `<div class="scene-row"><button class="bulb">${bulbSvg}</button>
        <button class="scene-name"><span></span><b class="chev">&#9656;</b></button></div><div class="members"></div>`;
      el.querySelector('.scene-name span').textContent = s.attributes.friendly_name || id;
      const membersEl = el.querySelector('.members');
      membersEl.hidden = !this._open.has(id);
      const members = [];
      for (const entity of this._sceneLights(id)) {
        const row = document.createElement('div');
        row.className = 'member';
        row.innerHTML = '<span class="dot"></span><span class="mname"></span><button class="switch" aria-label="Toggle"></button>';
        row.querySelector('.mname').textContent = this._lightName(entity);
        const sw = row.querySelector('.switch');
        sw.addEventListener('click', () => this._call('light', this._stateOf(entity).on ? 'turn_off' : 'turn_on', { entity_id: entity }));
        row.querySelector('.mname').addEventListener('click', () => this._showLight(entity));
        membersEl.appendChild(row);
        members.push({ entity, dot: row.querySelector('.dot'), sw });
      }
      const bulb = el.querySelector('.bulb');
      bulb.addEventListener('click', () => {
        const ids2 = this._sceneIds();
        if (this._activeScene(ids2) === id) this._call('light', 'turn_off', { entity_id: this._sceneLights(id) });
        else this._call('scene', 'turn_on', { entity_id: id });
      });
      el.querySelector('.scene-name').addEventListener('click', () => {
        const open = !this._open.has(id);
        if (open) this._open.add(id); else this._open.delete(id);
        el.classList.toggle('open', open);
        membersEl.hidden = !open;
      });
      box.appendChild(el);
      this._sceneEls.push({ id, el, bulb, members });
    }
  }

  // Fly to a light from the menu and open its controls
  _showLight(entity) {
    const obj = this._lightObjs.get(entity);
    if (!obj) return;
    if (this._size.w < 700) this._setMenu(false);
    const room = L.rooms.find((x) => x.id === obj.def.room);
    if (!this._view.room || this._view.room.id !== room.id) this._goRoom(room);
    this._openPanel(obj);
  }

  // ---------- light panel ----------
  _openPanel(obj) {
    this._panelObj = obj;
    this._el.panel.hidden = false;
    this._refreshPanel(true);
    this._requestRender();
  }

  _closePanel() {
    this._panelObj = null;
    if (this._el) this._el.panel.hidden = true;
    this._requestRender();
  }

  _call(domain, service, data) {
    if (!this._hass) return;
    this._hass.callService(domain, service, data);
  }

  _refreshPanel(rebuild) {
    const obj = this._panelObj;
    const st = obj.state || this._stateOf(obj.def.entity);
    const ent = obj.def.entity;
    const isSwitch = ent.startsWith('switch.');
    const modes = st.modes || [];
    const canDim = !isSwitch && !modes.every((m) => m === 'onoff');
    const canColor = modes.some((m) => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].includes(m));
    const canTemp = modes.includes('color_temp');
    const P = this._el.panel;

    if (rebuild) {
      P.innerHTML = `
        <div class="panel-head">
          <div class="panel-name"></div>
          <button class="switch" aria-label="Toggle"></button>
          <button class="x" aria-label="Close">&times;</button>
        </div>
        ${!st.available ? '<div class="unavail">Unavailable in Home Assistant</div>' : ''}
        ${canDim ? '<div class="row"><span>Brightness</span><input class="bri" type="range" min="1" max="100"><span class="bri-val"></span></div>' : ''}
        ${canColor ? '<div class="wheel-wrap"><canvas class="wheel" width="300" height="300"></canvas></div>' : ''}
        ${canTemp ? '<div class="whites"><button class="white" data-k="2700" style="background:#ffc58a" aria-label="Warm white"></button><button class="white" data-k="4000" style="background:#fff1de" aria-label="Neutral white"></button><button class="white" data-k="6500" style="background:#eef3ff" aria-label="Cool white"></button></div>' : ''}`;
      P.querySelector('.panel-name').textContent = obj.def.name;
      P.querySelector('.x').addEventListener('click', () => this._closePanel());
      P.querySelector('.switch').addEventListener('click', () => {
        const on = (obj.state || st).on;
        this._call(isSwitch ? 'switch' : 'light', on ? 'turn_off' : 'turn_on', { entity_id: ent });
      });
      const bri = P.querySelector('.bri');
      if (bri) {
        const send = throttle((v) => this._call('light', 'turn_on', { entity_id: ent, brightness_pct: v }), 250);
        bri.addEventListener('input', () => { this._dragging = true; P.querySelector('.bri-val').textContent = bri.value + '%'; send(+bri.value); });
        bri.addEventListener('change', () => { this._dragging = false; this._call('light', 'turn_on', { entity_id: ent, brightness_pct: +bri.value }); });
      }
      const wheel = P.querySelector('.wheel');
      if (wheel) this._setupWheel(wheel, ent);
      P.querySelectorAll('.white').forEach((b) => b.addEventListener('click', () =>
        this._call('light', 'turn_on', { entity_id: ent, color_temp_kelvin: +b.dataset.k })));
    }

    const s = obj.state || st;
    P.querySelector('.switch').classList.toggle('on', s.on);
    const bri = P.querySelector('.bri');
    if (bri && !this._dragging) {
      const pct = Math.max(1, Math.round(s.bri * 100));
      bri.value = s.on ? pct : bri.value || 100;
      P.querySelector('.bri-val').textContent = s.on ? pct + '%' : 'Off';
    }
  }

  _setupWheel(canvas, ent) {
    const N = canvas.width, R = N / 2;
    const g = canvas.getContext('2d');
    const img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = x - R, dy = y - R, d = Math.hypot(dx, dy);
        const i = (y * N + x) * 4;
        if (d > R) { img.data[i + 3] = 0; continue; }
        const h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
        const [r, gg, b] = hsvToRgb(h, d / R, 1);
        img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b;
        img.data[i + 3] = d > R - 1.5 ? Math.round(255 * (R - d) / 1.5) : 255;
      }
    }
    g.putImageData(img, 0, 0);
    const send = throttle((hs) => this._call('light', 'turn_on', { entity_id: ent, hs_color: hs }), 250);
    const pick = (e) => {
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const rad = r.width / 2;
      const h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
      const sat = Math.min(1, Math.hypot(dx, dy) / rad);
      return [Math.round(h), Math.round(sat * 100)];
    };
    let active = false;
    canvas.addEventListener('pointerdown', (e) => { active = true; canvas.setPointerCapture(e.pointerId); send(pick(e)); });
    canvas.addEventListener('pointermove', (e) => { if (active) send(pick(e)); });
    const end = (e) => { if (!active) return; active = false; this._call('light', 'turn_on', { entity_id: ent, hs_color: pick(e) }); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { active = false; });
  }
}

if (!customElements.get('home-view-card')) {
  customElements.define('home-view-card', HomeViewCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'home-view-card', name: 'Home View', description: "3D view of Frank's apartment with in-place light controls." });
  console.info(`%c HOME-VIEW-CARD %c ${VERSION} `, 'background:#f2a23a;color:#111', 'background:#222;color:#fff');
}

export { hsvToRgb };
