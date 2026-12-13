// The apartment, in feet.
// x runs east (left to right on the listing plan), z runs south, y is height.
// Positions were traced from the listing floor plan and Frank's photos.

export const WALL_HEIGHT = 8;

export const rooms = [
  { id: 'bedroom', name: 'Bedroom', x1: 0, z1: 2, x2: 12.9, z2: 14.6, floor: 'carpet' },
  { id: 'balcony', name: 'Balcony', x1: 12.9, z1: 0.2, x2: 22, z2: 7.8, floor: 'outdoor' },
  { id: 'living', name: 'Living Room', x1: 12.9, z1: 7.8, x2: 25, z2: 24.3, floor: 'wood', view: -1.5708, polar: 0.48 },
  { id: 'kitchen', name: 'Kitchen', x1: 13.3, z1: 24.3, x2: 25, z2: 33.8, floor: 'wood', view: 3.1416 },
  { id: 'walkin', name: 'Printer Closet', x1: 0, z1: 14.6, x2: 6.2, z2: 21.4, floor: 'wood' },
  { id: 'bath', name: 'Bathroom', x1: 0, z1: 21.4, x2: 6.2, z2: 33.8, floor: 'wood', view: 1.5708, polar: 0.28 },
  { id: 'hall', name: 'Hallway', x1: 6.2, z1: 14.6, x2: 13.3, z2: 33.8, floor: 'wood' },
];

// Static floor patches that are not rooms you can open.
export const extraFloors = [
  { x1: 22, z1: 0.2, x2: 25, z2: 7.8, floor: 'wood' }, // mechanical closet
];

// Wall segments [x1, z1, x2, z2]. Gaps are doorways.
export const walls = [
  // Exterior
  [0, 2, 3.0, 2],
  [9.8, 2, 12.9, 2],
  [0, 2, 0, 33.8],
  [0, 33.8, 9.6, 33.8],
  [13.2, 33.8, 25, 33.8],
  [25, 0.2, 25, 33.8],
  [12.9, 0.2, 12.9, 2],
  [22, 0.2, 25, 0.2],
  // Living room north wall; sliding glass door to the balcony between 16.5 and 20.5
  [12.9, 7.8, 16.5, 7.8],
  [20.5, 7.8, 25, 7.8],
  // Mechanical closet
  [22, 0.2, 22, 3],
  [22, 5.5, 22, 7.8],
  // Bedroom / living, and the nook's back wall
  [12.9, 2, 12.9, 19],
  // Bedroom south wall with walk-in and hall doors
  [0, 14.6, 3, 14.6],
  [5.5, 14.6, 8.8, 14.6],
  [11, 14.6, 12.9, 14.6],
  // Walk-in closet
  [6.2, 14.6, 6.2, 21.4],
  [0, 21.4, 6.2, 21.4],
  // Bathroom east wall with door
  [6.2, 21.4, 6.2, 22.4],
  [6.2, 25, 6.2, 33.8],
  // Nook side and coat closet
  [8.8, 19, 11, 19],
  [11, 19, 12.9, 19],
  [11, 19, 11, 21.5],
  [12.9, 19, 12.9, 21.5],
  // Linen closet (door on its north side, facing the end of the hall) and washer/dryer closet (bifold doors)
  [6.2, 25.3, 7.35, 25.3],
  [6.2, 28, 9.3, 28],
  [9.3, 25.3, 9.3, 28.4],
  [9.3, 33.3, 9.3, 33.8],
  // Kitchen / entry wall
  [13.3, 31.3, 13.3, 33.8], // kitchen / entry partition: runs only as deep as the fridge
];

// Wall pieces above doorways and around windows: [x1, z1, x2, z2, yBottom, yTop]
export const headers = [
  [3.0, 14.6, 5.5, 14.6, 6.8, 8],
  [8.8, 14.6, 11, 14.6, 6.8, 8],
  [6.2, 22.4, 6.2, 25, 6.8, 8],
  [9.6, 33.8, 13.2, 33.8, 6.8, 8],
  [22, 3, 22, 5.5, 6.8, 8],
  [16.5, 7.8, 20.5, 7.8, 7.0, 8],
  [7.35, 25.3, 9.3, 25.3, 6.8, 8],
  [9.3, 28.4, 9.3, 33.3, 6.8, 8],
  [11, 21.5, 12.9, 21.5, 6.8, 8],
  [3.0, 2, 9.8, 2, 0, 2.6],
  [3.0, 2, 9.8, 2, 7.2, 8],
];

