// A room that is a real 3D survey scan, shown unlit exactly as captured.
// The floor follows the scan mesh. You can walk on any ground the scan recorded;
// only solid walls and the actual edge of the mesh stop you (no extra margins).
export function scanRoom(cfg){
  return { async build(THREE, scene, renderer, opts){
    const {GLTFLoader, MeshoptDecoder} = await import('three');
    const base = new URL('../../assets/scans/', import.meta.url).href;
    const [gl, wm] = await Promise.all([
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + cfg.file + '.glb?v=' + cfg.v),
      fetch(base + cfg.file + '.walk.json?v=' + cfg.v).then(r => r.json())
    ]);
    gl.scene.traverse(m => { if (m.isMesh) {
      const map = m.material.map; if (map) {
        map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        map.colorSpace = THREE.SRGBColorSpace;
        map.magFilter = THREE.LinearFilter;
        map.minFilter = THREE.LinearMipmapLinearFilter;
        map.generateMipmaps = true;
        map.needsUpdate = true;
      }
      const hasVC = !!(m.geometry && m.geometry.getAttribute('color'));
      m.material = new THREE.MeshBasicMaterial({
        map, color: 0xffffff, vertexColors: hasVC, side: THREE.DoubleSide, fog: false
      });
    }});
    scene.add(gl.scene);
    const bg = new THREE.Color(cfg.dark != null ? cfg.dark : 0xc5ced6);
    scene.background = bg;
    if (cfg.fog) scene.fog = new THREE.FogExp2(bg, cfg.fog);
    const bin = atob(wm.f), n = bin.length / 2, F = new Int16Array(n);
    for (let i = 0; i < n; i++) F[i] = (bin.charCodeAt(2*i) | (bin.charCodeAt(2*i+1) << 8)) << 16 >> 16;
    const cell = (x, z) => { const i = Math.floor((x - wm.x0) / wm.cell), j = Math.floor((z - wm.z0) / wm.cell);
      if (i < 0 || j < 0 || i >= wm.w || j >= wm.h) return null; const v = F[j * wm.w + i]; return v === -32768 ? null : v / 100; };
    const STEP = cfg.step || 0.7;
    let curF = cell(cfg.spawn.x, cfg.spawn.z) ?? 0;
    const room = {
      spawn: cfg.spawn, doors: cfg.doors, spots: cfg.spots || [], defaultNote: cfg.note || '', plaque: cfg.plaque,
      walk(x, z){ const f = cell(x, z); if (f === null) return false; if (Math.abs(f - curF) > STEP) return false; curF = f; return true; },
      floorAt(x, z){ const f = cell(x, z); return f === null ? curF : f; },
      snap(x, z){ const f = cell(x, z); if (f !== null) curF = f; return curF; },
      reset(){ curF = cell(cfg.spawn.x, cfg.spawn.z) ?? 0; }
    };
    for (const d of room.doors) { const f = cell(d.x, d.z) ?? curF; d.ly = f + (d.h || 2.35); }
    for (const s of room.spots) { s.y = s.y ?? ((cell(s.x, s.z) ?? curF) + 2); }
    return room;
  }};
}
