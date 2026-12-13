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

Home Assistant installs the card through HACS (custom repository, type Dashboard), from the latest commit on
`main`. After pushing, wait about 5 minutes before updating it in HACS: GitHub's raw file cache can hand HACS the
previous file for a few minutes. Then check that the file size on the Pi
(`/homeassistant/www/community/home-assistant-home-view/home-view-card.js`, via the File editor app's listdir API)
matches `dist/home-view-card.js`. A new commit changes the resource URL, so browsers fetch the new file.