// Glass panes: [x1, z1, x2, z2, yBottom, yTop]
export const glass = [
  [3.0, 2, 9.8, 2, 2.6, 7.2],
  [16.5, 7.8, 20.5, 7.8, 0, 7.0],
];

// Furniture. type picks a builder in furniture.js; face is where the front points.
const PINE = '#dcc295';

export const furniture = [
  // ----- Living room -----
  { type: 'rug', x1: 15.4, z1: 8.6, x2: 22.4, z2: 19.4, color: '#30343c', pattern: true },
  { type: 'desk', x1: 22.4, z1: 8.3, x2: 24.9, z2: 13.1, h: 2.5, face: 'w', color: '#2f3136' },
  { type: 'deskSetup', x: 24.3, y: 2.5 },
  { type: 'gamingChair', x1: 20.9, z1: 9.9, x2: 22.3, z2: 11.3, h: 4.4, face: 'e', color: '#232427', accent: '#3a3a3a' },
  { type: 'pegboard', x1: 20.4, z1: 7.95, x2: 22.3, z2: 8.1, y0: 3.0, h: 2.0, face: 's' },
  { type: 'frame', x1: 24.8, z1: 9.5, x2: 24.9, z2: 10.6, y0: 5.0, h: 1.5, face: 'w', color: '#b44a3a' },
  { type: 'frame', x1: 24.8, z1: 11.1, x2: 24.9, z2: 12.1, y0: 5.0, h: 1.5, face: 'w', color: '#a8663a' },
  { type: 'frame', x1: 22.7, z1: 7.95, x2: 23.8, z2: 8.05, y0: 5.0, h: 1.5, face: 's', color: '#c06a4a' },
  { type: 'speaker', x1: 24.4, z1: 13.0, x2: 24.9, z2: 13.6, y0: 5.9, h: 0.9, face: 'w' },
  // Rear speakers: the right one sits just past the tall LEGO shelf (it can't hang inside it), the left one
  // mirrors it about the TVs' center line
  { type: 'speaker', name: 'Rear left', x1: 13.0, z1: 12.6, x2: 13.5, z2: 13.2, y0: 6.6, h: 0.9, face: 'e' },
  { type: 'speaker', name: 'Rear right', x1: 13.0, z1: 19.0, x2: 13.5, z2: 19.6, y0: 6.6, h: 0.9, face: 'e' },
  { type: 'comics', x1: 24.75, z1: 13.1, x2: 24.9, z2: 13.65, y0: 1.6, h: 5.2, face: 'w', n: 7 },
  { type: 'tvStand', x1: 23.3, z1: 13.8, x2: 24.9, z2: 18.4, h: 1.6, face: 'w' },
  { type: 'tv', name: 'LG C4', x1: 24.72, z1: 13.75, x2: 24.9, z2: 18.45, y0: 2.75, h: 2.65, face: 'w' },
  { type: 'tv', name: 'TCL', x1: 24.72, z1: 14.1, x2: 24.9, z2: 18.1, y0: 5.6, h: 2.25, face: 'w' },
  { type: 'cubby', x1: 23.3, z1: 18.7, x2: 24.9, z2: 22.7, h: 6.0, face: 'w', cols: 2, rows: 5, color: '#6d665e', seed: 4 },
  { type: 'recliner', x1: 17.3, z1: 15.0, x2: 20.0, z2: 17.6, h: 3.5, face: 'e', color: '#26304a' },
  { type: 'coffeeTable', x1: 17.6, z1: 12.5, x2: 20.0, z2: 14.6, h: 1.55, face: 'e', color: '#7a5534' },
  { type: 'couch', x1: 16.2, z1: 19.9, x2: 23.2, z2: 22.4, h: 2.8, face: 'n', color: '#363d4c' },
  { type: 'island', x1: 15.0, z1: 22.5, x2: 20.0, z2: 24.9, h: 3.0, face: 's' },
  { type: 'block', name: 'Living room heater', x1: 13.45, z1: 12.4, x2: 14.15, z2: 13.1, h: 1.15, y0: 1.65, color: '#151515' },
  { type: 'block', name: "Finn's crate", x1: 13.2, z1: 8.4, x2: 15.8, z2: 11.0, h: 2.0, color: '#1c1c1c', wire: true },
  { type: 'curtain', x1: 13.0, z1: 7.85, x2: 20.2, z2: 8.2, h: 7.5, face: 's', color: '#15171b' },
  { type: 'coffeeCart', name: 'Coffee stand', x1: 20.2, z1: 22.5, x2: 22.6, z2: 23.9, h: 4.6, face: 'n' },
  { type: 'airPurifier', x1: 14.4, z1: 22.8, x2: 15.0, z2: 23.4, h: 1.3 },
  { type: 'track', pos: [18.6, 7.9, 16.3] },
  // ----- Balcony -----
  { type: 'rug', x1: 13.4, z1: 0.9, x2: 20.6, z2: 7.2, color: '#d9d4c8', pattern: true },
  { type: 'lounger', x1: 13.3, z1: 3.6, x2: 15.3, z2: 6.8, face: 'n', color: '#b7b4b2' },
  { type: 'barTable', x1: 14.0, z1: 1.0, x2: 15.8, z2: 2.8, h: 3.4, face: 'e' },
  { type: 'stool', x1: 13.3, z1: 1.3, x2: 13.9, z2: 1.9, h: 2.4, face: 'e' },
  { type: 'stool', x1: 16.0, z1: 1.6, x2: 16.6, z2: 2.2, h: 2.4, face: 'w' },
  { type: 'openShelf', name: 'Bamboo shelf', x1: 21.0, z1: 6.4, x2: 21.9, z2: 7.6, h: 4.3, face: 'w', color: '#cfae74', boards: 5, seed: 91 },
  { type: 'closetDoor', name: 'Water heater closet door', x1: 21.95, z1: 3.05, x2: 22.05, z2: 5.45, h: 6.8, face: 'w', hinge: 'right' },
  { type: 'camera', name: 'Balcony camera', x1: 21.7, z1: 0.3, x2: 21.9, z2: 0.5, y0: 6.9, h: 0.4, face: 'n' },
  // ----- Kitchen -----
  { type: 'rug', x1: 18.2, z1: 26.0, x2: 23.0, z2: 31.0, color: '#8f969d' },
  { type: 'cabinet', name: 'Pantry', x1: 23.8, z1: 24.4, x2: 25.0, z2: 25.9, h: 7.4, face: 'w', color: '#efede8', doors: 1 },
  { type: 'sink', x1: 23.0, z1: 25.9, x2: 25.0, z2: 28.6, h: 3.0, face: 'w' },
  { type: 'dishwasher', x1: 23.0, z1: 28.6, x2: 25.0, z2: 30.6, h: 3.0, face: 'w' },
  { type: 'baseCab', x1: 23.0, z1: 30.6, x2: 25.0, z2: 33.8, h: 3.0, face: 'w', items: ['espresso'] },
  { type: 'baseCab', x1: 20.8, z1: 31.8, x2: 23.0, z2: 33.8, h: 3.0, face: 'n', items: ['airfryer'] },
  { type: 'stove', x1: 18.3, z1: 31.8, x2: 20.8, z2: 33.8, h: 3.0, face: 'n' },
  { type: 'baseCab', x1: 15.7, z1: 31.8, x2: 18.3, z2: 33.8, h: 3.0, face: 'n', items: ['towels'] },
  { type: 'dogBowls', name: "Finn's bowls", x1: 22.0, z1: 28.9, x2: 22.7, z2: 30.3, h: 0.2, face: 'w' },
  { type: 'fridge', x1: 13.4, z1: 31.4, x2: 15.7, z2: 33.8, h: 5.9, face: 'n' },
  { type: 'upperCab', x1: 23.8, z1: 25.9, x2: 25.0, z2: 33.8, y0: 5.0, h: 2.4, face: 'w' },
  { type: 'upperCab', x1: 20.8, z1: 32.6, x2: 23.8, z2: 33.8, y0: 5.0, h: 2.4, face: 'n' },
  { type: 'microwave', x1: 18.3, z1: 32.4, x2: 20.8, z2: 33.8, y0: 4.9, h: 1.5, face: 'n' },
  { type: 'upperCab', x1: 18.3, z1: 32.6, x2: 20.8, z2: 33.8, y0: 6.4, h: 1.0, face: 'n' },
  { type: 'upperCab', x1: 15.7, z1: 32.6, x2: 18.3, z2: 33.8, y0: 5.0, h: 2.4, face: 'n' },
  { type: 'upperCab', x1: 13.4, z1: 32.4, x2: 15.7, z2: 33.8, y0: 6.4, h: 1.0, face: 'n' },
  { type: 'track', pos: [20.5, 7.9, 28.5] },
  // ----- Hall and entry -----
  { type: 'rug', x1: 7.0, z1: 20.5, x2: 8.6, z2: 25.2, color: '#5b6066' },
  { type: 'rug', x1: 10.3, z1: 31.4, x2: 12.8, z2: 33.4, color: '#cfd6dc' },
  { type: 'hallRack', x1: 9.35, z1: 26.0, x2: 10.65, z2: 28.3, h: 6.2, face: 'e' },
  { type: 'washerDryer', x1: 6.4, z1: 28.6, x2: 9.0, z2: 33.4, h: 3.2, face: 'e' },
  { type: 'bifold', x1: 9.25, z1: 28.45, x2: 9.35, z2: 33.25, h: 6.7, face: 'e' },
  { type: 'linen', x1: 6.3, z1: 25.4, x2: 9.2, z2: 27.9, face: 'n' },
  { type: 'closetDoor', name: 'Linen closet door', x1: 7.4, z1: 25.25, x2: 9.25, z2: 25.35, h: 6.7, face: 'n', hinge: 'left' },
  { type: 'coats', x1: 11.1, z1: 19.1, x2: 12.85, z2: 21.4, face: 's' },
  { type: 'closetDoor', name: 'Coat closet door', x1: 11.1, z1: 21.45, x2: 12.85, z2: 21.55, h: 6.7, face: 's', hinge: 'right' },
  { type: 'door', name: 'Front door', x1: 9.8, z1: 33.72, x2: 13.0, z2: 33.88, h: 6.8, face: 'n', color: '#b8b0a2' },
  { type: 'pegboard', x1: 6.2, z1: 18.4, x2: 6.35, z2: 19.8, y0: 3.0, h: 2.1, face: 'e', color: '#f0f0f0', seed: 31 },
  { type: 'frame', x1: 6.2, z1: 16.2, x2: 6.3, z2: 17.5, y0: 3.6, h: 1.6, face: 'e', color: '#f4f4f4' },
  { type: 'counter', x1: 11.3, z1: 14.8, x2: 12.9, z2: 18.95, h: 2.6, face: 'w', color: '#7d6a55' },
  { type: 'block', name: 'Nook shelf', x1: 12.0, z1: 14.8, x2: 12.9, z2: 18.95, y0: 4.1, h: 0.15, color: '#cfc8bb' },
  { type: 'block', name: 'Nook shelf', x1: 12.0, z1: 14.8, x2: 12.9, z2: 18.95, y0: 5.3, h: 0.15, color: '#cfc8bb' },
  { type: 'a1', x1: 11.6, z1: 15.5, x2: 12.8, z2: 17.0, y0: 2.6, h: 1.4, face: 'w' },
  { type: 'gamingChair', x1: 9.7, z1: 16.0, x2: 11.0, z2: 17.4, h: 4.0, face: 'e', color: '#1d2a33', accent: '#1f8fb3' },
  // ----- Bathroom -----
  { type: 'rug', x1: 1.8, z1: 25.5, x2: 3.8, z2: 30.6, color: '#1f2f7a' },
  { type: 'vanity', x1: 0.1, z1: 22.0, x2: 1.9, z2: 26.1, face: 'e' },
  { type: 'toilet', x1: 0.2, z1: 27.6, x2: 2.4, z2: 29.1, face: 'e' },
  { type: 'openShelf', x1: 0.3, z1: 26.3, x2: 1.3, z2: 27.4, h: 2.8, face: 'e', color: '#f2f2f2', boards: 3, seed: 41 },
  { type: 'upperCab', x1: 0.1, z1: 27.2, x2: 1.2, z2: 29.4, y0: 5.0, h: 2.3, face: 'e', color: '#8a3e1f' },
  { type: 'tub', x1: 0.2, z1: 31.0, x2: 6.0, z2: 33.7, h: 1.8, face: 'n' },
  // ----- Bedroom -----
  { type: 'bed', x1: 6.9, z1: 2.15, x2: 12.2, z2: 9.1, face: 's' },
  { type: 'cabinet', name: 'Nightstand', x1: 5.4, z1: 2.2, x2: 6.8, z2: 3.8, h: 2.2, face: 's', color: '#e8dfcc', doors: 1 },
  { type: 'openShelf', name: 'Shoe rack', x1: 4.2, z1: 2.2, x2: 5.2, z2: 3.6, h: 2.4, face: 's', color: '#7a6a58', boards: 3, seed: 51 },
  { type: 'travelCrate', x1: 2.0, z1: 2.4, x2: 4.0, z2: 4.5, h: 1.9, face: 'e' },
  { type: 'drawers', x1: 0.1, z1: 2.2, x2: 1.6, z2: 4.4, h: 3.1, face: 'e' },
  { type: 'cubby', x1: 0.1, z1: 4.6, x2: 1.6, z2: 8.0, h: 4.4, face: 'e', cols: 3, rows: 3, color: '#e6dcc8', seed: 9 },
  { type: 'tv', name: 'Bedroom TV', x1: 0.55, z1: 4.9, x2: 0.75, z2: 7.7, y0: 4.45, h: 1.85, face: 'e' },
  { type: 'openShelf', x1: 0.1, z1: 8.1, x2: 1.7, z2: 11.1, h: 6.8, face: 'e', color: PINE, boards: 4, drawers: true, seed: 61 },
  { type: 'tallCab', x1: 0.1, z1: 11.2, x2: 1.9, z2: 14.4, h: 7.3, face: 'e', color: PINE },
  { type: 'serverShelf', name: 'Server shelf', x1: 10.9, z1: 9.4, x2: 12.7, z2: 14.3, h: 6.4, face: 'w', color: PINE },
  { type: 'curtain', x1: 3.0, z1: 2.05, x2: 9.8, z2: 2.35, y0: 1.6, h: 5.6, face: 's', color: '#1d3557' },
  { type: 'fan', pos: [6.4, 7.95, 8.4] },
  // ----- Printer closet (printers on the left as you walk in, filament on the right) -----
  { type: 'table', x1: 4.0, z1: 15.1, x2: 6.1, z2: 19.8, h: 3.0, face: 'w', color: '#c9a36b' },
  { type: 'printer', name: 'X2D', x1: 4.2, z1: 15.3, x2: 5.95, z2: 17.15, y0: 3.0, h: 2.1, face: 'w', accent: '#3bb6d6' },
  { type: 'printer', name: 'Second printer', x1: 4.2, z1: 17.45, x2: 5.95, z2: 19.4, y0: 3.0, h: 2.25, face: 'w', accent: '#e0452f' },
  { type: 'cubby', x1: 0.1, z1: 15.6, x2: 1.2, z2: 18.8, h: 1.9, face: 'e', cols: 2, rows: 1, color: '#222', seed: 3 },
  { type: 'spoolRack', x1: 0.1, z1: 15.2, x2: 1.0, z2: 20.4, y0: 2.4, h: 3.2, face: 'e', rows: 3 },
  { type: 'wireShelf', x1: 0.1, z1: 14.8, x2: 1.3, z2: 21.2, y0: 6.3, face: 'e', seed: 81 },
  { type: 'wireShelf', x1: 5.0, z1: 14.8, x2: 6.15, z2: 21.2, y0: 6.3, face: 'w', seed: 82 },
  { type: 'wireShelf', x1: 0.3, z1: 20.1, x2: 6.0, z2: 21.35, y0: 6.6, face: 'n', seed: 83 },
  { type: 'airPurifier', x1: 2.2, z1: 19.9, x2: 2.8, z2: 20.5, h: 1.3 },
];

