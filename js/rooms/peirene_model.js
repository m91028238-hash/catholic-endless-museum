// Fountain of Peirene, Ancient Corinth: rebuilt from the CyArk survey of the fountain (model by vashar, CC BY 4.0).
// Two measured surfaces, both resampled from the survey (nothing added):
//  - the ground, walls, apses and basins as seen from above, 10 cm, with the survey's own colour on level surfaces and a
//    CC0 limestone surface on the wall faces (tinted by the survey colour nearby);
//  - the Roman facade with its six arched chambers and two-storey front as seen from the court, 4 cm, with the
//    survey's own colour; the chambers behind the arches (not reached by the survey) are dark recesses.
export async function addPeirene(THREE, scene, env) {
  const { V, maxAniso, limeDiff, limeNor } = env;
  const base = new URL('../../assets/pe22/', import.meta.url).href;
  const loader = new THREE.TextureLoader();
  const tex = (f, srgb) => new Promise((res, rej) => loader.load(base + f + V, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; res(t);
  }, undefined, rej));
  const bin = f => fetch(base + f + V).then(r => r.arrayBuffer());
  const ap = new URL('../../assets/ap21/', import.meta.url).href;
  const texA = (f, srgb) => new Promise((res, rej) => loader.load(ap + f + V, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; res(t);
  }, undefined, rej));
  const [M, topB, facB, extB, topAlb, topMask, facCol, facMask, bD, bN] = await Promise.all([
    fetch(base + 'meta.json' + V).then(r => r.json()), bin('top.bin'), bin('fac.bin'), bin('ext.bin'),
    tex('top_alb.jpg', true), tex('top_mask.png', false), tex('fac_col.jpg', true), tex('fac_mask.png', false),
    texA('bed_diff.jpg', true), texA('bed_nor.jpg', false)
  ]);
  const grp = new THREE.Group();
  const maskData = (t, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const lN = limeNor.clone(); lN.needsUpdate = true; lN.wrapS = lN.wrapT = THREE.RepeatWrapping;
  const lD = limeDiff.clone(); lD.needsUpdate = true; lD.wrapS = lD.wrapT = THREE.RepeatWrapping;

  // ---------- top surface ----------
  const T = M.top, TH = new Int16Array(topB), tm = maskData(topMask, T.w, T.h);
  {
    const N = T.w * T.h, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
    const AW = M.alb.w * M.alb.cell, AH = M.alb.h * M.alb.cell;
    for (let i = 0; i < T.h; i++) for (let j = 0; j < T.w; j++) {
      const k = i * T.w + j, x = T.x0 + (j + 0.5) * T.cell, z = T.z0 + (i + 0.5) * T.cell;
      pos[k * 3] = x; pos[k * 3 + 1] = TH[k] / 100; pos[k * 3 + 2] = z;
      uv[k * 2] = (x - M.alb.x0) / AW; uv[k * 2 + 1] = 1 - (z - M.alb.z0) / AH;
    }
    const ok = k => tm[k * 4] > 127, idx = [];
    for (let i = 0; i < T.h - 1; i++) for (let j = 0; j < T.w - 1; j++) {
      const a = i * T.w + j, b = a + 1, c = a + T.w, d = c + 1;
      if (ok(a) && ok(b) && ok(c) && ok(d)) idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    // wall direction from heights smoothed over about 0.5 m, so the stone courses follow curved apse walls without
    // flipping between the 10 cm grid steps
    {
      let a = new Float32Array(T.w * T.h), b = new Float32Array(T.w * T.h);
      for (let k = 0; k < T.w * T.h; k++) a[k] = TH[k] / 100;
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < T.h; i++) for (let j = 0; j < T.w; j++) {
          let sm = 0, n = 0;
          for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= T.h || jj >= T.w) continue; sm += a[ii * T.w + jj]; n++; }
          b[i * T.w + j] = sm / n;
        }
        const t = a; a = b; b = t;
      }
      const sn = new Float32Array(T.w * T.h * 2);
      for (let i = 0; i < T.h; i++) for (let j = 0; j < T.w; j++) {
        const gx = a[i * T.w + Math.min(T.w - 1, j + 1)] - a[i * T.w + Math.max(0, j - 1)];
        const gz = a[Math.min(T.h - 1, i + 1) * T.w + j] - a[Math.max(0, i - 1) * T.w + j];
        const l = Math.hypot(gx, gz) || 1; sn[(i * T.w + j) * 2] = -gx / l; sn[(i * T.w + j) * 2 + 1] = -gz / l;
      }
      geo.setAttribute('sn', new THREE.BufferAttribute(sn, 2));
    }
    const mat = new THREE.MeshStandardMaterial({ map: topAlb, roughness: 0.93, metalness: 0 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { lD: { value: lD }, lN: { value: lN }, bD: { value: bD }, bN: { value: bN } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; attribute vec2 sn; varying vec2 vSn; varying vec3 vSnV;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = transformed; vWn = normalize(objectNormal); vSn = sn; vSnV = normalize(normalMatrix * vec3(sn.x, 0.0, sn.y));');
      // wall faces: coursed poros ashlar as in the photographs of the court (courses 0.61 m and blocks 0.95-1.5 m, after
      // Hill's standard blocks of 1.20-1.25 x 0.59-0.63 m; breaking joint); the survey cannot resolve the joints, so their exact places are not measured
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D lD; uniform sampler2D lN; uniform sampler2D bD; uniform sampler2D bN; varying vec3 vWp; varying vec3 vWn; varying vec2 vSn; varying vec3 vSnV;
        vec2 wallUv(vec3 p) { vec2 t = normalize(vec2(-vSn.y, vSn.x) + 1e-5); return vec2(dot(p.xz, t), p.y); }
        float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        vec3 ashlar(vec2 q) { float row = floor(q.y / 0.61); float ry = fract(q.y / 0.61);
          float L = 0.95 + 0.55 * hsh(vec2(row, 3.1)); float sx = q.x / L + 0.5 * mod(row, 2.0) + 0.37 * hsh(vec2(row, 7.7));
          float bx = fract(sx); vec2 id = vec2(floor(sx), row);
          float jx = min(bx, 1.0 - bx) * L, jy = min(ry, 1.0 - ry) * 0.61; float j = min(jx, jy);
          return vec3(smoothstep(0.004, 0.02, j), hsh(id), 0.0); }`)
        .replace('#include <map_fragment>', `
          vec3 an = abs(vWn); float steep = 1.0 - smoothstep(0.45, 0.8, an.y);
          vec2 sq = wallUv(vWp);
          vec3 top = texture2D(map, vMapUv).rgb;
          vec3 tint = texture2D(map, vMapUv, 4.0).rgb;                       // survey colour of the wall nearby
          vec3 ash = ashlar(sq);
          vec3 stone = texture2D(bD, sq / 1.3 + ash.y * 3.7).rgb;
          float sl = dot(stone, vec3(0.333));
          vec3 buff = vec3(0.33, 0.285, 0.21);
          vec3 tl = vec3(dot(tint, vec3(0.333))) * vec3(1.10, 1.0, 0.82);
          vec3 face = (0.45 + 1.1 * sl) * mix(buff, tl, 0.5) * (0.85 + 0.25 * ash.y);
          face *= mix(0.55, 1.0, ash.x);
          float gr = dot(texture2D(lD, vWp.xz / 1.6).rgb, vec3(0.333)) / 0.62;
          top = mix(vec3(dot(top, vec3(0.333))), top, 0.6) * vec3(1.10, 1.02, 0.86);   // the survey's light is cool; warmed to the buff of the photographs
          diffuseColor.rgb *= mix(top * (0.82 + 0.18 * gr), face, steep);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 an2 = abs(vWn); vec2 sq2 = wallUv(vWp); vec2 tuv = vWp.xz / 1.6;
            float st = 1.0 - smoothstep(0.45, 0.8, an2.y);
            // wall faces lit with the wall direction smoothed over 0.5 m: no 10 cm grid steps on curved or oblique walls
            if (st > 0.01 && dot(vSnV, vSnV) > 0.25) { vec3 sv = normalize(vSnV); if (dot(sv, normal) < 0.0) sv = -sv; normal = normalize(mix(normal, sv, st * 0.85)); }
            vec3 a2 = ashlar(sq2);
            vec3 dn = mix(texture2D(lN, tuv).xyz, texture2D(bN, sq2 / 1.3 + a2.y * 3.7).xyz, st) * 2.0 - 1.0;
            normal = normalize(normal + (0.55 + 0.5 * st) * vec3(dn.x, dn.y, 0.0)); }`);
    };
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  }

  // ---------- facade relief ----------
  {
    const F = M.fac, FD = new Int16Array(facB), fm = maskData(facMask, F.w, F.h);
    const N = F.w * F.h, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
    for (let i = 0; i < F.h; i++) for (let j = 0; j < F.w; j++) {
      const k = i * F.w + j;
      pos[k * 3] = F.x0 + (j + 0.5) * F.cell; pos[k * 3 + 1] = F.y1 - (i + 0.5) * F.cell; pos[k * 3 + 2] = FD[k] / 100;
      uv[k * 2] = (j + 0.5) / F.w; uv[k * 2 + 1] = 1 - (i + 0.5) / F.h;
    }
    const ok = k => fm[k * 4] > 127, idx = [];
    for (let i = 0; i < F.h - 1; i++) for (let j = 0; j < F.w - 1; j++) {
      const a = i * F.w + j, b = a + 1, c = a + F.w, d = c + 1;
      if (!(ok(a) && ok(b) && ok(c) && ok(d))) continue;
      const za = FD[a], zb = FD[b], zc = FD[c], zd = FD[d];
      if (Math.max(za, zb, zc, zd) - Math.min(za, zb, zc, zd) > 160) continue;
      idx.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ map: facCol, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { lD: { value: lD }, lN: { value: lN } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFp = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lD; uniform sampler2D lN; varying vec3 vFp;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float gr = dot(texture2D(lD, vFp.xy / 1.6).rgb, vec3(0.333)) / 0.62; diffuseColor.rgb *= 0.8 + 0.2 * gr;
          diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.333))), diffuseColor.rgb, 0.6) * vec3(1.10, 1.02, 0.86);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 dn = texture2D(lN, vFp.xy / 1.6).xyz * 2.0 - 1.0; normal = normalize(normal + 0.5 * vec3(dn.x, dn.y, 0.0)); }`);
    };
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  }

  // ---------- the two free-standing column shafts in front of the central chambers, measured from the survey
  // (centre, radius 0.29 m, from the parapet to the surveyed top); their survey surface was too rough to keep
  {
    const cm = new THREE.MeshStandardMaterial({ map: bD, normalMap: bN, normalScale: new THREE.Vector2(0.8, 0.8), color: new THREE.Color(0.62, 0.68, 0.80), roughness: 0.85, metalness: 0 });
    for (const [cx, cz, r, y0, y1] of [[-1.83, 8.71, 0.29, 2.3, 5.9], [0.60, 8.66, 0.29, 2.3, 6.15]]) {
      const g = new THREE.CylinderGeometry(r * 0.93, r, y1 - y0, 40, 1, false);
      const u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 2 * Math.PI * r / 1.3, u.getY(k) * (y1 - y0) / 1.3);
      const m = new THREE.Mesh(g, cm); m.position.set(cx, (y0 + y1) / 2, cz); m.castShadow = m.receiveShadow = true; grp.add(m);
    }
    // a round stone drum lying in the court north of the basin stair (survey: 0.62 m across, 0.17 m above the floor)
    const dg = new THREE.CylinderGeometry(0.31, 0.31, 0.2, 36); const dm = new THREE.Mesh(dg, cm);
    dm.position.set(-1.28, 2.44, -3.3); dm.castShadow = dm.receiveShadow = true; grp.add(dm);
  }

  // ---------- walking surface and surrounding ground level ----------
  const walkH = new Float32Array(T.w * T.h);
  for (let k = 0; k < T.w * T.h; k++) walkH[k] = tm[k * 4] > 127 ? TH[k] / 100 : NaN;
  const E = M.ext, EF = new Float32Array(extB);
  return { group: grp, walk: { ...T, H: walkH }, ext: { ...E, H: EF.subarray(0, E.w * E.h), D: EF.subarray(E.w * E.h) } };
}
