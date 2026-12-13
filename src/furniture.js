import * as THREE from 'three';

// Furniture builders. Each item has a world footprint (x1, z1, x2, z2), an optional base height y0,
// a height h, and `face`: the direction its front points ('n', 's', 'e', 'w').
// Builders draw in a local frame: depth along x (back at -d/2, front at +d/2), width along z.

const ROT = { e: 0, w: Math.PI, n: Math.PI / 2, s: -Math.PI / 2 };

function rng(seed) {
  let s = seed || 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function makeKit(group) {
  const mats = {};
  const mat = (color, extra = {}) => {
    const k = color + JSON.stringify(extra);
    return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra }));
  };
  const add = (m) => { group.add(m); return m; };
  const box = (x1, y1, z1, x2, y2, z2, color, extra) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1)), mat(color, extra));
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    return add(m);
  };
  const cyl = (x, y, z, rTop, rBot, h, color, seg = 16, extra) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat(color, extra));
    m.position.set(x, y + h / 2, z);
    return add(m);
  };
  const sphere = (x, y, z, r, color, extra) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, extra));
    m.position.set(x, y, z);
    return add(m);
  };
  return { box, cyl, sphere, mat, group };
}

// ---------- builders (local frame) ----------
const B = {
  bed(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, 0.85, w / 2, '#e9e1cf');
    k.box(-d / 2 + 0.05, 0.85, -w / 2 + 0.05, d / 2 - 0.05, 1.55, w / 2 - 0.05, '#2f6f6a');
    k.box(-d / 2 + 1.5, 1.55, -w / 2 - 0.08, d / 2 + 0.06, 1.95, w / 2 + 0.08, it.color || '#d0663a');
    k.box(-d / 2 + 1.2, 1.55, -w / 2 - 0.02, -d / 2 + 1.7, 1.85, w / 2 + 0.02, '#c05a32');
    k.box(-d / 2 + 0.25, 1.55, -w / 2 + 0.3, -d / 2 + 1.25, 1.95, -0.1, '#6d7178');
    k.box(-d / 2 + 0.25, 1.55, 0.1, -d / 2 + 1.25, 1.95, w / 2 - 0.3, '#6d7178');
    k.box(-d / 2 - 0.3, 0, -w / 2, -d / 2, 3.3, w / 2, '#f1f1f1');
    k.box(-d / 2 - 0.3, 3.3, -w / 2, -d / 2 + 0.15, 3.38, w / 2, '#e4e4e4');
  },
  table(k, d, w, h, it) {
    const c = it.color || '#c9a36b';
    k.box(-d / 2, h - 0.12, -w / 2, d / 2, h, w / 2, c);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x * (d / 2 - 0.12) - 0.06, 0, z * (w / 2 - 0.12) - 0.06, x * (d / 2 - 0.12) + 0.06, h - 0.12, z * (w / 2 - 0.12) + 0.06, '#333');
    k.box(-d / 2 + 0.2, 0.4, -w / 2 + 0.2, d / 2 - 0.2, 1.5, w / 2 - 0.2, '#3a3a3a'); // cube storage underneath
  },
  counter(k, d, w, h, it) {
    k.box(-d / 2, h - 0.12, -w / 2, d / 2, h, w / 2, it.color || '#7d6a55', { roughness: 0.5 });
    k.box(-d / 2, 0, -w / 2 + 0.05, -d / 2 + 0.05, h - 0.12, w / 2 - 0.05, '#bdb6aa');
    k.box(-d / 2 + 0.15, 0, -w / 2 + 0.3, d / 2 - 0.2, 1.8, -w / 2 + 1.3, '#2a2a2a'); // file drawers under
  },
  recliner(k, d, w, h, it) {
    const c = it.color || '#2c3550';
    k.box(-d / 2 + 0.25, 0, -w / 2 + 0.3, d / 2 - 0.3, 0.35, w / 2 - 0.3, '#1b1b1b');
    k.box(-d / 2 + 0.55, 0.35, -w / 2 + 0.42, d / 2, 1.55, w / 2 - 0.42, c); // seat
    k.box(-d / 2 + 0.7, 1.55, -w / 2 + 0.45, d / 2 - 0.05, 1.75, w / 2 - 0.45, it.cushion || '#34406a'); // seat cushion
    k.box(-d / 2, 0.35, -w / 2 + 0.35, -d / 2 + 0.7, h, w / 2 - 0.35, c); // back
    k.box(-d / 2 + 0.1, h - 0.35, -w / 2 + 0.5, -d / 2 + 0.85, h - 0.05, w / 2 - 0.5, it.cushion || '#34406a'); // head pad
    k.box(-d / 2 + 0.1, 0.35, -w / 2, d / 2 - 0.05, 2.15, -w / 2 + 0.42, c); // arms
    k.box(-d / 2 + 0.1, 0.35, w / 2 - 0.42, d / 2 - 0.05, 2.15, w / 2, c);
    // Plaid throw over the back
    k.box(-d / 2 - 0.04, 1.6, -w / 2 + 0.3, -d / 2 + 0.75, h + 0.04, w / 2 - 0.3, '#1f2742');
  },
  couch(k, d, w, h, it) {
    const c = it.color || '#3a4150';
    k.box(-d / 2, 0.15, -w / 2, d / 2, 1.3, w / 2, c);
    const n = 3, iw = (w - 1.0) / n;
    for (let i = 0; i < n; i++) {
      const z = -w / 2 + 0.5 + i * iw;
      k.box(-d / 2 + 0.7, 1.3, z + 0.03, d / 2 - 0.05, 1.65, z + iw - 0.03, '#434b5d');
      k.box(-d / 2 + 0.25, 1.3, z + 0.05, -d / 2 + 0.75, h - 0.15, z + iw - 0.05, '#434b5d');
    }
    k.box(-d / 2, 1.3, -w / 2, -d / 2 + 0.3, h, w / 2, c); // back
    k.box(-d / 2, 0.15, -w / 2, d / 2, 2.1, -w / 2 + 0.5, c); // arms
    k.box(-d / 2, 0.15, w / 2 - 0.5, d / 2, 2.1, w / 2, c);
    for (const [x, z] of [[-d / 2 + 0.2, -w / 2 + 0.2], [d / 2 - 0.2, -w / 2 + 0.2], [-d / 2 + 0.2, w / 2 - 0.2], [d / 2 - 0.2, w / 2 - 0.2]]) k.box(x - 0.08, 0, z - 0.08, x + 0.08, 0.15, z + 0.08, '#111');
  },
  gamingChair(k, d, w, h, it) {
    const c = it.color || '#222';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = k.box(-0.05, 0.12, -0.04, 0.95, 0.2, 0.04, '#111');
      leg.geometry.translate(0.45, 0, 0);
      leg.position.set(0, 0.16, 0);
      leg.rotation.y = a;
      k.sphere(Math.cos(a) * 0.95, 0.08, -Math.sin(a) * 0.95, 0.08, '#111');
    }
    k.cyl(0, 0.2, 0, 0.08, 0.08, 1.2, '#555');
    k.box(-0.85, 1.4, -0.8, 0.85, 1.75, 0.8, c); // seat
    const back = k.box(-0.15, 1.75, -0.72, 0.15, h, 0.72, c);
    back.position.x = -0.8; back.rotation.z = 0.12;
    k.box(-1.0, h - 0.55, -0.45, -0.75, h - 0.2, 0.45, it.accent || '#3a3a3a'); // head pillow
    k.box(-0.5, 2.15, -0.92, 0.5, 2.25, -0.78, '#111'); // arms
    k.box(-0.5, 2.15, 0.78, 0.5, 2.25, 0.92, '#111');
    if (it.accent) k.box(-0.95, 2.2, -0.73, -0.88, h - 0.2, 0.73, it.accent);
  },
  desk(k, d, w, h, it) {
    const c = it.color || '#2f3136';
    k.box(-d / 2, h - 0.12, -w / 2, d / 2, h, w / 2, c);
    k.box(-d / 2, 0, -w / 2, d / 2 - 0.1, h - 0.12, -w / 2 + 0.12, c);
    k.box(-d / 2, 0, w / 2 - 0.12, d / 2 - 0.1, h - 0.12, w / 2, c);
    k.box(-d / 2, 0.9, -w / 2, -d / 2 + 0.08, h - 0.12, w / 2, c);
  },
  coffeeTable(k, d, w, h, it) {
    const c = it.color || '#7a5534';
    k.box(-d / 2, h - 0.15, -w / 2, d / 2, h, w / 2, c);
    k.box(-d / 2 + 0.1, 0.55, -w / 2 + 0.1, d / 2 - 0.1, h - 0.15, w / 2 - 0.1, '#5e3f25');
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x * (d / 2 - 0.2) - 0.06, 0, z * (w / 2 - 0.2) - 0.06, x * (d / 2 - 0.2) + 0.06, 0.55, z * (w / 2 - 0.2) + 0.06, '#222');
    // controllers and remotes
    k.box(-0.3, h, -0.4, 0.1, h + 0.08, -0.05, '#1a1a1a');
    k.box(0.2, h, 0.2, 0.5, h + 0.08, 0.5, '#2b2b2b');
  },
  tvStand(k, d, w, h, it) {
    const c = it.color || '#e8e6e1';
    k.box(-d / 2, 0.1, -w / 2, d / 2, h, w / 2, c);
    k.box(d / 2 - 0.02, 0.2, -w / 2 + 0.1, d / 2 + 0.01, 0.75, -0.05, '#dcdad4');
    k.box(d / 2 - 0.02, 0.2, 0.05, d / 2 + 0.01, 0.75, w / 2 - 0.1, '#dcdad4');
    k.box(d / 2 - 0.6, 0.85, -w / 2 + 0.6, d / 2 + 0.01, h - 0.08, w / 2 - 0.6, '#1d1f24'); // open bay
    k.box(-d / 2 + 0.2, 0.9, -0.8, d / 2 - 0.1, 1.25, 0.8, '#111'); // receiver
    // Center channel and soundbar on top
    k.box(-0.2, h, -0.9, 0.35, h + 0.45, 0.9, '#141414');
    k.box(0.35, h, -1.8, 0.65, h + 0.25, 1.8, '#1b1b1b');
    k.box(-0.3, h, 1.4, 0.3, h + 0.35, 2.0, '#f2f2f2'); // console
  },
  tv(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#0a0a0c');
    k.box(d / 2 - 0.01, 0.06, -w / 2 + 0.06, d / 2 + 0.005, h - 0.06, w / 2 - 0.06, '#10141c', { roughness: 0.15, metalness: 0.3 });
  },
  cubby(k, d, w, h, it) {
    const c = it.color || '#6d665e';
    const cols = it.cols || 2, rows = it.rows || 4, t = 0.08;
    k.box(-d / 2, 0, -w / 2, -d / 2 + t, h, w / 2, c);
    for (let i = 0; i <= cols; i++) { const z = -w / 2 + (w * i) / cols; k.box(-d / 2, 0, z - t / 2, d / 2, h, z + t / 2, c); }
    for (let j = 0; j <= rows; j++) { const y = (h * j) / rows; k.box(-d / 2, Math.max(0, y - t / 2), -w / 2, d / 2, Math.min(h, y + t / 2), w / 2, c); }
    const r = rng(it.seed || 7);
    const fills = ['#b33a2f', '#e2c044', '#2f5d8c', '#d9d9d9', '#3a3a3a', '#8c5a3c', '#5f8f6a'];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (r() < 0.25) continue;
      const z1 = -w / 2 + (w * i) / cols + 0.12, z2 = -w / 2 + (w * (i + 1)) / cols - 0.12;
      const y1 = (h * j) / rows + 0.05, ch = (h / rows) * (0.4 + r() * 0.45);
      if (r() < 0.5) {
        const n = 3 + Math.floor(r() * 5);
        for (let b = 0; b < n; b++) {
          const bz = z1 + ((z2 - z1) * b) / n;
          k.box(-d / 2 + 0.15, y1, bz, d / 2 - 0.15, y1 + ch * (0.8 + r() * 0.2), bz + (z2 - z1) / n - 0.02, fills[Math.floor(r() * fills.length)]);
        }
      } else {
        k.box(-d / 2 + 0.25, y1, z1 + 0.1, d / 2 - 0.25, y1 + ch, z2 - 0.1, fills[Math.floor(r() * fills.length)]);
      }
    }
  },
  cabinet(k, d, w, h, it) {
    const c = it.color || '#e8dfcc';
    k.box(-d / 2, 0, -w / 2, d / 2 - 0.03, h, w / 2, c);
    const n = it.doors || Math.max(1, Math.round(w / 1.6));
    for (let i = 0; i < n; i++) {
      const z1 = -w / 2 + (w * i) / n + 0.04, z2 = -w / 2 + (w * (i + 1)) / n - 0.04;
      k.box(d / 2 - 0.03, 0.08, z1, d / 2, h - 0.08, z2, it.door || c);
      const kz = i % 2 === 0 ? z2 - 0.15 : z1 + 0.15;
      k.box(d / 2, it.knobY ?? h * 0.55, kz - 0.03, d / 2 + 0.05, (it.knobY ?? h * 0.55) + 0.18, kz + 0.03, '#8b8f94');
    }
  },
  drawers(k, d, w, h, it) {
    const c = it.color || '#f0f0f0';
    k.box(-d / 2, 0, -w / 2, d / 2 - 0.03, h, w / 2, c);
    const n = it.rows || 3;
    for (let j = 0; j < n; j++) {
      const y1 = (h * j) / n + 0.06, y2 = (h * (j + 1)) / n - 0.06;
      k.box(d / 2 - 0.03, y1, -w / 2 + 0.05, d / 2, y2, w / 2 - 0.05, it.front || '#2c2c2c');
    }
  },
  openShelf(k, d, w, h, it) {
    const c = it.color || '#dcc295';
    const post = 0.12;
    for (const z of [-w / 2 + post / 2, w / 2 - post / 2]) for (const x of [-d / 2 + post / 2, d / 2 - post / 2]) k.box(x - post / 2, 0, z - post / 2, x + post / 2, h, z + post / 2, c);
    const boards = it.boards || 5;
    for (let i = 0; i <= boards; i++) k.box(-d / 2, Math.max(0, (h * i) / boards - 0.05), -w / 2, d / 2, (h * i) / boards + 0.05, w / 2, c);
    const r = rng(it.seed || 3);
    const fills = ['#2a2a2a', '#c9c9c9', '#b33a2f', '#e2c044', '#4b6f99', '#7d7d7d', '#f2f2f2'];
    for (let i = 0; i < boards; i++) {
      const y = (h * i) / boards + 0.05, sh = h / boards;
      let z = -w / 2 + 0.15;
      while (z < w / 2 - 0.4) {
        const bw = 0.25 + r() * 0.6;
        if (r() > 0.25) k.box(-d / 2 + 0.15, y, z, d / 2 - 0.2, y + sh * (0.3 + r() * 0.5), Math.min(z + bw, w / 2 - 0.15), fills[Math.floor(r() * fills.length)]);
        z += bw + 0.08;
      }
    }
    if (it.drawers) {
      const dh = h * 0.28;
      k.box(-d / 2 + 0.05, 0.05, -w / 2 + 0.1, d / 2, dh, w / 2 - 0.1, c);
      for (let j = 0; j < 3; j++) k.box(d / 2, 0.1 + (dh * j) / 3, -w / 2 + 0.15, d / 2 + 0.02, (dh * (j + 1)) / 3, w / 2 - 0.15, '#cfb489');
    }
  },
  tallCab(k, d, w, h, it) {
    const c = it.color || '#d9bf8f';
    const lower = h * 0.42, mid = h * 0.18;
    k.box(-d / 2, 0, -w / 2, d / 2 - 0.03, lower, w / 2, c);
    k.box(-d / 2, lower + mid, -w / 2, d / 2 - 0.03, h, w / 2, c);
    for (const [y1, y2] of [[0.08, lower - 0.05], [lower + mid + 0.05, h - 0.08]]) {
      k.box(d / 2 - 0.03, y1, -w / 2 + 0.05, d / 2, y2, -0.03, '#cfae7f');
      k.box(d / 2 - 0.03, y1, 0.03, d / 2, y2, w / 2 - 0.05, '#cfae7f');
    }
    k.box(-d / 2, lower, -w / 2, -d / 2 + 0.05, lower + mid, w / 2, c); // open middle back
    k.box(-d / 2 + 0.2, lower + 0.05, -w / 2 + 0.2, d / 2 - 0.2, lower + mid - 0.1, w / 2 - 0.2, '#3d3d3d'); // stored toolbox
    for (const z of [-w / 2 + 0.04, w / 2 - 0.04]) k.box(-d / 2, lower, z - 0.04, d / 2, lower + mid, z + 0.04, c);
  },
  baseCab(k, d, w, h, it) {
    const c = it.color || '#efede8';
    k.box(-d / 2, 0, -w / 2, d / 2 - 0.25, 0.35, w / 2, '#2a2a2a');
    k.box(-d / 2, 0.35, -w / 2, d / 2, h - 0.12, w / 2, c);
    k.box(-d / 2, h - 0.12, -w / 2, d / 2 + 0.08, h, w / 2, it.top || '#dcd8d0');
    const n = Math.max(1, Math.round(w / 1.5));
    for (let i = 1; i < n; i++) { const z = -w / 2 + (w * i) / n; k.box(d / 2, 0.4, z - 0.015, d / 2 + 0.01, h - 0.17, z + 0.015, '#c9c6bf'); }
    k.box(d / 2, h - 0.6, -w / 2 + 0.05, d / 2 + 0.01, h - 0.58, w / 2 - 0.05, '#c9c6bf');
    for (let i = 0; i < n; i++) {
      const z = -w / 2 + (w * (i + 0.5)) / n;
      k.sphere(d / 2 + 0.06, h - 0.9, z, 0.05, '#c7a96b', { metalness: 0.6, roughness: 0.3 });
    }
    // Countertop items, kept sparse
    for (const c of it.items || []) {
      if (c === 'espresso') k.box(-0.35, h, -w / 2 + 0.3, 0.35, h + 0.9, -w / 2 + 1.1, '#c4302b');
      if (c === 'airfryer') k.box(-0.4, h, -0.45, 0.35, h + 0.95, 0.45, '#1d1d1d');
      if (c === 'towels') k.cyl(0.2, h, w / 2 - 0.4, 0.2, 0.2, 0.95, '#f4f4f4', 14);
    }
  },
  sink(k, d, w, h, it) {
    B.baseCab(k, d, w, h, it);
    k.box(-d / 2 + 0.4, h - 0.02, -w / 2 + 0.35, d / 2 - 0.35, h + 0.01, w / 2 - 0.35, '#7d8187', { metalness: 0.6, roughness: 0.3 });
    k.cyl(-d / 2 + 0.25, h, 0, 0.05, 0.05, 1.0, '#a9adb3', 8, { metalness: 0.7, roughness: 0.3 });
    k.box(-d / 2 + 0.2, h + 0.95, -0.05, -d / 2 + 0.75, h + 1.02, 0.05, '#a9adb3', { metalness: 0.7, roughness: 0.3 });
  },
  dishwasher(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h - 0.12, w / 2, '#141414');
    k.box(-d / 2, h - 0.12, -w / 2, d / 2 + 0.08, h, w / 2, it.top || '#dcd8d0');
    k.box(d / 2, h - 0.5, -w / 2 + 0.2, d / 2 + 0.06, h - 0.42, w / 2 - 0.2, '#555');
  },
  stove(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#121212');
    k.box(d / 2, 0.5, -w / 2 + 0.25, d / 2 + 0.01, h - 0.8, w / 2 - 0.25, '#2a3036', { roughness: 0.2 });
    k.box(-d / 2, h, -w / 2, -d / 2 + 0.25, h + 0.4, w / 2, '#121212');
    for (const [x, z] of [[-0.35, -0.6], [-0.35, 0.6], [0.4, -0.6], [0.4, 0.6]]) k.cyl(x, h, z, 0.28, 0.28, 0.02, '#2b2b2b', 20);
  },
  fridge(k, d, w, h, it) {
    const s = { metalness: 0.15, roughness: 0.4 };
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#c3c7cc', s);
    k.box(d / 2, h * 0.36, -w / 2 + 0.03, d / 2 + 0.01, h * 0.37, w / 2 - 0.03, '#6a6e74');
    k.box(d / 2, h * 0.42, w / 2 - 0.25, d / 2 + 0.1, h * 0.92, w / 2 - 0.18, '#8a8e94', s);
    k.box(d / 2, h * 0.08, w / 2 - 0.25, d / 2 + 0.1, h * 0.32, w / 2 - 0.18, '#8a8e94', s);
    k.box(d / 2 + 0.01, h * 0.55, -0.6, d / 2 + 0.02, h * 0.8, 0.3, '#f4f4f4'); // planner on the door
  },
  upperCab(k, d, w, h, it) {
    const c = it.color || '#efede8';
    // brass bar pulls near the bottom of each door
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, c);
    const n = Math.max(1, Math.round(w / 1.4));
    for (let i = 1; i < n; i++) { const z = -w / 2 + (w * i) / n; k.box(d / 2, 0.06, z - 0.015, d / 2 + 0.01, h - 0.06, z + 0.015, '#c9c6bf'); }
    for (let i = 0; i < n; i++) { const z = -w / 2 + (w * (i + 0.5)) / n + 0.2; k.box(d / 2, 0.15, z - 0.025, d / 2 + 0.06, 0.6, z + 0.025, '#c7a96b', { metalness: 0.6, roughness: 0.3 }); }
  },
  microwave(k, d, w, h) {
    const s = { metalness: 0.15, roughness: 0.4 };
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#c3c7cc', s);
    k.box(d / 2, 0.15, -w / 2 + 0.15, d / 2 + 0.01, h - 0.15, w / 2 - 0.7, '#1a1d22', { roughness: 0.2 });
  },
  island(k, d, w, h, it) {
    // Front (+x) faces the kitchen; the countertop overhangs the living-room side (back).
    const white = '#eeece7', brass = '#c7a96b';
    k.box(-d / 2 + 0.35, 0, -w / 2 + 0.1, d / 2 - 0.05, h - 0.13, w / 2 - 0.1, white);
    k.box(-d / 2, h - 0.13, -w / 2, d / 2 + 0.04, h, w / 2, '#ecebe8', { roughness: 0.35 });
    // veining on the quartz
    for (let i = 0; i < 6; i++) k.box(-d / 2 + 0.2 + i * 0.35, h + 0.001, -w / 2 + 0.3 + (i % 3) * 1.4, -d / 2 + 0.24 + i * 0.35, h + 0.003, -w / 2 + 1.5 + (i % 3) * 1.4, '#b9bcc0');
    const fx = d / 2 - 0.05, n = 2, cw = (w - 0.2) / n;
    for (let i = 0; i < n; i++) {
      const z1 = -w / 2 + 0.1 + i * cw + 0.05, z2 = z1 + cw - 0.1;
      k.box(fx, h - 0.75, z1, fx + 0.03, h - 0.2, z2, '#f3f1ec'); // drawer
      k.box(fx + 0.03, h - 0.52, (z1 + z2) / 2 - 0.45, fx + 0.07, h - 0.46, (z1 + z2) / 2 + 0.45, brass);
      k.box(fx, 0.3, z1, fx + 0.03, h - 0.85, (z1 + z2) / 2 - 0.02, '#f3f1ec'); // doors
      k.box(fx, 0.3, (z1 + z2) / 2 + 0.02, fx + 0.03, h - 0.85, z2, '#f3f1ec');
      for (const kz of [(z1 + z2) / 2 - 0.15, (z1 + z2) / 2 + 0.15]) k.sphere(fx + 0.08, h - 1.05, kz, 0.06, brass, { metalness: 0.6, roughness: 0.3 });
    }
    // On top, along the living-room edge: bread box on its rack, laptop stand, headphones, one jar
    const y = h, bx = -d / 2 + 0.55;
    k.box(bx - 0.35, y, -0.5, bx + 0.35, y + 0.45, 0.9, '#1c1c1c', { wireframe: true });
    const bread = k.cyl(bx, y + 0.45, 0.2, 0.42, 0.42, 1.4, '#c3c7cc', 20, { metalness: 0.55, roughness: 0.3 });
    bread.rotation.x = Math.PI / 2; bread.position.set(bx, y + 0.75, 0.2); bread.scale.set(1, 1, 0.75);
    k.box(bx - 0.25, y, -1.15, bx + 0.25, y + 0.06, -0.85, '#b9bcc1', { metalness: 0.5 });
    k.box(bx - 0.04, y + 0.06, -1.25, bx + 0.04, y + 1.05, -0.75, '#8e9196', { metalness: 0.4 }); // laptop on edge
    k.box(bx - 0.2, y, -1.9, bx + 0.2, y + 0.05, -1.55, '#d9672e');
    k.box(bx - 0.08, y, -1.85, bx + 0.08, y + 0.95, -1.6, '#d9672e');
    const cup = k.cyl(bx, y + 0.95, -1.72, 0.32, 0.32, 0.12, '#151515', 16);
    cup.rotation.x = Math.PI / 2; cup.position.set(bx, y + 0.9, -1.72);
    k.cyl(bx + 0.55, y, 0.95, 0.2, 0.2, 0.55, '#2f8f4e', 14);
  },
  tub(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#f4f4f4');
    k.box(-d / 2 + 0.25, h - 0.05, -w / 2 + 0.25, d / 2 - 0.25, h + 0.01, w / 2 - 0.25, '#dfe6ea');
    // Faucet, valve and shower head on the end wall the vanity shares (local -z end)
    const chrome = { metalness: 0.7, roughness: 0.25 };
    const ez = -w / 2;
    k.box(-0.08, h + 0.35, ez, 0.08, h + 0.5, ez + 0.4, '#b9bdc2', chrome); // tub spout
    k.cyl(0, 3.6, ez + 0.05, 0.18, 0.18, 0.08, '#b9bdc2', 16, chrome).rotation.x = Math.PI / 2; // valve
    k.box(-0.05, 6.1, ez, 0.05, 6.2, ez + 0.55, '#b9bdc2', chrome); // shower arm
    const head = k.cyl(0, 5.95, ez + 0.55, 0.22, 0.14, 0.2, '#b9bdc2', 16, chrome);
    head.rotation.x = 0.5;
    k.box(-d / 2, 0, ez, d / 2 - 0.1, 6.2, ez + 0.05, '#eef1f3'); // end-wall tile
    k.box(-d / 2, 0, -w / 2, -d / 2 + 0.05, 6.2, w / 2, '#eef1f3'); // tile surround
    k.box(d / 2 - 0.05, 6.4, -w / 2, d / 2, 6.48, w / 2, '#ddd'); // curtain rod
    k.box(d / 2 - 0.1, h, -w / 2 + 0.05, d / 2 - 0.08, 6.4, w / 2 - 0.05, '#e9f2f7', { transparent: true, opacity: 0.28 });
  },
  toilet(k, d, w, h, it) {
    k.box(-d / 2, 1.2, -w / 2 + 0.1, -d / 2 + 0.6, 2.6, w / 2 - 0.1, '#f5f5f5'); // tank
    k.cyl(0.15, 0, 0, 0.32, 0.28, 1.2, '#f5f5f5');
    const seat = k.cyl(0.25, 1.2, 0, 0.55, 0.55, 0.12, '#f5f5f5', 20);
    seat.scale.set(1.25, 1, 0.9);
  },
  vanity(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, 2.6, w / 2, '#7a3d22');
    k.box(d / 2 - 0.02, 0.15, -w / 2 + 0.08, d / 2 + 0.01, 2.45, -0.04, '#8a4527');
    k.box(d / 2 - 0.02, 0.15, 0.04, d / 2 + 0.01, 2.45, w / 2 - 0.08, '#8a4527');
    k.box(-d / 2, 2.6, -w / 2, d / 2 + 0.08, 2.78, w / 2, '#d8c8a8');
    const basin = k.cyl(0.05, 2.62, 0.4, 0.55, 0.45, 0.18, '#f7f7f7', 20);
    basin.scale.set(0.9, 1, 1.15);
    k.box(-d / 2, 3.3, -w / 2 + 0.1, -d / 2 + 0.04, 6.6, w / 2 - 0.1, '#c7d3dc', { metalness: 0.6, roughness: 0.1 }); // mirror
  },
  printer(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#2b2c2e');
    k.box(d / 2 - 0.02, 0.15, -w / 2 + 0.12, d / 2 + 0.01, h - 0.3, w / 2 - 0.12, '#3a4048', { transparent: true, opacity: 0.6, roughness: 0.1 });
    k.box(-d / 2 + 0.2, 0.15, -w / 2 + 0.25, d / 2 - 0.2, 0.25, w / 2 - 0.25, it.accent || '#3bb6d6'); // build plate
    k.box(d / 2 - 0.05, h - 0.3, -w / 2, d / 2 + 0.02, h - 0.12, w / 2, it.accent || '#3bb6d6');
    // AMS on top with spools under a smoked cover
    k.box(-d / 2 + 0.1, h, -w / 2 + 0.05, d / 2 - 0.1, h + 0.45, w / 2 - 0.05, '#1e1f21');
    for (let i = 0; i < 4; i++) {
      const z = -w / 2 + 0.3 + i * ((w - 0.6) / 3);
      const s = k.cyl(0, h + 0.4, z, 0.3, 0.3, 0.18, ['#d9d9d9', '#b5523b', '#7a4a2a', '#f2f2f2'][i], 16);
      s.rotation.x = Math.PI / 2; s.position.set(0, h + 0.75, z);
    }
    k.box(-d / 2 + 0.1, h + 0.45, -w / 2 + 0.05, d / 2 - 0.1, h + 1.05, w / 2 - 0.05, '#2a2d33', { transparent: true, opacity: 0.35 });
  },
  a1(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, 0.25, w / 2, '#e9e9e9');
    k.box(-d / 2 + 0.1, 0.25, -w / 2 + 0.15, d / 2 - 0.1, 0.32, w / 2 - 0.15, '#222');
    k.box(-d / 2 + 0.05, 0.25, w / 2 - 0.15, -d / 2 + 0.2, 1.4, w / 2 - 0.02, '#8f9399');
    k.box(-d / 2 + 0.05, 1.25, -w / 2 + 0.1, -d / 2 + 0.2, 1.4, w / 2 - 0.02, '#8f9399');
    k.box(-d / 2 + 0.1, 0.95, -0.15, -d / 2 + 0.45, 1.25, 0.15, '#f2f2f2');
  },
  spoolRack(k, d, w, h, it) {
    const r = rng(it.seed || 5);
    const colors = ['#e8e8e8', '#2a2a2a', '#3b7be8', '#2ee66b', '#ff5ca8', '#9a6bff', '#f2c230', '#ff8a3b', '#7fd0ff', '#c8a27a', '#6b8e23', '#d9d9d9'];
    const rows = it.rows || 3;
    for (let j = 0; j <= rows; j++) k.box(-d / 2, (h * j) / rows - 0.04, -w / 2, d / 2, (h * j) / rows + 0.04, w / 2, '#1d1d1d');
    for (const z of [-w / 2, -w / 4, 0, w / 4, w / 2]) k.box(-d / 2, 0, z - 0.04, d / 2, h, z + 0.04, '#1d1d1d');
    for (let j = 0; j < rows; j++) {
      const rowH = h / rows, y = (h * j) / rows + rowH / 2;
      for (let z = -w / 2 + 0.2; z < w / 2 - 0.1; z += 0.27) {
        const s = k.cyl(0, 0, 0, rowH * 0.42, rowH * 0.42, 0.22, colors[Math.floor(r() * colors.length)], 14);
        s.rotation.x = Math.PI / 2; s.position.set(0.05, y, z);
      }
    }
  },
  wireShelf(k, d, w, h, it) {
    const levels = it.levels || 1;
    for (let j = 0; j < levels; j++) {
      const y = j * 1.0;
      k.box(-d / 2, y, -w / 2, d / 2, y + 0.04, w / 2, '#f0f0f0');
      k.box(d / 2 - 0.03, y - 0.1, -w / 2, d / 2, y + 0.05, w / 2, '#f0f0f0');
    }
    const r = rng(it.seed || 9);
    const fills = ['#e0e4e8', '#4a4f57', '#1b1b1b', '#2f6fd8', '#d63a2a', '#f2f2f2', '#c0a070'];
    let z = -w / 2 + 0.1;
    while (z < w / 2 - 0.4) {
      const bw = 0.5 + r() * 0.8;
      k.box(-d / 2 + 0.05, 0.04, z, d / 2 - 0.1, 0.04 + 0.4 + r() * 0.5, Math.min(z + bw, w / 2 - 0.05), fills[Math.floor(r() * fills.length)]);
      z += bw + 0.05;
    }
  },
  washerDryer(k, d, w, h, it) {
    for (const [z1, z2] of [[-w / 2 + 0.05, -0.05], [0.05, w / 2 - 0.05]]) {
      k.box(-d / 2, 0, z1, d / 2, h, z2, '#f2f2f2');
      const door = k.cyl(0, 0, 0, 0.75, 0.75, 0.06, '#3a3f46', 24);
      door.rotation.z = Math.PI / 2; door.position.set(d / 2 + 0.02, h * 0.45, (z1 + z2) / 2);
      k.box(d / 2, h - 0.45, z1 + 0.1, d / 2 + 0.01, h - 0.1, z2 - 0.1, '#d8d8d8');
    }
  },
  hallRack(k, d, w, h, it) {
    B.openShelf(k, d, w, h, { color: '#dcc295', boards: 4, seed: 21 });
    k.box(-d / 2 + 0.05, 0, -w / 2 + 0.1, d / 2 - 0.05, h * 0.3, w / 2 - 0.1, '#d4b383');
    k.box(d / 2, 0.05, -w / 2 + 0.12, d / 2 + 0.02, h * 0.3, -0.02, '#cfa978');
    k.box(d / 2, 0.05, 0.02, d / 2 + 0.02, h * 0.3, w / 2 - 0.12, '#cfa978');
    // teal grid panel on the side with the touchscreen and charging stand
    k.box(-d / 2 + 0.1, h * 0.25, w / 2, d / 2 - 0.1, h * 0.85, w / 2 + 0.05, '#1f8c86', { transparent: true, opacity: 0.85 });
    k.box(-0.35, h * 0.6, w / 2 + 0.05, 0.35, h * 0.72, w / 2 + 0.12, '#141414');
    k.box(-0.3, h * 0.61, w / 2 + 0.12, 0.3, h * 0.71, w / 2 + 0.13, '#3a7bd5', { emissive: '#1d4f9a' });
    // HomePod mini on top
    k.sphere(0.2, h + 0.18, -0.35, 0.2, '#2d3340');
  },
  pegboard(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, it.color || '#1d1d1d');
    const r = rng(it.seed || 13);
    const cols = ['#e8e8e8', '#2a2a2a', '#3b7be8', '#d63a2a', '#9a6bff', '#2ee66b'];
    for (let i = 0; i < 10; i++) {
      const z = -w / 2 + 0.2 + r() * (w - 0.4), y = 0.2 + r() * (h - 0.4);
      k.box(d / 2, y, z - 0.18, d / 2 + 0.15, y + 0.2, z + 0.18, cols[Math.floor(r() * cols.length)]);
    }
  },
  frame(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, '#111');
    k.box(d / 2, 0.08, -w / 2 + 0.08, d / 2 + 0.01, h - 0.08, w / 2 - 0.08, it.color || '#8a5a3c');
  },
  comics(k, d, w, h, it) {
    const n = it.n || 6, r = rng(it.seed || 17);
    for (let i = 0; i < n; i++) {
      const y = (h * i) / n;
      k.box(-d / 2, y, -w / 2, d / 2 + 0.06, y + 0.05, w / 2, '#c94a2a');
      k.box(-d / 2 + 0.02, y + 0.05, -w / 2 + 0.05, d / 2, y + h / n - 0.1, w / 2 - 0.05, ['#2c4f7c', '#7c2c2c', '#2c7c4f', '#c9a42c', '#5a2c7c'][Math.floor(r() * 5)]);
    }
  },
  speaker(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, it.color || '#141414');
    k.cyl(d / 2, h * 0.3, 0, 0.12, 0.12, 0.02, '#2a2a2a', 12).rotation.z = Math.PI / 2;
  },
  curtain(k, d, w, h, it) {
    const c = it.color || '#15171b';
    const n = Math.max(6, Math.round(w / 0.45));
    for (let i = 0; i < n; i++) {
      const z1 = -w / 2 + (w * i) / n, z2 = -w / 2 + (w * (i + 1)) / n;
      const off = i % 2 ? 0.08 : -0.04;
      k.box(-d / 2 + off, 0, z1, d / 2 + off - 0.1, h, z2 + 0.01, c);
    }
    k.box(-d / 2, h, -w / 2 - 0.2, d / 2, h + 0.06, w / 2 + 0.2, '#2a2a2a'); // rod
  },
  door(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, it.color || '#b8b0a2');
    for (const y of [0.4, h * 0.55]) k.box(d / 2, y, -w / 2 + 0.25, d / 2 + 0.02, y + h * 0.38, w / 2 - 0.25, '#aea697');
    k.box(d / 2, 3.2, w / 2 - 0.4, d / 2 + 0.1, 3.75, w / 2 - 0.25, '#222'); // smart lock
  },
  rug(k, d, w, h, it) {
    k.box(-d / 2, 0.005, -w / 2, d / 2, 0.035, w / 2, it.color || '#3b3f47', { roughness: 1 });
    if (it.pattern) {
      for (let i = 0; i < 8; i++) {
        const z = -w / 2 + (w * (i + 0.5)) / 8;
        k.box(-d / 2 + 0.3, 0.036, z - 0.05, d / 2 - 0.3, 0.04, z + 0.05, '#575c66', { roughness: 1 });
      }
    }
  },
  block(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h, w / 2, it.color || '#888', it.wire ? { wireframe: true } : undefined);
  },
  travelCrate(k, d, w, h, it) {
    k.box(-d / 2, 0, -w / 2, d / 2, h * 0.5, w / 2, '#2b2b2b');
    k.box(-d / 2, h * 0.5, -w / 2, d / 2, h, w / 2, '#a7a49c');
    k.box(d / 2, 0.2, -w / 2 + 0.3, d / 2 + 0.02, h - 0.3, w / 2 - 0.3, '#555', { wireframe: true });
  },
  airPurifier(k, d, w, h) {
    k.cyl(0, 0, 0, Math.min(d, w) / 2, Math.min(d, w) / 2, h, '#f2f2f2', 20);
  },
  coffeeCart(k, d, w, h, it) {
    // Rustic wood and black metal rack: lower shelves, main counter, raised hutch shelf at the back
    const metal = '#1e1e1e', wood = '#5c4634';
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x * (d / 2 - 0.04) - 0.04, 0, z * (w / 2 - 0.04) - 0.04, x * (d / 2 - 0.04) + 0.04, h, z * (w / 2 - 0.04) + 0.04, metal);
    for (const y of [0.3, 1.45, 3.0]) k.box(-d / 2, y - 0.05, -w / 2, d / 2, y + 0.05, w / 2, wood);
    k.box(-d / 2, h - 0.05, -w / 2, -d / 2 + 0.5, h + 0.05, w / 2, wood); // hutch shelf
    for (const z of [-w / 2 + 0.04, w / 2 - 0.04]) k.box(-d / 2, 3.0, z - 0.03, -d / 2 + 0.5, h, z + 0.03, metal);
    const top = 3.05, fx = 0.15;
    // Breville drip brewer
    k.box(fx - 0.35, top, w / 2 - 1.0, fx + 0.35, top + 1.1, w / 2 - 0.35, '#c3c7cc', { metalness: 0.5, roughness: 0.3 });
    k.box(fx - 0.3, top + 1.1, w / 2 - 0.95, fx + 0.3, top + 1.7, w / 2 - 0.4, '#e8eef2', { transparent: true, opacity: 0.45 });
    // Grinder, oat bin, orange mug
    k.cyl(fx, top, w / 2 - 1.35, 0.17, 0.2, 1.05, '#161616', 14);
    k.box(fx - 0.3, top, -w / 2 + 0.25, fx + 0.3, top + 0.95, -w / 2 + 0.85, '#efe6cf', { transparent: true, opacity: 0.85 });
    k.cyl(fx + 0.3, top, w / 2 - 0.2, 0.13, 0.13, 0.28, '#e8742c', 12);
    // Candles on the hutch
    k.cyl(-d / 2 + 0.25, h + 0.05, -0.3, 0.16, 0.16, 0.45, '#f0a03a', 12, { emissive: '#6a3a10' });
    k.cyl(-d / 2 + 0.25, h + 0.05, 0.3, 0.16, 0.16, 0.4, '#e9eef0', 12);
    // Lower shelf: kettle, a couple of bottles, a snack box
    k.cyl(0, 0.35, -w / 2 + 0.45, 0.22, 0.25, 0.65, '#f2f2f2', 14);
    k.cyl(0, 0.35, 0.0, 0.1, 0.12, 0.85, '#5a3416', 10, { transparent: true, opacity: 0.85 });
    k.box(-0.35, 0.35, w / 2 - 0.55, 0.35, 1.25, w / 2 - 0.15, '#2d6fc4');
  },
  serverShelf(k, d, w, h, it) {
    const c = it.color || '#dcc295', post = 0.12;
    for (const z of [-w / 2 + post / 2, w / 2 - post / 2]) for (const x of [-d / 2 + post / 2, d / 2 - post / 2]) k.box(x - post / 2, 0, z - post / 2, x + post / 2, h, z + post / 2, c);
    const ys = [0.2, 1.9, 3.6, 4.6, 5.6, h - 0.05];
    for (const y of ys) k.box(-d / 2, y - 0.05, -w / 2, d / 2, y + 0.05, w / 2, c);
    const led = (x, y, z, col) => k.box(x, y, z, x + 0.03, y + 0.05, z + 0.05, col, { emissive: col });
    const fx = d / 2 - 0.02; // front face
    // Bottom shelf: Synology NAS, gigabit switch, UPS
    k.box(-d / 2 + 0.15, 0.25, -w / 2 + 0.3, fx - 0.05, 1.05, -w / 2 + 1.0, '#1b1b1d');
    for (let i = 0; i < 4; i++) k.box(fx - 0.05, 0.35 + i * 0.17, -w / 2 + 0.4, fx - 0.03, 0.48 + i * 0.17, -w / 2 + 0.9, '#2c2c30');
    led(fx - 0.03, 0.95, -w / 2 + 0.85, '#36e07a');
    k.box(-d / 2 + 0.2, 0.25, -w / 2 + 1.2, fx - 0.1, 0.42, -w / 2 + 2.3, '#3b3f45');
    for (let i = 0; i < 6; i++) led(fx - 0.1, 0.32, -w / 2 + 1.3 + i * 0.16, i % 2 ? '#f2b33a' : '#36e07a');
    k.box(-d / 2 + 0.15, 0.25, w / 2 - 0.75, fx - 0.05, 0.9, w / 2 - 0.3, '#111');
    led(fx - 0.05, 0.75, w / 2 - 0.55, '#36e07a');
    // Second shelf: upright tower server, figures beside it
    k.box(-d / 2 + 0.1, 1.95, -w / 2 + 0.3, fx - 0.05, 3.5, -w / 2 + 1.1, '#141416');
    k.box(fx - 0.05, 2.0, -w / 2 + 0.35, fx - 0.03, 3.45, -w / 2 + 1.05, '#202024');
    led(fx - 0.03, 3.3, -w / 2 + 0.95, '#3a8bff');
    const r = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const figs = ['#2ee66b', '#e8e8e8', '#d63a2a', '#f2c230', '#3b7be8', '#ff8fb1', '#7a4a2a'];
    const figures = (y, z1, z2) => {
      for (let z = z1; z < z2; z += 0.32) {
        const fh = 0.25 + r() * 0.35;
        k.box(-0.15, y, z, 0.15, y + fh, z + 0.2, figs[Math.floor(r() * figs.length)]);
      }
    };
    figures(1.95, -w / 2 + 1.4, w / 2 - 0.3);
    figures(3.65, -w / 2 + 0.3, w / 2 - 0.3);
    // Second-to-top shelf: tower lying on its side
    k.box(-d / 2 + 0.15, 4.65, -w / 2 + 0.3, fx - 0.1, 5.4, -w / 2 + 2.3, '#b9bcc1', { metalness: 0.3, roughness: 0.35 });
    k.box(fx - 0.1, 4.75, -w / 2 + 0.4, fx - 0.08, 5.3, -w / 2 + 0.7, '#2a2a2a');
    figures(4.65, -w / 2 + 2.6, w / 2 - 0.3);
    // Top: storage bins
    k.box(-d / 2 + 0.1, h, -w / 2 + 0.2, d / 2 - 0.1, h + 0.9, -0.1, '#dfe6ec', { transparent: true, opacity: 0.6 });
    k.box(-d / 2 + 0.1, h, 0.1, d / 2 - 0.1, h + 1.1, w / 2 - 0.2, '#2a2a2a');
  },
  dogBowls(k, d, w, h, it) {
    for (const z of [-0.3, 0.3]) k.cyl(0, 0, z, 0.32, 0.24, 0.18, '#b9bdc2', 16, { metalness: 0.6, roughness: 0.3 });
  },
  closetDoor(k, d, w, h, it) {
    // Slab across the opening; hinge side 'left' or 'right' as seen from the front.
    k.box(-0.04, 0, -w / 2, 0.04, h, w / 2, it.color || '#e8e4dc');
    for (const y of [0.4, h * 0.55]) k.box(0.04, y, -w / 2 + 0.2, 0.06, y + h * 0.36, w / 2 - 0.2, '#ddd8cf');
    const hingeZ = it.hinge === 'right' ? w / 2 : -w / 2; // local +z is to the right when facing the door (front = +x)
    const knobZ = -hingeZ + Math.sign(hingeZ) * 0.25;
    k.sphere(0.12, 3.1, knobZ, 0.09, '#9a9a9a', { metalness: 0.6, roughness: 0.3 });
    for (const y of [0.7, h - 0.7]) k.box(0.0, y, hingeZ - Math.sign(hingeZ) * 0.03, 0.08, y + 0.3, hingeZ, '#8a8a8a');
    // Swing arc on the floor, opening toward the front
    const ring = new THREE.Mesh(new THREE.RingGeometry(w - 0.05, w, 32, 1, 0, Math.PI / 2), k.mat('#9aa3ad', { side: THREE.DoubleSide, transparent: true, opacity: 0.55 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.04, hingeZ);
    // Arc from the door line (pointing away from the hinge) to straight out the front
    ring.rotation.z = hingeZ < 0 ? -Math.PI / 2 : Math.PI;
    k.group.add(ring);
  },
  bifold(k, d, w, h, it) {
    const n = 4, pw = w / n;
    for (let i = 0; i < n; i++) {
      const z1 = -w / 2 + i * pw + 0.02, z2 = z1 + pw - 0.04;
      const off = i % 2 ? 0.1 : 0;
      k.box(off - 0.04, 0.05, z1, off + 0.04, h, z2, '#e8e4dc');
      k.box(off + 0.04, 0.4, z1 + 0.1, off + 0.06, h - 0.4, z2 - 0.1, '#ddd8cf');
    }
    k.sphere(0.12, 3.2, -0.1, 0.07, '#9a9a9a');
    k.sphere(0.12, 3.2, 0.1, 0.07, '#9a9a9a');
  },
  coats(k, d, w, h, it) {
    k.cyl(0, 5.6, -w / 2, 0.04, 0.04, w, '#bbb', 8).rotation.x = Math.PI / 2;
    k.group.children[k.group.children.length - 1].position.set(0, 5.6, 0);
    k.box(-d / 2, 6.0, -w / 2, d / 2, 6.05, w / 2, '#e9e5dd'); // shelf above the rod
    const cols = ['#5b5f4a', '#2f3a52', '#3a3a3a', '#7a2f2f', '#6b5a44'];
    for (let i = 0; i < 6; i++) {
      const z = -w / 2 + 0.25 + i * ((w - 0.5) / 5);
      k.box(-0.55, 2.8 + (i % 2) * 0.4, z - 0.09, 0.55, 5.55, z + 0.09, cols[i % cols.length]);
    }
    k.box(-d / 2 + 0.1, 6.05, -w / 2 + 0.2, d / 2 - 0.1, 6.5, 0, '#c8a27a'); // boxes on the shelf
  },
  linen(k, d, w, h, it) {
    const cols = ['#2f4f8a', '#e9e5dd', '#8a8f96', '#2a7a6a', '#c9c2b5'];
    for (let j = 0; j < 5; j++) {
      const y = 0.9 + j * 1.25;
      k.box(-d / 2, y, -w / 2, d / 2, y + 0.06, w / 2, '#ece8e0');
      for (let i = 0; i < 3; i++) {
        const z = -w / 2 + 0.2 + i * ((w - 0.4) / 3);
        k.box(-d / 2 + 0.15, y + 0.06, z, d / 2 - 0.2, y + 0.06 + 0.35 + (i % 2) * 0.12, z + (w - 0.4) / 3 - 0.1, cols[(i + j) % cols.length]);
      }
    }
  },
  lounger(k, d, w, h, it) {
    // Zero-gravity chair: tilted frame with a tufted cushion, front = feet
    const frame = '#3a3d42';
    k.box(-d / 2, 0, -w / 2, -d / 2 + 0.08, 1.4, -w / 2 + 0.08, frame);
    k.box(-d / 2, 0, w / 2 - 0.08, -d / 2 + 0.08, 1.4, w / 2, frame);
    k.box(d / 2 - 0.08, 0, -w / 2, d / 2, 1.0, -w / 2 + 0.08, frame);
    k.box(d / 2 - 0.08, 0, w / 2 - 0.08, d / 2, 1.0, w / 2, frame);
    const seat = k.box(-0.9, -0.12, -w / 2 + 0.15, 0.9, 0.12, w / 2 - 0.15, it.color || '#b7b4b2');
    seat.position.set(0.2, 1.25, 0); seat.rotation.z = 0.12;
    const back = k.box(-1.1, -0.12, -w / 2 + 0.15, 1.1, 0.12, w / 2 - 0.15, it.color || '#b7b4b2');
    back.position.set(-d / 2 + 0.55, 2.4, 0); back.rotation.z = -1.05;
    k.box(-0.6, 2.0, -w / 2 - 0.05, 0.6, 2.08, -w / 2 + 0.1, '#1a1a1a'); // arm rests
    k.box(-0.6, 2.0, w / 2 - 0.1, 0.6, 2.08, w / 2 + 0.05, '#1a1a1a');
  },
  barTable(k, d, w, h, it) {
    const c = '#d9bf8f';
    k.box(-d / 2, h - 0.1, -w / 2, d / 2, h, w / 2, c);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x * (d / 2 - 0.15) - 0.06, 0, z * (w / 2 - 0.15) - 0.06, x * (d / 2 - 0.15) + 0.06, h - 0.1, z * (w / 2 - 0.15) + 0.06, c);
  },
  stool(k, d, w, h, it) {
    const c = '#d9bf8f';
    k.box(-d / 2, h - 0.12, -w / 2, d / 2, h, w / 2, c);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(x * (d / 2 - 0.08) - 0.05, 0, z * (w / 2 - 0.08) - 0.05, x * (d / 2 - 0.08) + 0.05, h - 0.12, z * (w / 2 - 0.08) + 0.05, c);
    k.box(-d / 2 + 0.05, h * 0.35, -w / 2 + 0.05, d / 2 - 0.05, h * 0.35 + 0.06, w / 2 - 0.05, c);
  },
  camera(k, d, w, h, it) {
    k.box(-0.15, 0, -0.15, 0, 0.3, 0.15, '#f2f2f2');
    k.sphere(0.12, 0.05, 0, 0.17, '#f2f2f2');
    k.sphere(0.25, 0.0, 0, 0.07, '#111');
  },
};

