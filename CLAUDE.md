# Home View

The `custom:home-view-card` Lovelace card: a 3D dollhouse of the apartment with in-place light controls. Linked into
the umbrella repo `frankdeluxe5k/home-assistant` at `dashboards/home-view`.

- Units are feet. x runs east (left on the listing floor plan), z runs south, y is height. Walls are 8 ft.
- `src/layout.js` is the source of truth for where things are. Positions come from the listing floor plan and
  Frank's photos; when he corrects a position, change it there.
- Every light in `layout.js` names its Home Assistant entity. Ordinary apartment fixtures (track lights, the
  bedroom fan light, the bathroom night light, the balcony string lights) are drawn but not controllable.
- The camera's Status LED and the A1 printer's chamber light are deliberately left out.
- Rebuild `dist/home-view-card.js` with `npm run build` after every source change and commit it with the change.
- Check changes with the preview (`npm run preview`, then open `build/index.html`), on a phone-sized and an
  iPad-sized viewport.
- When testing against Home Assistant, never change the monitors, the TVs or the touchscreen. Before changing any
  light for a test, snapshot it with `scene.create` and restore that scene afterwards.

This repo is public (Frank's choice, so HACS can install it); his other repos stay private. Never commit Home Assistant
secrets, addresses, IPs or anything else that locates the apartment.

Home Assistant installs the card through HACS (custom repository, type Dashboard). After pushing a change, update
it in HACS so the Pi gets the new `dist/home-view-card.js`.
