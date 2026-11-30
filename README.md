# Catholic Endless Museum

Static three.js site. Open index.html through any web server. The path runs from the early Church to modern times (js/periods.js).
A period opens only when it has a real, named place that is a measured survey scan (or an exact rebuild) and has passed photo comparison.

- js/main.js: renderer, thumb joystick / W A S D / drag-look, adult eye height 2.05 m above the scanned floor, fullscreen
  (asks for landscape on phones), quiet top bar with the place and date, walk-in doors that lead on to the next place.
- js/rooms/scan.js: a room made from a real 3D survey scan. Shown unlit, exactly as captured. Walking uses a floor grid
  computed from the scan (assets/scans/*.walk.json, made by tools/walkmap.py).
- js/rooms/sg_*.js: Catacombs of San Gennaro, Naples (upper vestibule; Crypt of the Bishops; chapel of St Agrippinus).
- js/rooms/scrovegni.js: movement-test shell only, not linked and not a reconstruction.
- tools/verify.py: Playwright + SwiftShader checks at 412x915 and 1280x800 (enter from the timeline, joystick/keys,
  eye height, the full door chain back to the timeline) and phone landscape.
- ASSETS.md: credits and licences. RESEARCH.md: sources, QC and disclosures.