// String lights hung in a zigzag under the balcony ceiling (not in Home Assistant).
export function buildStringLights(scene, pts, y) {
  const g = new THREE.Group();
  const wire = new THREE.LineBasicMaterial({ color: '#222' });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd9a0' });
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(pts[i][0], y, pts[i][1]), b = new THREE.Vector3(pts[i + 1][0], y, pts[i + 1][1]);
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.35;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(16)), wire));
    const n = Math.max(2, Math.round(a.distanceTo(b) / 1.1));
    for (let j = 1; j < n; j++) {
      const p = curve.getPoint(j / n);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bulbMat);
      bulb.position.set(p.x, p.y - 0.12, p.z); bulb.scale.y = 1.4;
      g.add(bulb);
    }
  }
  scene.add(g);
  return g;
}

// Desk setup for the gaming PC: landscape monitor on the left, two stacked monitors, tower on the right.
function deskSetup(k, it) {
  const x = it.x, y = it.y;
  const screen = (z1, z2, y1, y2) => {
    k.box(x - 0.08, y1, z1, x + 0.05, y2, z2, '#0d0e11');
    k.box(x - 0.12, y1 + 0.05, z1 + 0.05, x - 0.08, y2 - 0.05, z2 - 0.05, '#1c2a3d', { emissive: '#14243a', roughness: 0.2 });
  };
  screen(8.9, 10.6, y + 0.55, y + 1.55); // landscape, left
  screen(10.7, 12.0, y + 0.3, y + 1.15); // stacked lower
  screen(10.8, 11.9, y + 1.2, y + 1.95); // stacked upper, tilted
  k.box(x + 0.05, y, 10.95, x + 0.25, y + 2.0, 11.15, '#222'); // monitor arm
  k.box(x - 0.9, y, 12.0, x + 0.6, y + 1.8, 12.85, '#101010'); // tower
  k.box(x - 1.6, y, 9.4, x - 1.2, y + 0.04, 11.5, '#1a1a1a'); // keyboard
  k.box(x - 1.0, y, 10.0, x - 0.65, y + 0.55, 10.35, '#c69c6d'); // desk speakers
  k.box(x - 1.0, y, 11.6, x - 0.65, y + 0.55, 11.95, '#c69c6d');
}

