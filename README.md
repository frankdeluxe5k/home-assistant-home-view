# Home View

A Home Assistant Lovelace card that shows the apartment as a 3D dollhouse. Every smart light sits where it really
is and glows in its live color and brightness. Tap a room to fly the camera into it; tap a light to get an on/off
switch, a brightness slider and a color wheel right beside it in the 3D view.

A see-through Scenes menu on the left lists the scenes. The bulb activates a scene, or turns its lights off when it is
the active one (the scene activated last, while any of its lights is on). Tap a scene's name to list its lights, each
with a switch; tap a light's name to fly to it and open its controls. Only lights are listed or turned off, never
switches or plugs in the scene.

The Rooms tab beside Scenes lists every room with how many of its lights are on; tap one to fly there, or Whole home
to go back to the overview.

Moving around works like a 3D map:

| Touch | Does |
| --- | --- |
| Drag with one finger | Slide the view; flick to coast |
| Pinch | Zoom on the spot between your fingers |
| Twist two fingers | Turn the view |
| Slide two fingers up or down | Tilt |
| Tap with two fingers | Zoom out |

Pinch, twist and drag combine in one gesture. A compass appears once the view is turned or tilted; tap it to
straighten up, or tap Home for the whole apartment. On a trackpad in Safari, pinch and twist work too. With a mouse,
drag turns and tilts, right-drag slides and the wheel zooms.

The Home Assistant app has its own multi-finger swipes (such as two fingers sideways to go back or forward). If one
gets in the way, set it to None under Settings > Companion app > Gestures.

The outdoors follows the real day: the window glass, the balcony and the floor inside each window brighten and dim
with the sun's elevation (`sun.sun`) and the weather, warmer near sunrise and sunset, greyer when it's overcast.
When it rains or snows, a light fall shows just past the balcony railing.

Built with three.js, bundled into one file: `dist/home-view-card.js`.

## Install

In HACS, add this repository as a custom repository with the type Dashboard, then download Home View.
HACS registers `/hacsfiles/home-assistant-home-view/home-view-card.js` as a dashboard resource.

## Use

    type: custom:home-view-card
    title: Home View        # optional
    height: 100vh           # optional, default 75vh
    weather_entity: weather.home   # optional; outdoor conditions, default weather.home
    scenes:                 # optional; default is every saved scene, A to Z
      - scene.good_morning
      - scene.lounge

## Build

    npm install
    npm run build      # dist/home-view-card.js, the file Home Assistant loads
    npm run preview    # build/index.html, a browser preview running on sample light data
    npm run test:gestures   # multi-touch checks against the preview; needs Playwright

## Files

- `src/layout.js`: the floor plan in feet (x east, z south, y up): rooms, walls, door headers, glass, furniture,
  and every light with its Home Assistant entity, room, lamp style and position.
- `src/furniture.js`: furniture and lamp builders, and the balcony string lights.
- `src/detail.js`: the detailed LEGO display wall.
- `src/home-view-card.js`: the card: scene, wall fading, room camera moves, live light states, the light panel.
- `src/gestures.js`: touch and trackpad controls, coasting; the mouse stays with three.js OrbitControls.
- `src/weather.js`: outdoor daylight and rain or snow.
- `src/preview.js`: a stand-in for Home Assistant used by the preview page (`?elev=5&wx=snowy` sets the sun and weather).
