"""Wrap build/preview.js into one self-contained page, build/index.html (the browser preview with sample data)."""
from pathlib import Path

root = Path(__file__).resolve().parent.parent
js = (root / 'build/preview.js').read_text().replace('</script', '<\\/script')
head = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Home View preview</title><meta name="claude:search" content="Interactive 3D dollhouse view of a one-bedroom apartment with every smart light placed where it really is. Tap a room to fly the camera in, tap a light to get an on/off switch, brightness slider and color wheel beside it. Runs on sample data; a Home Assistant floor plan card preview.">
<style>html,body{margin:0;height:100%;background:#0b0d12}#app{height:100%;padding:0}home-view-card{--hv-height:100vh;height:100%}</style>
</head><body><div id="app"></div><script>'''
(root / 'build/index.html').write_text(head + js + '</script></body></html>')
