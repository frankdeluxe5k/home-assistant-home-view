import './home-view-card.js';
import { hsvToRgb } from './home-view-card.js';
import { lights } from './layout.js';

// Stand-in for Home Assistant: same state shape, callService updates state.
const COLOR = ['color_temp', 'hs', 'xy'];
const start = {
  'light.smart_rgbtw_bulb_3': [true, 200, [255, 120, 40], COLOR],
  'light.smart_rgbtw_bulb_4': [true, 200, [230, 60, 255], COLOR],
  'light.office_desk_crosshatch_lamp': [true, 188, [59, 185, 255], COLOR],
  'light.smart_rgb_bulb_24110720597148520503c4e7ae0f3d53': [true, 255, [255, 40, 20], ['color_temp', 'rgb']],
  'light.smart_rgbtw_bulb': [true, 192, [255, 36, 0], COLOR],
  'light.office_standing_office_lamp': [true, 178, [255, 219, 53], COLOR],
  'light.smart_rgb_bulb_24110727051692520503c4e7ae0f3d1d': [true, 255, [40, 255, 120], ['color_temp', 'rgb']],
  'light.smart_rgbtw_bulb_2': [false, 255, [255, 176, 111], COLOR],
  'light.smart_rgb_led_strip_25080111310468560f02c4e7ae1f0d50': [true, 230, [255, 30, 40], ['rgb']],
  'light.smart_rgb_led_strip_24030725369784560f0248e1e9eed7ea': [true, 230, [255, 90, 30], ['rgb']],
  'switch.living_room_xmas_lights': [true],
  'light.smart_rgb_led_strip_24030762045471560f0248e1e9eee0dd': [true, 220, [200, 60, 255], ['rgb']],
  'light.smart_rgb_led_strip_25090516675717560f01c4e7ae20d3be': [true, 220, [170, 70, 255], ['rgb']],
  'light.office_globe_lamp': [true, 255, [255, 42, 200], COLOR],
  'light.smart_rgb_bulb_24110786200660520503c4e7ae0f2af2': [true, 200, [170, 60, 255], ['color_temp', 'rgb']],
  'light.smart_rgbtw_bulb_5': [true, 128, [255, 40, 40], COLOR],
  'light.office_square_lamp': [true, 178, [255, 214, 170], COLOR],
  'light.smart_rgb_bulb_24110739101651520503c4e7ae0f3b98': [true, 255, [60, 255, 90], ['color_temp', 'rgb']],
  'light.smart_rgbtw_bulb_7': [false, 255, [255, 163, 87], COLOR],
  'light.smart_rgbtw_bulb_6': [true, 255, [255, 230, 200], COLOR],
  'light.printer_closet_x2d_printer_chamber_light': [true, 255, [255, 255, 255], ['onoff']],
};

const states = {};
for (const l of lights) {
  const [on, bri, rgb, modes] = start[l.entity] || [false];
  const attributes = { friendly_name: l.name };
  if (!l.entity.startsWith('switch.')) {
    attributes.supported_color_modes = modes;
    if (on) { attributes.rgb_color = rgb; if (!modes.includes('onoff')) attributes.brightness = bri; }
    attributes._rgb = rgb; attributes._bri = bri;
  }
  states[l.entity] = { entity_id: l.entity, state: on ? 'on' : 'off', attributes };
}

const kelvinRgb = (k) => (k <= 3000 ? [255, 190, 125] : k <= 4500 ? [255, 228, 196] : [236, 242, 255]);

const card = document.createElement('home-view-card');
card.setConfig({ title: 'Home View' });

const hass = {
  states,
  callService(domain, service, data) {
    const s = states[data.entity_id];
    if (!s) return Promise.resolve();
    const a = { ...s.attributes };
    let state = s.state;
    if (service === 'turn_off') state = 'off';
    else if (service === 'turn_on') {
      state = 'on';
      if (data.brightness_pct != null) a._bri = Math.round(data.brightness_pct * 2.55);
      if (data.hs_color) a._rgb = hsvToRgb(data.hs_color[0], data.hs_color[1] / 100, 1);
      if (data.color_temp_kelvin) a._rgb = kelvinRgb(data.color_temp_kelvin);
    }
    if (domain === 'light') {
      if (state === 'on') { a.rgb_color = a._rgb; if (!(a.supported_color_modes || []).includes('onoff')) a.brightness = a._bri; }
      else { delete a.rgb_color; delete a.brightness; }
    }
    states[data.entity_id] = { ...s, state, attributes: a };
    setTimeout(() => { card.hass = { ...hass, states: { ...states } }; }, 120);
    return Promise.resolve();
  },
};

document.getElementById('app').appendChild(card);
card.hass = hass;
window.__card = card;
