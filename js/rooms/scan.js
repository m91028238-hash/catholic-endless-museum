// A room that is a real 3D survey scan, shown unlit exactly as captured.
// The floor follows the scan mesh. You can walk on any ground the scan recorded;
// only solid walls and the actual edge of the mesh stop you (no extra margins).
// Apollo carries a second, world-aligned albedo (emissiveMap) for the ground,
// path and rocks near the spawn. It is the same survey colour, cleaned, and a
// fine grain is added in the shader so a 2 m eye height is sharp. The real gap
// in that albedo is left empty.
const NEAR_VERT = `
attribute vec4 color;
varying vec2 vUv;
varying vec3 vCol;
varying vec3 vWorld;
void main(){
  vUv = uv;
  vCol = color.rgb;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const NEAR_FRAG = `
uniform sampler2D map;
uniform sampler2D nearMap;
uniform vec2 nearOrigin;
uniform float nearSpan;
uniform vec2 spawn;
uniform vec2 nearRadius;
uniform vec2 nearHeight;
varying vec2 vUv;
varying vec3 vCol;
varying vec3 vWorld;
float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float tri(vec3 p, vec3 n, float f){
  vec3 w = abs(n);
  w = w * w;
  w = w * w;
  w /= (w.x + w.y + w.z + 1e-4);
  return vnoise(p.yz * f) * w.x + vnoise(p.xz * f) * w.y + vnoise(p.xy * f) * w.z;
}
void main(){
  vec3 base = texture2D(map, vUv).rgb * vCol;
  vec2 uvn = (vWorld.xz - nearOrigin) / nearSpan;
  float inTex = step(0.0, uvn.x) * step(0.0, uvn.y) * step(uvn.x, 1.0) * step(uvn.y, 1.0);
  vec4 nr = texture2D(nearMap, uvn);
  float dist = distance(vWorld.xz, spawn);
  float rad = 1.0 - smoothstep(nearRadius.x, nearRadius.y, dist);
  float low = 1.0 - smoothstep(nearHeight.x, nearHeight.y, vWorld.y);
  float cov = smoothstep(0.25, 0.7, nr.a);
  float k = inTex * rad * low * cov;
  vec3 nrm = cross(dFdx(vWorld), dFdy(vWorld));
  float nl = length(nrm);
  nrm = nl > 1e-5 ? nrm / nl : vec3(0.0, 1.0, 0.0);
  float px = max(length(dFdx(vWorld)), length(dFdy(vWorld)));
  float f1 = min(140.0, 0.35 / max(px, 1e-4));
  float f2 = min(48.0, 0.16 / max(px, 1e-4));
  float g = tri(vWorld, nrm, f1);
  float g2 = tri(vWorld, nrm, f2);
  float sharp = smoothstep(0.045, 0.008, px);
  float tone = 1.0 + sharp * ((g - 0.5) * 0.30 + (g2 - 0.5) * 0.12);
  vec3 clean = nr.rgb * tone;
  gl_FragColor = vec4(mix(base, clean, k), 1.0);
  #include <colorspace_fragment>
}`;
export function scanRoom(cfg){
  return { async build(THREE, scene, renderer, opts){
    const {GLTFLoader, MeshoptDecoder} = await import('three');
    const base = new URL('../../assets/scans/', import.meta.url).href;
    const [gl, wm] = await Promise.all([
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + cfg.file + '.glb?v=' + cfg.v),
      fetch(base + cfg.file + '.walk.json?v=' + cfg.v).then(r => r.json())
    ]);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    gl.scene.traverse(m => { if (m.isMesh) {
      const src = m.material;
      const map = src.map;
      const nearMap = src.emissiveMap || null;
      const prep = (tex) => {
        if (!tex) return;
        tex.anisotropy = maxAniso;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
      };
      prep(map);
      const hasVC = !!(m.geometry && m.geometry.getAttribute('color'));
      if (nearMap && hasVC) {
        prep(nearMap);
        nearMap.wrapS = THREE.ClampToEdgeWrapping;
        nearMap.wrapT = THREE.ClampToEdgeWrapping;
        nearMap.generateMipmaps = false;
        nearMap.minFilter = THREE.LinearFilter;
        const ex = src.userData || {};
        const origin = ex.nearOrigin || [cfg.spawn.x - 11, cfg.spawn.z - 11];
        const span = ex.nearSpan || 22;
        const rad = ex.nearRadius || [8, 10.5];
        const ht = ex.nearHeight || [1.7, 2.9];
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            map: { value: map },
            nearMap: { value: nearMap },
            nearOrigin: { value: new THREE.Vector2(origin[0], origin[1]) },
            nearSpan: { value: span },
            spawn: { value: new THREE.Vector2(cfg.spawn.x, cfg.spawn.z) },
            nearRadius: { value: new THREE.Vector2(rad[0], rad[1]) },
            nearHeight: { value: new THREE.Vector2(ht[0], ht[1]) },
          },
          vertexShader: NEAR_VERT,
          fragmentShader: NEAR_FRAG,
          side: THREE.DoubleSide,
          fog: false,
        });
        mat.map = map;
        mat.nearMap = nearMap;
        m.material = mat;
      } else {
        const mat = new THREE.MeshBasicMaterial({
          map, color: 0xffffff, vertexColors: hasVC, side: THREE.DoubleSide, fog: false
        });
        if (map) {
          map.anisotropy = maxAniso;
          map.magFilter = THREE.LinearFilter;
          map.minFilter = THREE.LinearMipmapLinearFilter;
          map.generateMipmaps = true;
          map.needsUpdate = true;
        }
        m.material = mat;
      }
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
