import * as THREE from 'three';

// Detailed model of the LEGO display wall on the living room's west wall.
// Short unit: front face at x = 14.6 (facing east into the room), back against the wall at x = 13.0.
// Tall unit: built the same way, then turned around onto the east wall beside the TVs.

const PINE = '#dcc295';
const PINE_DARK = '#c4a674';
const BIN = '#5d6169';
const ROAD = '#55595f';
const PLATE_GREEN = '#3f7d3a';

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function buildLegoWall(scene) {
  const g = new THREE.Group();
  let target = g; // group the next boxes go into
  const mats = {};
  const mat = (c, extra = {}) => {
    const k = c + JSON.stringify(extra);
    return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...extra }));
  };
  const box = (x1, y1, z1, x2, y2, z2, color, extra) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), mat(color, extra));
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    target.add(m);
    return m;
  };

  const X0 = 13.05, X1 = 14.6; // back, front
  const post = 0.13;

  // Ivar-style side frame: front and back posts with cross rails
  const sideFrame = (z, h) => {
    box(X1 - post, 0, z - post / 2, X1, h, z + post / 2, PINE);
    box(X0, 0, z - post / 2, X0 + post, h, z + post / 2, PINE);
    for (const y of [0.25, h / 2, h - 0.1]) box(X0, y - 0.06, z - 0.04, X1, y + 0.06, z + 0.04, PINE_DARK);
    // diagonal cross brace at the back
    const len = Math.hypot(h, 0.01);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.03, len * 0.9, 0.03), mat('#9c9c9c'));
    br.position.set(X0 + 0.05, h / 2, z);
    target.add(br);
  };
  const shelf = (z1, z2, y) => box(X0, y - 0.05, z1, X1, y + 0.05, z2, PINE);

  // City level: gray street at the front, row of colorful buildings at the back
  const cityLevel = (z1, z2, y, seed, maxH = 1.15) => {
    const r = rng(seed);
    box(X0 + 0.05, y + 0.05, z1 + 0.05, X1 - 0.05, y + 0.08, z2 - 0.05, ROAD);
    const colors = ['#b5523b', '#d8c39a', '#f1ece2', '#5f8f93', '#c98a3c', '#8a4d3a', '#e2d6b8', '#6b7fa8'];
    let z = z1 + 0.1;
    while (z < z2 - 0.35) {
      const w = 0.35 + r() * 0.45;
      const h = 0.45 + r() * (maxH - 0.45);
      const zz = Math.min(z + w, z2 - 0.1);
      box(X0 + 0.1, y + 0.08, z, X0 + 0.75, y + 0.08 + h, zz, colors[Math.floor(r() * colors.length)]);
      // roof cap
      box(X0 + 0.08, y + 0.08 + h, z - 0.02, X0 + 0.77, y + 0.14 + h, zz + 0.02, '#7a3b2c');
      z = zz + 0.04;
    }
    // little cars on the street
    for (let i = 0; i < 4; i++) {
      const cz = z1 + 0.4 + r() * (z2 - z1 - 0.8);
      box(X1 - 0.5, y + 0.08, cz, X1 - 0.3, y + 0.2, cz + 0.28, ['#d93b2b', '#f2c230', '#222', '#e7e7e7'][i % 4]);
    }
  };

  // Castle level: green plates with gray castle and tan cottages
  const castleLevel = (z1, z2, y, seed) => {
    const r = rng(seed);
    box(X0 + 0.05, y + 0.05, z1 + 0.05, X1 - 0.05, y + 0.08, z2 - 0.05, PLATE_GREEN);
    let z = z1 + 0.15;
    while (z < z2 - 0.5) {
      const castle = r() > 0.45;
      const w = castle ? 0.7 + r() * 0.5 : 0.45 + r() * 0.3;
      const h = castle ? 0.9 + r() * 0.35 : 0.55 + r() * 0.25;
      const zz = Math.min(z + w, z2 - 0.1);
      box(X0 + 0.12, y + 0.08, z, X0 + 0.85, y + 0.08 + h, zz, castle ? '#a7a9ad' : '#d6b98b');
      if (castle) {
        for (let t = z; t < zz - 0.1; t += 0.2) box(X0 + 0.12, y + 0.08 + h, t, X0 + 0.85, y + 0.2 + h, t + 0.1, '#a7a9ad');
      } else {
        box(X0 + 0.1, y + 0.08 + h, z - 0.03, X0 + 0.87, y + 0.3 + h, zz + 0.03, '#8b3a2a');
      }
      z = zz + 0.1;
    }
    // trees
    for (let i = 0; i < 3; i++) {
      const tz = z1 + 0.3 + r() * (z2 - z1 - 0.6);
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 6), mat('#2f6b33'));
      t.position.set(X1 - 0.35, y + 0.35, tz);
      g.add(t);
    }
  };

  const bin = (z1, z2, y1, y2) => box(X0 + 0.1, y1, z1, X1 - 0.08, y2, z2, BIN);

  // ---------- short unit: two bays, z 8.2 to 14.2, 5.9 ft tall ----------
  const S = { z1: 8.2, zm: 11.2, z2: 14.2, h: 5.9 };
  sideFrame(S.z1, S.h); sideFrame(S.zm, S.h); sideFrame(S.z2, S.h);
  // Bottom board in both bays, lower shelf only in the south bay (crate takes the north bay)
  shelf(S.z1, S.z2, 0.3);
  shelf(S.zm, S.z2, 1.6);
  shelf(S.z1, S.z2, 2.95); // city level
  shelf(S.z1, S.z2, 4.55); // castle level
  shelf(S.z1, S.z2, S.h - 0.05); // top
  // South bay storage: two bins at the bottom, bin + heater + bin on the middle shelf
  bin(S.zm + 0.15, S.zm + 1.45, 0.35, 1.5);
  bin(S.zm + 1.55, S.z2 - 0.15, 0.35, 1.5);
  bin(S.zm + 0.15, S.zm + 1.05, 1.65, 2.85);
  bin(S.zm + 2.0, S.z2 - 0.15, 1.65, 2.85);
  // Crate bed on top of the crate
  box(13.4, 2.0, 8.6, 15.0, 2.2, 10.6, '#9ab0b8');
  cityLevel(S.z1, S.z2, 2.95, 11);
  castleLevel(S.z1, S.z2, 4.55, 23);

  // ---------- tall unit (the two skyscrapers) ----------
  // Modelled against the west wall at z 14.5 to 18.9, then turned around onto the east wall
  // beside the TVs: x 23.3 to 24.85, z 18.6 to 23.0, wide bay to the south.
  const tall = new THREE.Group();
  target = tall;
  const T = { z1: 14.5, zm: 17.4, z2: 18.9, h: 7.3 };
  sideFrame(T.z1, T.h); sideFrame(T.zm, T.h); sideFrame(T.z2, T.h);
  // Wide bay: cabinet base, display, upper shelf, top
  box(X0, 0, T.z1 + 0.07, X1 - 0.02, 2.6, T.zm - 0.07, '#d4b383');
  box(X1 - 0.03, 0.1, T.z1 + 0.1, X1, 2.5, (T.z1 + T.zm) / 2 - 0.02, '#cfa978'); // left door
  box(X1 - 0.03, 0.1, (T.z1 + T.zm) / 2 + 0.02, X1, 2.5, T.zm - 0.1, '#cfa978'); // right door
  shelf(T.z1, T.zm, 2.65);
  shelf(T.z1, T.zm, 6.05);
  shelf(T.z1, T.zm, T.h - 0.05);
  box(X0 + 0.05, 2.7, T.z1 + 0.1, X1 - 0.05, 2.73, T.zm - 0.1, ROAD);
  // Avengers Tower: tall glassy tower; Daily Bugle: gray tower with red sign
  box(X0 + 0.15, 2.7, T.z1 + 0.25, X0 + 1.0, 5.95, T.z1 + 1.15, '#8fc3e6', { transparent: true, opacity: 0.85, roughness: 0.2, metalness: 0.1 });
  box(X0 + 0.25, 5.4, T.z1 + 0.35, X0 + 0.9, 5.95, T.z1 + 1.05, '#d8e6f0');
  box(X0 + 0.15, 2.7, T.z1 + 1.35, X0 + 0.95, 5.6, T.z1 + 2.05, '#9a9da3');
  box(X0 + 0.95, 5.2, T.z1 + 1.4, X0 + 1.0, 5.5, T.z1 + 2.0, '#c8302a');
  box(X0 + 0.15, 2.7, T.z1 + 2.15, X0 + 0.8, 3.5, T.zm - 0.15, '#b5523b');
  // Top shelf: set boxes and books
  box(X0 + 0.1, 6.1, T.z1 + 0.15, X0 + 0.9, 6.95, T.z1 + 0.75, '#e7c13a');
  box(X0 + 0.1, 6.1, T.z1 + 0.8, X0 + 0.7, 6.8, T.z1 + 1.4, '#e8e4dc');
  // Narrow bay: lots of shelves, white storage box at the bottom, small builds
  for (const y of [0.3, 1.25, 2.2, 3.25, 4.4, 5.55, T.h - 0.05]) shelf(T.zm, T.z2, y);
  box(X0 + 0.1, 0.35, T.zm + 0.1, X1 - 0.08, 1.2, T.z2 - 0.1, '#f0f0f0');
  box(X0 + 0.1, 3.3, T.zm + 0.15, X0 + 0.8, 4.0, T.z2 - 0.2, '#8a4d3a');
  box(X0 + 0.1, 2.25, T.zm + 0.2, X0 + 0.6, 2.6, T.zm + 0.7, '#2a2a2a');
  tall.rotation.y = Math.PI;
  tall.position.set(37.9, 0, 37.5);
  g.add(tall);
  target = g;

  scene.add(g);
  return g;
}