function ceilingFan(k, it) {
  const [x, y, z] = it.pos;
  k.cyl(x, y - 0.1, z, 0.12, 0.12, 0.5, '#6a6a6a', 10);
  k.cyl(x, y - 0.45, z, 0.45, 0.4, 0.3, '#6a6a6a', 20);
  for (let i = 0; i < 5; i++) {
    const blade = k.box(-0.1, 0, -0.25, 2.1, 0.04, 0.25, '#5a3a24');
    blade.geometry.translate(0.4, 0, 0);
    blade.position.set(x, y - 0.25, z);
    blade.rotation.y = (i / 5) * Math.PI * 2;
  }
  k.sphere(x, y - 0.5, z, 0.32, '#f2efe6', { emissive: '#3a3a30' });
}

function trackLight(k, it) {
  const [x, y, z] = it.pos;
  k.box(x - 1.6, y, z - 0.05, x + 1.6, y + 0.08, z + 0.05, '#9a9a9a', { metalness: 0.6, roughness: 0.3 });
  for (const dx of [-1.3, -0.45, 0.45, 1.3]) {
    const h = k.cyl(x + dx, y - 0.45, z, 0.13, 0.1, 0.4, '#d0d0d0', 10, { metalness: 0.5, roughness: 0.3 });
    h.rotation.x = 0.4;
  }
}

