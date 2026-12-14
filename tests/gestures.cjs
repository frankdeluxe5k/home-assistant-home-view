// Drives real multi-touch input through Chromium at iPhone and iPad sizes and checks how the view responds.
// Run: npm run preview && npm run test:gestures   (needs Playwright with Chromium; SHOTS=dir saves screenshots)
const { chromium } = require('playwright');
const path = require('path');
const page0 = 'file://' + path.resolve(__dirname, '../build/index.html');
let failed = 0;
const ok = (name, pass, info) => { if (!pass) failed++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}  ${info ?? ''}`); };

async function run(label, width, height) {
  console.log(`\n${label} ${width}x${height}`);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(page0);
  const cdp = await ctx.newCDPSession(p);
  const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const frame = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const wait = (ms) => p.waitForTimeout(ms);
  const view = () => p.evaluate(() => {
    const c = window.__card, t = c._controls.target;
    return { az: c._controls.getAzimuthalAngle(), polar: c._controls.getPolarAngle(), dist: c._camera.position.distanceTo(t), x: t.x, z: t.z,
      room: c._view.room && c._view.room.id, coast: !!c._gestures.coast, fingers: c._gestures.pts.size, panel: !!c._panelObj };
  });
  const floor = (pt) => p.evaluate(([x, y]) => { const c = window.__card; c._camera.updateMatrixWorld(); return c._gestures._floor(x, y).toArray(); }, pt);
  const screen = (w) => p.evaluate((w) => { const c = window.__card; const v = c._controls.target.clone().fromArray(w); const s = c._project(v); return [s.x, s.y]; }, w);
  const gap = (a, q) => Math.hypot(a[0] - q[0], a[1] - q[1]);
  const home = async () => { await p.evaluate(() => { const c = window.__card; c._gestures.cancel(); c._setMenu(false); c._goOverview(true); }); await wait(60); };
  // Move fingers from one place to another in steps, then hold still so there is no flick
  const drag = async (from, to, steps = 14, fn, pace = frame) => {
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      await send('touchMove', fn ? fn(k) : from.map((f, j) => [f[0] + (to[j][0] - f[0]) * k, f[1] + (to[j][1] - f[1]) * k]));
      await pace();
    }
  };
  const quick = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
  const cx = width / 2, cy = height / 2, R = 70;
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${label}-${n}.png` }); };

  // One finger: the floor follows the finger
  await home();
  let a = await view();
  await send('touchStart', [[cx, cy]]);
  await drag([[cx, cy]], [[cx + 20, cy]], 4);
  let w = await floor([cx + 20, cy]);
  await drag([[cx + 20, cy]], [[cx - 30, cy - 70]]);
  let s = await screen(w), v = await view();
  ok('pan sticks to the finger', gap(s, [cx - 30, cy - 70]) < 2, `off by ${gap(s, [cx - 30, cy - 70]).toFixed(2)}px`);
  ok('pan keeps angle and zoom', Math.abs(v.az - a.az) + Math.abs(v.polar - a.polar) + Math.abs(v.dist - a.dist) < 1e-3);
  await wait(200); await send('touchEnd', []); await wait(50);
  ok('held finger does not coast', !(await view()).coast);

  // Flick coasts, then stops; a touch catches it without tapping. A phone runs at 60 frames a second and headless
  // software drawing at about 5, so skip the drawing (not the logic) here to time the flick as a phone would.
  await home();
  console.log('     frame ms with drawing:', await p.evaluate(async () => {
    const c = window.__card, t = performance.now();
    for (let i = 0; i < 5; i++) { c._requestRender(); await new Promise((r) => requestAnimationFrame(r)); }
    const ms = Math.round((performance.now() - t) / 5);
    c._draw = c._renderer.render; c._renderer.render = () => {};
    return ms;
  }));
  await send('touchStart', [[cx, cy]]);
  await drag([[cx, cy]], [[cx - 60, cy]], 5, null, quick);
  await send('touchEnd', []);
  const beforeLift = await view(); await wait(400);
  v = await view();
  ok('flick coasts on', v.x - beforeLift.x > 0.3, `${(v.x - beforeLift.x).toFixed(2)} ft`);
  await send('touchStart', [[cx, cy]]); await send('touchEnd', []); await wait(80);
  v = await view();
  ok('touch catches a coast', !v.coast && !v.room && v.fingers === 0);

  // Twist flick: fingers leaving a moment apart still spin on
  await home();
  const rg = (t) => [[cx - R * Math.cos(t), cy - R * Math.sin(t)], [cx + R * Math.cos(t), cy + R * Math.sin(t)]];
  await send('touchStart', rg(0)); await drag(null, null, 10, (k) => rg(1.2 * k), quick);
  const spin0 = await view();
  await send('touchEnd', [rg(1.2)[0]]); await wait(20); await send('touchEnd', []); await wait(2000);
  v = await view();
  ok('twist flick spins on and settles', v.az - spin0.az > 0.1 && !v.coast && !v.room, (v.az - spin0.az).toFixed(2));
  await p.evaluate(() => { const c = window.__card; c._renderer.render = c._draw; });

  // Pinch about an off-centre point
  await home(); a = await view();
  const px = cx + width * 0.12, py = cy - height * 0.08;
  await send('touchStart', [[px - 40, py], [px + 40, py]]);
  await drag([[px - 40, py], [px + 40, py]], [[px - 55, py], [px + 55, py]], 5);
  w = await floor([px, py]);
  await drag([[px - 55, py], [px + 55, py]], [[px - 110, py], [px + 110, py]]);
  s = await screen(w); v = await view();
  ok('pinch zooms in', v.dist < a.dist * 0.6, `${a.dist.toFixed(1)} -> ${v.dist.toFixed(1)}`);
  ok('pinch holds its centre', gap(s, [px, py]) < 2, `off by ${gap(s, [px, py]).toFixed(2)}px`);
  ok('pinch does not turn or tilt', Math.abs(v.az - a.az) + Math.abs(v.polar - a.polar) < 1e-3);
  // Lift one finger: no jump
  const b1 = await view();
  await send('touchEnd', [[px - 110, py]]); await frame();
  await send('touchMove', [[px - 107, py + 2]]); await frame();
  v = await view();
  ok('lifting one finger does not jump', Math.hypot(v.x - b1.x, v.z - b1.z) < 0.01);
  await drag([[px - 107, py + 2]], [[px - 60, py + 2]], 6);
  ok('the other finger carries on panning', (await view()).x < b1.x - 0.2);
  await wait(200); await send('touchEnd', []); await wait(80);
  ok('no room opened by the gesture', !(await view()).room);

  // Twist clockwise: the scene turns clockwise with the fingers
  await home(); a = await view();
  const ring = (t) => [[cx - R * Math.cos(t), cy - R * Math.sin(t)], [cx + R * Math.cos(t), cy + R * Math.sin(t)]];
  await send('touchStart', ring(0));
  await drag(null, null, 14, (k) => ring(0.6 * k));
  const mid = await view(); w = await floor(ring(0.6)[1]);
  await drag(null, null, 14, (k) => ring(0.6 + 0.6 * k));
  v = await view(); s = await screen(w);
  ok('twist turns by the same angle', Math.abs(v.az - mid.az - 0.6) < 0.02, `${(v.az - mid.az).toFixed(3)} for 0.600`);
  ok('floor turns with the fingertip', s[1] > ring(0.6)[1][1] + 15 && s[0] < ring(0.6)[1][0], s.map(Math.round));
  ok('twist does not zoom', Math.abs(v.dist / a.dist - 1) < 0.01);
  await wait(200); await send('touchEnd', []); await wait(80);
  await shot('turned');
  ok('compass shows when turned', await p.evaluate(() => !window.__card._el.compass.classList.contains('off')));
  const c = await p.evaluate(() => { const r = window.__card._el.compass.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.touchscreen.tap(...c); await wait(900);
  v = await view();
  ok('compass straightens the view', Math.abs(v.az) < 0.01 && await p.evaluate(() => window.__card._el.compass.classList.contains('off')));

  // Two fingers up together: tilt only
  await home(); a = await view();
  await send('touchStart', [[cx - 50, cy + 60], [cx + 50, cy + 60]]);
  await drag([[cx - 50, cy + 60], [cx + 50, cy + 60]], [[cx - 50, cy - 60], [cx + 50, cy - 60]]);
  v = await view();
  ok('two fingers up tilt', v.polar > a.polar + 0.2 && Math.abs(v.az - a.az) < 1e-3 && Math.abs(v.dist - a.dist) < 1e-2, `${a.polar.toFixed(2)} -> ${v.polar.toFixed(2)}`);
  await drag([[cx - 50, cy - 60], [cx + 50, cy - 60]], [[cx - 50, 5], [cx + 50, 5]], 20);
  v = await view(); ok('tilt stops short of the floor', v.polar <= 1.301);
  await wait(200); await send('touchEnd', []); await wait(50);
  await shot('tilted');
  // Dragging from up near the horizon stays sane
  await send('touchStart', [[cx, 70]]); await drag([[cx, 70]], [[cx, 130]], 10); v = await view();
  ok('pan near the horizon stays on the map', [v.x, v.z].every(Number.isFinite) && v.z > -3.1 && v.z < 37.1);
  await wait(200); await send('touchEnd', []);

  // Limits
  await home();
  for (let i = 0; i < 3; i++) { await send('touchStart', [[cx - 150, cy], [cx + 150, cy]]); await drag([[cx - 150, cy], [cx + 150, cy]], [[cx - 15, cy], [cx + 15, cy]], 8); await wait(150); await send('touchEnd', []); }
  v = await view(); ok('zoom out is limited', v.dist < a.dist * 1.6, v.dist.toFixed(1));
  for (let i = 0; i < 4; i++) { await send('touchStart', [[cx, cy]]); await drag([[cx, cy]], [[cx - 170, cy]], 8); await wait(150); await send('touchEnd', []); }
  v = await view(); ok('pan is limited', v.x <= 28.01, v.x.toFixed(1));

  // Taps
  await home(); a = await view();
  await send('touchStart', [[cx - 40, cy], [cx + 40, cy]]); await wait(60); await send('touchEnd', []); await wait(500);
  v = await view(); ok('two-finger tap zooms out, opens nothing', v.dist > a.dist * 1.1 && !v.room);
  await home();
  const spot = await p.evaluate(() => { const r = [...window.__card._el.labels.children].find((e) => e.textContent.includes('Kitchen')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await send('touchStart', [spot]); await drag([spot], [[spot[0] - 60, spot[1] - 40]], 8); await wait(150); await send('touchEnd', []); await wait(100);
  v = await view(); ok('drag starting on a label pans, not opens', !v.room && v.x > 13);
  await home();
  await p.touchscreen.tap(...spot); await wait(900);
  v = await view(); ok('tap on a label opens the room', v.room === 'kitchen', v.room);
  await home();
  const fl = await screen([6, 1, 8]);
  await p.touchscreen.tap(...fl); await wait(900);
  v = await view(); ok('tap on a room opens it', v.room === 'bedroom' || v.panel, v.room);
  await p.evaluate(() => window.__card._closePanel());
  await p.evaluate(() => { const c = window.__card; c._goRoom(c._roomItems.find((r) => r.room.id === 'walkin').room); }); await wait(900);
  await p.evaluate(() => { const c = window.__card; c._gestures._zoomTurn(c._controls.target.clone(), 0, 0.5); c._gestures._commit(); }); await wait(1500);
  ok('compass shows in a turned room', await p.evaluate(() => getComputedStyle(window.__card._el.compass).opacity === '1'), await p.evaluate(() => { const c = window.__card; return JSON.stringify([c._el.compass.className, !!c._anim, c._controls.getAzimuthalAngle(), c._view.room && c._view.room.id]); }));
  await shot('room');
  // Wander out of the room
  for (let i = 0; i < 4; i++) { await send('touchStart', [[cx + 100, cy]]); await drag([[cx + 100, cy]], [[cx - 120, cy]], 8); await wait(150); await send('touchEnd', []); }
  v = await view(); ok('panning away leaves the room', !v.room && v.x > 8.2, v.x.toFixed(1));
  await shot('wandered');
  // Cancelled touches leave nothing behind
  await send('touchStart', [[cx - 40, cy], [cx + 40, cy]]); await drag([[cx - 40, cy], [cx + 40, cy]], [[cx - 80, cy], [cx + 80, cy]], 5);
  await send('touchCancel', []); await wait(80);
  v = await view(); ok('cancel leaves nothing stuck', v.fingers === 0 && !v.coast && !v.room);
  // Turned right round, then fly to a room: never dives through the scene
  await home();
  const closest = await p.evaluate(async () => {
    const c = window.__card, L = c._roomItems.find((r) => r.room.id === 'kitchen').room;
    c._gestures._zoomTurn(c._controls.target.clone(), 0, 0.2); let m = 1e9;
    c._goRoom(L); while (c._anim) { await new Promise((r) => requestAnimationFrame(r)); m = Math.min(m, c._camera.position.distanceTo(c._controls.target)); }
    return m / c._preset.dist;
  });
  ok('fly-to swings around the scene', closest > 0.95, closest.toFixed(2));
  // Mouse still orbits
  await home(); a = await view();
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 60, cy, { steps: 5 }); await p.mouse.up(); await wait(50);
  v = await view(); ok('mouse drag still orbits', Math.abs(v.az - a.az) > 0.1 && !v.room);
  ok('no page errors', !errors.length, errors.join('; '));
  await b.close();
}
(async () => {
  await run('iphone', 393, 852);
  await run('iphone-wide', 852, 420);
  await run('ipad', 1180, 820);
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})();
