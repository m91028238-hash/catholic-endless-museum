# Catholic Endless Museum

Static three.js site. Open index.html through any web server. The organising path runs from the early Church to modern times (js/periods.js). A period opens only when its named real interior has passed photo comparison; none has yet.

- js/main.js – renderer, thumb joystick / W A S D / drag-look, adult eye height 2.05 m, fullscreen (asks for landscape on phones), quiet top bar with the time-line position, walk-in doors.
- js/rooms/scrovegni.js – movement-test shell only, reachable with ?dev=1&room=scrovegni, not linked from the timeline and not a reconstruction.
- tools/verify.py – Playwright + SwiftShader checks at 412x915, 1280x800 and phone landscape.
- RESEARCH.md – sources, findings and what is missing.