export function buildFurniture(scene, items) {
  const root = new THREE.Group();
  for (const it of items) {
    const g = new THREE.Group();
    const k = makeKit(g);
    if (it.type === 'deskSetup') { deskSetup(k, it); root.add(g); continue; }
    if (it.type === 'fan') { ceilingFan(k, it); root.add(g); continue; }
    if (it.type === 'track') { trackLight(k, it); root.add(g); continue; }
    const fn = B[it.type] || B.block;
    const face = it.face || 'e';
    const turned = face === 'n' || face === 's';
    const d = turned ? it.z2 - it.z1 : it.x2 - it.x1;
    const w = turned ? it.x2 - it.x1 : it.z2 - it.z1;
    fn(k, d, w, it.h ?? 1, it);
    g.rotation.y = ROT[face];
    g.position.set((it.x1 + it.x2) / 2, it.y0 || 0, (it.z1 + it.z2) / 2);
    root.add(g);
  }
  scene.add(root);
  return root;
}

// Lamp bodies. Returns the shade mesh that carries the light's color.
export function buildLamp(group, style, p) {
  const k = makeKit(group);
  const shadeMat = new THREE.MeshBasicMaterial({ color: '#3d4048' });
  const shade = (geo, x, y, z) => { const m = new THREE.Mesh(geo, shadeMat); m.position.set(x, y, z); group.add(m); return m; };
  const [x, y, z] = p;
  switch (style) {
    case 'globe':
      k.cyl(x, y - 0.5, z, 0.22, 0.26, 0.1, '#c8a27a');
      return shade(new THREE.SphereGeometry(0.42, 24, 16), x, y, z);
    case 'cylinder': {
      k.cyl(x, y - 0.62, z, 0.24, 0.24, 0.12, '#2a2a2a');
      return shade(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 12), x, y, z);
    }
    case 'smallCylinder':
      k.cyl(x, y - 0.4, z, 0.16, 0.16, 0.08, '#2a2a2a');
      return shade(new THREE.CylinderGeometry(0.14, 0.14, 0.65, 10), x, y, z);
    case 'sconce': {
      k.box(x + 0.05, y + 0.35, z - 0.06, x + 0.12, y + 0.5, z + 0.06, '#222');
      k.box(x + 0.02, y - 3.8, z - 0.02, x + 0.05, y - 0.4, z + 0.02, '#111'); // cord down the wall
      return shade(new THREE.CylinderGeometry(0.28, 0.12, 0.9, 6), x - 0.15, y, z);
    }
    case 'clamp': {
      const s = shade(new THREE.ConeGeometry(0.3, 0.45, 16, 1, true), x, y, z);
      s.rotation.z = -0.9; s.material = shadeMat.clone(); s.material.side = THREE.DoubleSide;
      k.box(x - 0.45, y - 0.55, z - 0.04, x - 0.05, y - 0.5, z + 0.04, '#222');
      return s;
    }
    case 'square':
      k.box(x - 0.08, y - 0.75, z - 0.08, x + 0.08, y - 0.35, z + 0.08, '#c8a27a');
      return shade(new THREE.BoxGeometry(0.6, 0.75, 0.6), x, y, z);
    case 'tallSquare':
      k.box(x - 0.18, y - 0.75, z - 0.18, x + 0.18, y - 0.68, z + 0.18, '#222');
      return shade(new THREE.BoxGeometry(0.35, 1.05, 0.35), x, y, z);
    case 'drum': {
      k.cyl(x, 0, z, 0.35, 0.35, 0.06, '#444');
      k.cyl(x, 0.06, z, 0.03, 0.03, y - 0.35, '#c9c9c9', 8);
      const s = shade(new THREE.CylinderGeometry(0.55, 0.55, 0.65, 24, 1, true), x, y, z);
      s.material = shadeMat.clone(); s.material.side = THREE.DoubleSide;
      return s;
    }
    case 'desk': {
      k.cyl(x - 0.15, y - 0.75, z, 0.2, 0.2, 0.06, '#f2f2f2');
      k.box(x - 0.17, y - 0.7, z - 0.02, x - 0.13, y - 0.05, z + 0.02, '#f2f2f2');
      return shade(new THREE.SphereGeometry(0.22, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), x, y, z);
    }
    case 'ceiling':
      return shade(new THREE.SphereGeometry(0.55, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), x, y, z).rotateX(Math.PI) && group.children[group.children.length - 1];
    case 'pendant': {
      // Hanging lamp: cord up to the shelf above, open dome shade
      k.box(x - 0.015, y + 0.15, z - 0.015, x + 0.015, y + 0.95, z + 0.015, '#151515');
      const s = shade(new THREE.ConeGeometry(0.34, 0.4, 20, 1, true), x, y, z);
      s.material = shadeMat.clone(); s.material.side = THREE.DoubleSide;
      return s;
    }
    case 'chamber':
      return shade(new THREE.BoxGeometry(0.06, 0.06, 1.2), x, y, z);
    default:
      return shade(new THREE.SphereGeometry(0.3, 16, 12), x, y, z);
  }
}