// Lights. pos is the center of the shade. style picks the lamp body (furniture.js buildLamp).
// kind: 'bulb' (default) | 'strip' | 'plug'. Strips use from/to, or runs for several segments.
export const lights = [
  // Living room
  { entity: 'light.smart_rgbtw_bulb_3', name: 'Wall Torch 1', room: 'living', style: 'sconce', pos: [24.75, 6.0, 9.0] },
  { entity: 'light.smart_rgbtw_bulb_4', name: 'Wall Torch 2', room: 'living', style: 'sconce', pos: [24.75, 6.0, 12.6] },
  { entity: 'light.office_desk_crosshatch_lamp', name: 'Desk Crosshatch Lamp', room: 'living', style: 'smallCylinder', pos: [24.6, 2.95, 10.6] },
  { entity: 'light.smart_rgb_bulb_24110720597148520503c4e7ae0f3d53', name: 'Red Lamp', room: 'living', style: 'cylinder', pos: [24.1, 6.65, 19.4] },
  { entity: 'light.smart_rgbtw_bulb', name: 'Ceiling Globe', room: 'living', style: 'globe', pos: [13.8, 7.85, 15.6] },
  { entity: 'light.office_standing_office_lamp', name: 'Purple Lamp', room: 'living', style: 'cylinder', pos: [13.8, 6.55, 13.6] },
  { entity: 'light.smart_rgb_bulb_24110727051692520503c4e7ae0f3d1d', name: 'Green Lamp', room: 'living', style: 'cylinder', pos: [13.8, 6.55, 8.8] },
  { entity: 'light.smart_rgbtw_bulb_2', name: 'Reading Lamp', room: 'living', style: 'clamp', pos: [14.25, 6.75, 16.9] },
  { entity: 'light.smart_rgb_led_strip_25080111310468560f02c4e7ae1f0d50', name: 'Lego Shelf', room: 'living', kind: 'strip', runs: [[[14.45, 4.46, 8.35], [14.45, 4.46, 14.05]], [[14.45, 5.79, 8.35], [14.45, 5.79, 14.05]]] },
  { entity: 'light.smart_rgb_led_strip_24030725369784560f0248e1e9eed7ea', name: 'Theater Strip', room: 'living', kind: 'strip', runs: [[[24.65, 2.8, 13.9], [24.65, 2.8, 18.3]], [[24.65, 2.8, 13.9], [24.65, 5.3, 13.9]], [[24.65, 2.8, 18.3], [24.65, 5.3, 18.3]]] },
  { entity: 'switch.living_room_xmas_lights', name: 'Xmas Lights', room: 'living', kind: 'plug', from: [13.1, 7.55, 8.3], to: [24.6, 7.55, 8.3] },
  // Kitchen
  { entity: 'light.smart_rgb_led_strip_24030762045471560f0248e1e9eee0dd', name: 'Kitchen LED Strip', room: 'kitchen', kind: 'strip', runs: [[[24.35, 7.45, 26.0], [24.35, 7.45, 33.2]], [[13.5, 7.45, 33.2], [24.35, 7.45, 33.2]]] },
  { entity: 'light.smart_rgb_led_strip_25090516675717560f01c4e7ae20d3be', name: 'Island LED Strip', room: 'kitchen', kind: 'strip', from: [15.15, 2.82, 22.62], to: [19.85, 2.82, 22.62] },
  // Hall
  { entity: 'light.office_globe_lamp', name: 'Globe Lamp', room: 'hall', style: 'globe', pos: [10.05, 6.7, 27.6] },
  { entity: 'light.smart_rgb_bulb_24110786200660520503c4e7ae0f2af2', name: 'Hallway Light', room: 'hall', style: 'tallSquare', pos: [12.45, 6.1, 18.4] },
  // Bedroom
  { entity: 'light.smart_rgbtw_bulb_5', name: 'Blue Lamp', room: 'bedroom', style: 'cylinder', pos: [0.9, 7.95, 13.9] },
  { entity: 'light.office_square_lamp', name: 'Square Lamp', room: 'bedroom', style: 'square', pos: [0.9, 7.6, 8.7] },
  { entity: 'light.smart_rgb_bulb_24110739101651520503c4e7ae0f3b98', name: 'Corner Bed Lamp', room: 'bedroom', style: 'drum', pos: [1.9, 5.4, 4.55] },
  { entity: 'light.smart_rgbtw_bulb_7', name: 'Bedroom Reading Lamp', room: 'bedroom', style: 'desk', pos: [7.5, 4.15, 2.3] },
  // Printer closet
  // Hanging lamp in the back corner beside the printers, under the corner wire shelves
  { entity: 'light.smart_rgbtw_bulb_6', name: 'Printer Closet', room: 'walkin', style: 'pendant', pos: [5.3, 5.35, 20.45] },
  { entity: 'light.printer_closet_x2d_printer_chamber_light', name: 'X2D Chamber Light', room: 'walkin', style: 'chamber', pos: [5.6, 4.9, 16.25] },
];

// Balcony string lights: zigzag under the ceiling, [x, z] points.
export const balconyStrings = { y: 7.8, pts: [[13.1, 0.5], [15.0, 7.6], [17.0, 0.5], [19.0, 7.6], [21.0, 0.5], [21.8, 7.4]] };

// Ordinary fixtures that are not in Home Assistant (track lights and the fan are in furniture).
export const fixtures = [
  { name: 'Kitchen ceiling light', pos: [16.6, 7.9, 27.4] },
  { name: 'Bathroom night light', pos: [0.8, 3.0, 29.4], small: true },
];
