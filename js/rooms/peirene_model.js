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
  const b23 = new URL('../../assets/pe23/', import.meta.url).href;
  const [M, topB, extB, topAlb, topMask, bD, bN, sD, sN, FJ, plB] = await Promise.all([
    fetch(base + 'meta.json' + V).then(r => r.json()), fetch(b23 + 'top.bin' + V).then(r => r.arrayBuffer()), bin('ext.bin'),
    tex('top_alb.jpg', true), tex('top_mask.png', false),
    texA('bed_diff.jpg', true), texA('bed_nor.jpg', false), texA('soil_diff.jpg', true), texA('soil_nor.jpg', false),
    fetch(b23 + 'facade.json' + V).then(r => r.json()), fetch(b23 + 'plants.bin' + V).then(r => r.arrayBuffer())
  ]);
  const grp = new THREE.Group();
  const maskData = (t, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const lN = limeNor.clone(); lN.needsUpdate = true; lN.wrapS = lN.wrapT = THREE.RepeatWrapping;
  const lD = limeDiff.clone(); lD.needsUpdate = true; lD.wrapS = lD.wrapT = THREE.RepeatWrapping;

  // ---------- top surface ----------
  const T = M.top, TH = new Int16Array(topB), tm = maskData(topMask, T.w, T.h);
  // worn, irregular wall tops: cells on a wall top (more than 0.4 m above a neighbour within 0.3 m) lowered by 0-15 cm per
  // block of about 1.1 m, as the eroded block tops in the photographs (the survey holds the wall height, not its block edges)
  {
    const H0 = TH.slice(), hh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let i = 3; i < T.h - 3; i++) for (let j = 3; j < T.w - 3; j++) {
      const k = i * T.w + j, h = H0[k]; let mn = h;
      for (let d = 1; d <= 3; d++) mn = Math.min(mn, H0[k + d], H0[k - d], H0[k + d * T.w], H0[k - d * T.w]);
      if (h - mn > 40) { const x = T.x0 + j * T.cell, z = T.z0 + i * T.cell; TH[k] = h - Math.round(15 * hh(Math.floor((x + z * 0.7) / 1.1), Math.floor(h / 61))); }
    }
  }
  {
    const N = T.w * T.h, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
    const AW = M.alb.w * M.alb.cell, AH = M.alb.h * M.alb.cell;
    for (let i = 0; i < T.h; i++) for (let j = 0; j < T.w; j++) {
      const k = i * T.w + j, x = T.x0 + (j + 0.5) * T.cell, z = T.z0 + (i + 0.5) * T.cell;
      pos[k * 3] = x; pos[k * 3 + 1] = TH[k] / 100; pos[k * 3 + 2] = z;
      uv[k * 2] = (x - M.alb.x0) / AW; uv[k * 2 + 1] = 1 - (z - M.alb.z0) / AH;
    }
    const ok = k => tm[k * 4] > 127, idx = [];
    // the facade itself (z 9.55-11.65 above the court) is modelled in blocks below, so the survey surface is not drawn there
    const fz = k => { const z = pos[k * 3 + 2], x = pos[k * 3]; const y = pos[k * 3 + 1]; if (z > 10.15 && z < 15.7 && y > 2.6 && y < 4.9 && FJ.arch.c.some(c => Math.abs(x - c) < 0.98)) return true; return z > 9.55 && z < 11.65 && pos[k * 3 + 1] > 2.95; };
    for (let i = 0; i < T.h - 1; i++) for (let j = 0; j < T.w - 1; j++) {
      const a = i * T.w + j, b = a + 1, c = a + T.w, d = c + 1;
      if (ok(a) && ok(b) && ok(c) && ok(d) && !(fz(a) || fz(b) || fz(c) || fz(d))) idx.push(a, c, b, b, c, d);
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
      Object.assign(s.uniforms, { lD: { value: lD }, lN: { value: lN }, bD: { value: bD }, bN: { value: bN }, sD: { value: sD }, sN: { value: sN } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; attribute vec2 sn; varying vec2 vSn; varying vec3 vSnV;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = transformed; vWn = normalize(objectNormal); vSn = sn; vSnV = normalize(normalMatrix * vec3(sn.x, 0.0, sn.y));');
      // wall faces: coursed poros ashlar as in the photographs of the court (courses 0.61 m and blocks 0.95-1.5 m, after
      // Hill's standard blocks of 1.20-1.25 x 0.59-0.63 m; breaking joint); the survey cannot resolve the joints, so their exact places are not measured
      // wall faces: coursed poros ashlar (courses 0.61 m, blocks 0.95-1.5 m, after Hill's standard blocks of 1.20-1.25 x 0.59-0.63 m;
      // breaking joint), projected on the two wall axes and blended by the face direction, so no face is stretched; each block
      // bevelled and its face slightly out of plane; the survey cannot resolve the joints, so their exact places are not measured.
      // level ground: CC0 soil and stone, chosen and tinted by the survey's own colour (the survey colour itself is too coarse up close)
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D lD; uniform sampler2D lN; uniform sampler2D bD; uniform sampler2D bN; uniform sampler2D sD; uniform sampler2D sN;
        varying vec3 vWp; varying vec3 vWn; varying vec2 vSn; varying vec3 vSnV;
        float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        // x: joint mask, y: block id hash, zw: bevel slope (along, up)
        float vn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
        // rough weathered masonry: wavy, uneven courses and joints (reused poros blocks bonded with mortar, Robinson 2011);
        // above 6.2 m (the terrace behind the facade) small rubble, as in the photographs
        vec4 ashlar(vec2 q0) { float sc = q0.y > 6.2 ? 0.45 : 1.0; vec2 q = q0 / sc;
          q.y += 0.16 * (vn2(vec2(q.x * 0.6, 1.0 + floor(q.y / 0.61))) - 0.5) + 0.05 * (vn2(q * 2.1) - 0.5); q.x += 0.1 * (vn2(vec2(q.y * 2.3, 5.0)) - 0.5);
          float row = floor(q.y / 0.61); float ry = fract(q.y / 0.61);
          // per-block step in the bed joint and occasional split blocks, so the courses do not read as a pattern
          { float hb = hsh(vec2(floor(q.x / 0.9 + 0.5 * mod(row, 2.0)), row)); ry = fract(ry + 0.12 * (hb - 0.5)); if (hb > 0.78) ry = fract(ry * 2.0); }
          float L = (sc < 1.0 ? 0.5 : 0.55) + 1.0 * hsh(vec2(row, 3.1)); float sx = q.x / L + 0.5 * mod(row, 2.0) + 0.37 * hsh(vec2(row, 7.7));
          float bx = fract(sx); vec2 id = vec2(floor(sx), row);
          float jx = min(bx, 1.0 - bx) * L, jy = min(ry, 1.0 - ry) * 0.61; float j = min(jx, jy);
          float bw = 0.045; vec2 bev = vec2(jx < bw ? (bx < 0.5 ? -1.0 : 1.0) * (1.0 - jx / bw) : 0.0, jy < bw ? (ry < 0.5 ? -1.0 : 1.0) * (1.0 - jy / bw) : 0.0);
          bev += (vec2(hsh(id + 1.7), hsh(id + 4.3)) - 0.5) * 0.12;
          float jw = 0.006 + 0.03 * vn2(q * 3.0 + id);   // uneven, eroded joints
          return vec4(smoothstep(jw, jw + 0.02, j), hsh(id), bev); }
        vec2 wW(vec3 n) { vec2 w = pow(abs(n.xz) + 1e-4, vec2(6.0)); return w / (w.x + w.y); }`)
        .replace('#include <map_fragment>', `
          vec3 fN = normalize(cross(dFdx(vWp), dFdy(vWp)));
          float steep = 1.0 - smoothstep(0.45, 0.8, min(abs(fN.y), abs(vWn.y)));
          vec3 wn = dot(vSn, vSn) > 0.25 ? normalize(vec3(vSn.x, 0.0, vSn.y) * 0.6 + vec3(fN.x, 0.0, fN.z) * 0.4) : fN;
          vec2 ww = wW(wn);
          vec2 qa = vec2(vWp.z, vWp.y), qb = vec2(vWp.x, vWp.y);   // walls facing x / facing z
          vec4 A1 = ashlar(qa), A2 = ashlar(qb);
          vec3 tint = texture2D(map, vMapUv, 4.0).rgb;
          vec3 sA = texture2D(bD, qa / 1.3 + A1.y * 3.7).rgb, sB = texture2D(bD, qb / 1.3 + A2.y * 3.7).rgb;
          float jm = A1.x * ww.x + A2.x * ww.y, idh = A1.y * ww.x + A2.y * ww.y;
          float sl = dot(sA * ww.x + sB * ww.y, vec3(0.333));
          vec3 buff = vec3(0.55, 0.44, 0.31);
          vec3 tl = vec3(dot(tint, vec3(0.333))) * vec3(1.10, 1.0, 0.82);
          float tlum = dot(tint, vec3(0.333));
          vec3 face = (0.45 + 1.1 * sl) * buff * clamp(tlum / 0.2, 0.95, 1.3) * (0.78 + 0.4 * idh);
          face *= mix(0.38, 1.0, jm);
          // weathering as on the facade: uneven colour, rain streaks, grime low down, bleached patches
          { float stk = vn2(vec2((vWp.x + vWp.z) * 3.1, vWp.y * 0.35)) * vn2(vec2((vWp.x - vWp.z) * 7.3, vWp.y * 0.8 + 3.0));
            float ptc = vn2(vec2(vWp.x + vWp.z, vWp.y) * 0.7 + 11.0), grime = smoothstep(2.6, 1.2, vWp.y);
            face *= 1.0 - 0.35 * smoothstep(0.25, 0.6, stk);
            face = mix(face, face * vec3(0.80, 0.74, 0.64), 0.5 * smoothstep(0.45, 0.8, ptc) + 0.3 * grime);
            face = mix(face, vec3(dot(face, vec3(0.4))) * vec3(1.06, 1.02, 0.94), 0.35 * smoothstep(0.6, 0.85, vn2(vec2(vWp.x + vWp.z, vWp.y) * 1.3 + 5.0))); }
          // level ground: survey colour at 0.4 m decides stone or earth; detail from the CC0 textures
          vec3 sc = texture2D(map, vMapUv, 3.0).rgb; float lum = dot(sc, vec3(0.333));
          vec2 g = vWp.xz;
          vec3 soil = texture2D(sD, g / 2.2).rgb, rock = texture2D(bD, g / 1.6).rgb;
          float sw = smoothstep(0.40, 0.55, lum + 0.08 * (dot(rock, vec3(0.333)) - 0.4));
          vec3 det = mix(soil / max(0.05, dot(texture2D(sD, g / 2.2, 8.0).rgb, vec3(0.333))), rock / max(0.05, dot(texture2D(bD, g / 1.6, 8.0).rgb, vec3(0.333))), sw);
          det = mix(vec3(1.0), mix(vec3(dot(det, vec3(0.333))), det, 0.35), 0.75);
          vec3 top = mix(vec3(lum), sc, 0.5) * vec3(1.08, 1.02, 0.90) * det;
          diffuseColor.rgb *= mix(top, face, steep);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 fN2 = normalize(cross(dFdx(vWp), dFdy(vWp))); float st = 1.0 - smoothstep(0.45, 0.8, min(abs(fN2.y), abs(vWn.y)));
            if (st > 0.01 && dot(vSnV, vSnV) > 0.25) { vec3 sv = normalize(vSnV); if (dot(sv, normal) < 0.0) sv = -sv; normal = normalize(mix(normal, sv, st * 0.85)); }
            vec3 wn2 = dot(vSn, vSn) > 0.25 ? normalize(vec3(vSn.x, 0.0, vSn.y) * 0.6 + vec3(fN2.x, 0.0, fN2.z) * 0.4) : fN2;
            vec2 w2 = wW(wn2); vec2 qa2 = vec2(vWp.z, vWp.y), qb2 = vec2(vWp.x, vWp.y);
            vec4 B1 = ashlar(qa2), B2 = ashlar(qb2);
            vec3 wnm = (texture2D(bN, qa2 / 1.3 + B1.y * 3.7).xyz * w2.x + texture2D(bN, qb2 / 1.3 + B2.y * 3.7).xyz * w2.y) * 2.0 - 1.0;
            vec2 bev = B1.zw * w2.x + B2.zw * w2.y;
            vec2 gg = vWp.xz; float lum2 = dot(texture2D(map, vMapUv, 3.0).rgb, vec3(0.333));
            vec3 gnm = mix(texture2D(sN, gg / 2.2).xyz, texture2D(bN, gg / 1.6).xyz, smoothstep(0.40, 0.55, lum2)) * 2.0 - 1.0;
            vec3 dn = mix(gnm, wnm + vec3(bev * 0.9, 0.0), st);
            normal = normalize(normal + (0.6 + 0.4 * st) * vec3(dn.x, dn.y, 0.0)); }`);
    };
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  }

  // ---------- facade (v23): modelled coursed ashlar and voussoir arches ----------
  // Blocks only where the survey holds facade stone; each block's face at the survey's median depth over it and its colour the
  // survey's median colour (assets/pe23/facade.json, research/c1/pe23/blocks.py). Six arched openings measured on the survey:
  // centres 2.36 m apart, span 1.32 m, sill 2.82 m, springing 4.06 m, crown 4.66 m; courses 0.61 m (Hill's poros blocks);
  // the exact joint places are not resolved by the survey.
  {
    const P = [], N = [], U = [], C = [], WA = []; let curW = [0, 0];
    const quad = (a, b, c, d, n, ua, ub, uc, ud, col) => {
      for (const [p, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { P.push(...p); N.push(...n); U.push(...u); C.push(...col); WA.push(...curW); }
    };
    const hs = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const warm = c => { const l = (c[0] + c[1] + c[2]) / 3, d = q => Math.pow(Math.min(1, (l + (q - l) * 0.85) * 0.97), 2.2); return [d(c[0]), d(c[1]), d(c[2] * 0.97)]; };   // survey colour, desaturated as in the photographs
    const ZB = 11.6; let J = 0.009, E = 0.03;
    // box with a chamfered front (z = zf, facing the court, -z) and a full-size body set back behind the joint
    // rubble stone: an irregular polygon (5-8 corners, cut and jittered inside its place), chamfered face, sides back to the core
    const stone = (x0, x1, y0, y1, zf, col, k) => {
      curW = [hs(k, 9.1), 1];
      const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, nC = 5 + Math.floor(hs(k, 1.1) * 4);
      const g = 0.02 + 0.03 * hs(k, 6.1), E2 = Math.min(0.06, 0.15 * Math.min(w, h));
      zf += (hs(k, 7.3) - 0.5) * 0.14; col = col.map(v => v * (0.8 + 0.25 * hs(k, 2.2)));
      const out = [], inn = [];
      for (let i = 0; i < nC; i++) {
        const t = (i + 0.5 * hs(k, i + 3.7)) / nC * Math.PI * 2;
        const c = Math.cos(t), sn = Math.sin(t), sc = 1 / Math.max(Math.abs(c) / (w / 2 - g), Math.abs(sn) / (h / 2 - g));
        const r = sc * (0.82 + 0.18 * hs(k, i + 8.3));
        out.push([cx + c * r, cy + sn * r]); inn.push([cx + c * (r - E2 * 1.4), cy + sn * (r - E2 * 1.4)]);
      }
      const s2 = 1 / 0.9, o = [hs(k, 1.3) * 3, hs(k, 2.7) * 3], uf = p => [p[0] * s2 + o[0], p[1] * s2 + o[1]];
      const ctr = [cx, cy];
      for (let i = 0; i < nC; i++) {
        const a = inn[i], b = inn[(i + 1) % nC], A2 = out[i], B2 = out[(i + 1) % nC];
        // face (fan) and chamfer
        P.push(ctr[0], ctr[1], zf, a[0], a[1], zf, b[0], b[1], zf); for (let q = 0; q < 3; q++) N.push(0, 0, -1);
        U.push(...uf(ctr), ...uf(a), ...uf(b)); for (let q = 0; q < 3; q++) { C.push(...col); WA.push(...curW); }
        const dx = B2[0] - A2[0], dy = B2[1] - A2[1], l = Math.hypot(dx, dy) || 1, n = [dy / l, -dx / l];
        quad([a[0], a[1], zf], [A2[0], A2[1], zf + E2], [B2[0], B2[1], zf + E2], [b[0], b[1], zf], [n[0] * 0.7, n[1] * 0.7, -0.7], uf(a), uf(A2), uf(B2), uf(b), col);
        quad([A2[0], A2[1], zf + E2], [A2[0], A2[1], ZB], [B2[0], B2[1], ZB], [B2[0], B2[1], zf + E2], [n[0], n[1], 0], [0, zf * s2], [0, ZB * s2], [l * s2, ZB * s2], [l * s2, zf * s2], col.map(v => v * 0.75));
      }
    };
    const box = (x0, x1, y0, y1, zf, col, k) => {
      const rub = y0 > 5.2;
      curW = [hs(k, 9.1), rub ? 1 : 0];
      E = Math.min(0.02 + 0.06 * hs(k, 5.3), 0.2 * Math.min(x1 - x0, y1 - y0)); J = 0.009;
      if (rub) {   // upper storey: rough rubble as in the photographs (sizes, faces and broken tops irregular; their exact stones not surveyed)
        J = 0.02 + 0.05 * hs(k, 6.1); E = Math.min(0.05 + 0.08 * hs(k, 6.7), 0.2 * Math.min(x1 - x0, y1 - y0));
        zf += (hs(k, 7.3) - 0.5) * 0.14; y1 -= 0.22 * hs(k, 8.9) * hs(k, 3.3);
        x0 += 0.06 * hs(k, 4.4); x1 -= 0.06 * hs(k, 5.5); col = col.map(v => v * (0.8 + 0.25 * hs(k, 2.2)));
      }
      const o = [hs(k, 1.3) * 3, hs(k, 2.7) * 3], s = 1 / (rub ? 0.9 : 1.3);
      const uf = (x, y) => [x * s + o[0], y * s + o[1]];
      const a0 = x0 + J, a1 = x1 - J, b0 = y0 + J, b1 = y1 - J;
      const dk = col.map(v => v * 0.55);
      // front face inset by the chamfer
      quad([a0 + E, b0 + E, zf], [a1 - E, b0 + E, zf], [a1 - E, b1 - E, zf], [a0 + E, b1 - E, zf], [0, 0, -1],
        uf(a0 + E, b0 + E), uf(a1 - E, b0 + E), uf(a1 - E, b1 - E), uf(a0 + E, b1 - E), col);
      const zc = zf + E, r = 0.7071;
      quad([a0, b0, zc], [a1, b0, zc], [a1 - E, b0 + E, zf], [a0 + E, b0 + E, zf], [0, -r, -r], uf(a0, b0 - E), uf(a1, b0 - E), uf(a1 - E, b0), uf(a0 + E, b0), col);
      quad([a0 + E, b1 - E, zf], [a1 - E, b1 - E, zf], [a1, b1, zc], [a0, b1, zc], [0, r, -r], uf(a0 + E, b1), uf(a1 - E, b1), uf(a1, b1 + E), uf(a0, b1 + E), col);
      quad([a0, b1, zc], [a0, b0, zc], [a0 + E, b0 + E, zf], [a0 + E, b1 - E, zf], [-r, 0, -r], uf(a0 - E, b1), uf(a0 - E, b0), uf(a0, b0), uf(a0, b1), col);
      quad([a1 - E, b1 - E, zf], [a1 - E, b0 + E, zf], [a1, b0, zc], [a1, b1, zc], [r, 0, -r], uf(a1, b1), uf(a1, b0), uf(a1 + E, b0), uf(a1 + E, b1), col);
      // sides of the cap (to the joint depth)
      const zj = zf + 0.07;
      quad([a0, b0, zc], [a0, b1, zc], [a0, b1, zj], [a0, b0, zj], [-1, 0, 0], [zc * s, b0 * s], [zc * s, b1 * s], [zj * s, b1 * s], [zj * s, b0 * s], col);
      quad([a1, b1, zc], [a1, b0, zc], [a1, b0, zj], [a1, b1, zj], [1, 0, 0], [zc * s, b1 * s], [zc * s, b0 * s], [zj * s, b0 * s], [zj * s, b1 * s], col);
      quad([a1, b1, zc], [a0, b1, zc], [a0, b1, zj], [a1, b1, zj], [0, 1, 0], [a1 * s, zc * s], [a0 * s, zc * s], [a0 * s, zj * s], [a1 * s, zj * s], col);
      quad([a0, b0, zc], [a1, b0, zc], [a1, b0, zj], [a0, b0, zj], [0, -1, 0], [a0 * s, zc * s], [a1 * s, zc * s], [a1 * s, zj * s], [a0 * s, zj * s], col);
      // body behind the joint: full size, its exposed faces darker (in the joint and on broken tops and ends)
      quad([x0, y0, zj], [x1, y0, zj], [x1, y1, zj], [x0, y1, zj], [0, 0, -1], uf(x0, y0), uf(x1, y0), uf(x1, y1), uf(x0, y1), dk);
      quad([x1, y1, zj], [x0, y1, zj], [x0, y1, ZB], [x1, y1, ZB], [0, 1, 0], [x1 * s + o[0], zj * s], [x0 * s + o[0], zj * s], [x0 * s + o[0], ZB * s], [x1 * s + o[0], ZB * s], col);
      quad([x0, y0, zj], [x0, y1, zj], [x0, y1, ZB], [x0, y0, ZB], [-1, 0, 0], [zj * s, y0 * s + o[1]], [zj * s, y1 * s + o[1]], [ZB * s, y1 * s + o[1]], [ZB * s, y0 * s + o[1]], col);
      quad([x1, y1, zj], [x1, y0, zj], [x1, y0, ZB], [x1, y1, ZB], [1, 0, 0], [zj * s, y1 * s + o[1]], [zj * s, y0 * s + o[1]], [ZB * s, y0 * s + o[1]], [ZB * s, y1 * s + o[1]], col);
      quad([x0, y0, zj], [x1, y0, zj], [x1, y0, ZB], [x0, y0, ZB], [0, -1, 0], [x0 * s, zj * s], [x1 * s, zj * s], [x1 * s, ZB * s], [x0 * s, ZB * s], col);
    };
    const HC = { x: -4.0, chord: 0.68, proj: 0.17, y0: 2.4, y1: 5.0, face: 10.18 };
    // upper-storey survey fragments hanging free in the sky (no stone under them and none beside them in their course) are not drawn
    const kept = FJ.blocks.filter(b => b[2] < 5.2 || FJ.blocks.some(c => c !== b && ((Math.abs(c[3] - b[2]) < 0.05 && Math.min(c[1], b[1]) - Math.max(c[0], b[0]) > 0.15) ||
      (Math.abs(c[2] - b[2]) < 0.05 && (Math.abs(c[1] - b[0]) < 0.15 || Math.abs(c[0] - b[1]) < 0.15)) || (Math.abs(c[2] - b[3]) < 0.05 && Math.min(c[1], b[1]) - Math.max(c[0], b[0]) > 0.15))));
    kept.forEach((b, k) => { let zf = b[4];
      if (b[1] > HC.x - 0.6 && b[0] < HC.x + 0.6 && b[3] > HC.y0 && b[2] < HC.y1) zf = HC.face;
      const col = warm([b[5], b[6], b[7]]);
      if (b[2] <= 5.2) { box(b[0], b[1], b[2], b[3], zf, col, k); return; }
      // upper storey: true rubble - each surveyed block's place filled with irregular stones of mixed size (1-2 rows,
      // 1-3 stones per row, 0.25-0.9 m); the stones themselves are not surveyed
      const rows = hs(k, 0.7) < 0.55 ? 2 : 1; let yy = b[2];
      for (let r = 0; r < rows; r++) {
        const yh = r === rows - 1 ? b[3] : b[2] + (b[3] - b[2]) * (0.35 + 0.3 * hs(k, r + 1.9));
        let xx = b[0]; let n = 0;
        while (xx < b[1] - 0.05) {
          const w = Math.min(b[1] - xx, 0.25 + 0.65 * hs(k * 7 + r, n + 0.3)); const x2 = (b[1] - xx - w < 0.2) ? b[1] : xx + w;
          stone(xx, x2, yy, yh, zf, col, k * 31 + r * 7 + n + 1000); xx = x2; n++;
        }
        yy = yh;
      } });
    // backing behind the upper storey: the gaps between the rubble stones show dark mortar and stone, not sky
    curW = [0.5, 1];
    kept.forEach(b => { if (b[2] < 5.2) return; const x0 = b[0] - 0.12, x1 = b[1] + 0.12, y0 = b[2] - 0.12, y1 = b[3] + 0.02, zb = ZB - 0.02, bc = [0.07, 0.06, 0.05];
      quad([x0, y0, zb], [x1, y0, zb], [x1, y1, zb], [x0, y1, zb], [0, 0, -1], [0, 0], [1, 0], [1, 1], [0, 1], bc); });
    curW = [0.5, 0];
    // voussoir arches: nine voussoirs with radial joints on the measured intrados, extrados 0.5 m out
    const A = FJ.arch, NV = 9;
    FJ.vous.forEach(([ac, zf, frac, r, g, b], ai) => {
      const col = warm([r, g, b]), dk = col.map(v => v * 0.55), s = 1 / 1.3;
      const pt = (t, out) => { const hx = A.hs + (out ? A.vd : 0), hy = A.cr - A.spr + (out ? A.vd : 0); return [ac + hx * Math.cos(t), A.spr + hy * Math.sin(t)]; };
      for (let v = 0; v < NV; v++) {
        const g0 = 0.006, t0 = Math.PI * (1 - v / NV) - g0, t1 = Math.PI * (1 - (v + 1) / NV) + g0;
        const i0 = pt(t0, 0), i1 = pt(t1, 0), e0 = pt(t0, 1), e1 = pt(t1, 1), z0 = zf - 0.01, zj = z0 + 0.07;
        const ci = [(i0[0] + i1[0] + e0[0] + e1[0]) / 4, (i0[1] + i1[1] + e0[1] + e1[1]) / 4];
        const sh = (p, f) => [p[0] + (ci[0] - p[0]) * f, p[1] + (ci[1] - p[1]) * f];
        const k = 0.07, I0 = sh(i0, k), I1 = sh(i1, k), E0 = sh(e0, k), E1 = sh(e1, k);
        const o = [hs(ai, v) * 3, hs(v, ai) * 3], uf = p => [p[0] * s + o[0], p[1] * s + o[1]];
        quad([I0[0], I0[1], z0], [I1[0], I1[1], z0], [E1[0], E1[1], z0], [E0[0], E0[1], z0], [0, 0, -1], uf(I0), uf(I1), uf(E1), uf(E0), col);
        const ring = [[i0, i1, I0, I1], [i1, e1, I1, E1], [e1, e0, E1, E0], [e0, i0, E0, I0]];
        for (const [p, q, P2, Q2] of ring) {
          const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, n = [dy / l, -dx / l, 0];
          quad([P2[0], P2[1], z0], [p[0], p[1], z0 + 0.03], [q[0], q[1], z0 + 0.03], [Q2[0], Q2[1], z0], [n[0] * 0.7, n[1] * 0.7, -0.7], uf(P2), uf(p), uf(q), uf(Q2), col);
          quad([p[0], p[1], z0 + 0.03], [p[0], p[1], ZB], [q[0], q[1], ZB], [q[0], q[1], z0 + 0.03], n, [0, z0 * s], [0, ZB * s], [l * s, ZB * s], [l * s, z0 * s], dk.map((c, ii) => ii < 3 ? (col[ii] * 0.8) : c));
        }
      }
      // rubble core behind the voussoirs and spandrels, set back (seen only in the joints and the gap over the crown)
      const zc = zf + 0.12, ri = A.cr - A.spr;
      for (let v = 0; v < 24; v++) {
        const t0 = Math.PI * (1 - v / 24), t1 = Math.PI * (1 - (v + 1) / 24);
        const io = (t, o) => [ac + (A.hs + o) * Math.cos(t), A.spr + (ri + o * 1.1) * Math.sin(t)];
        const p0 = io(t0, 0.01), p1 = io(t1, 0.01), q1 = io(t1, A.vd + 0.12), q0 = io(t0, A.vd + 0.12);
        quad([p0[0], p0[1], zc], [p1[0], p1[1], zc], [q1[0], q1[1], zc], [q0[0], q0[1], zc], [0, 0, -1], [p0[0] * s, p0[1] * s], [p1[0] * s, p1[1] * s], [q1[0] * s, q1[1] * s], [q0[0] * s, q0[1] * s], dk);
      }
      { const xa = ac - 1.18, xb = ac + 1.18, ya = A.cr + 0.05, yb = A.cr + A.vd + 0.2, z3 = zf + 0.3;
        quad([xa, ya, z3], [xb, ya, z3], [xb, yb, z3], [xa, yb, z3], [0, 0, -1], [xa * s, ya * s], [xb * s, ya * s], [xb * s, yb * s], [xa * s, yb * s], dk); }
      // the dark chamber behind each opening, 1.94 m wide (Hill: chambers 1.91-1.965 m, walls 0.445 m); the survey does not reach inside
      { const tl = ac - A.hs, tr = ac + A.hs, c2 = [0.012, 0.011, 0.01];
        quad([tl, A.sill, zf + 0.04], [tl, A.sill, ZB], [tl, A.spr, ZB], [tl, A.spr, zf + 0.04], [1, 0, 0], [0, 0], [1, 0], [1, 1], [0, 1], c2);
        quad([tr, A.sill, ZB], [tr, A.sill, zf + 0.04], [tr, A.spr, zf + 0.04], [tr, A.spr, ZB], [-1, 0, 0], [0, 0], [1, 0], [1, 1], [0, 1], c2);
        quad([tl - 0.01, A.sill + 0.006, ZB], [tl - 0.01, A.sill + 0.006, zf + 0.04], [tr + 0.01, A.sill + 0.006, zf + 0.04], [tr + 0.01, A.sill + 0.006, ZB], [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1], c2);
        quad([ac - 0.97, A.sill, ZB], [tl, A.sill, ZB], [tl, A.cr + 0.05, ZB], [ac - 0.97, A.cr + 0.05, ZB], [0, 0, 1], [0, 0], [1, 0], [1, 1], [0, 1], c2);
        quad([tr, A.sill, ZB], [ac + 0.97, A.sill, ZB], [ac + 0.97, A.cr + 0.05, ZB], [tr, A.cr + 0.05, ZB], [0, 0, 1], [0, 0], [1, 0], [1, 1], [0, 1], c2); }
      const d0 = ZB, d1 = ZB + 0.9, xl = ac - 0.97, xr = ac + 0.97, yl = A.sill, yh = A.cr + 0.05, ch = [0.012, 0.011, 0.01];
      quad([xl, yl, d1], [xr, yl, d1], [xr, yh, d1], [xl, yh, d1], [0, 0, -1], [0, 0], [1, 0], [1, 1], [0, 1], ch);
      quad([xl, yl, d0], [xl, yl, d1], [xl, yh, d1], [xl, yh, d0], [1, 0, 0], [0, 0], [1, 0], [1, 1], [0, 1], ch.map(v => v * 1.6));
      quad([xr, yl, d1], [xr, yl, d0], [xr, yh, d0], [xr, yh, d1], [-1, 0, 0], [0, 0], [1, 0], [1, 1], [0, 1], ch.map(v => v * 1.6));
      quad([xl, yh, d0], [xl, yh, d1], [xr, yh, d1], [xr, yh, d0], [0, -1, 0], [0, 0], [1, 0], [1, 1], [0, 1], ch);
      quad([xl, yl, d1], [xl, yl, d0], [xr, yl, d0], [xr, yl, d1], [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1], ch.map(v => v * 2));
      // soffit of the opening through the wall thickness (intrados extruded)
      for (let v = 0; v < 16; v++) {
        const t0 = Math.PI * (1 - v / 16), t1 = Math.PI * (1 - (v + 1) / 16), p = pt(t0, 0), q = pt(t1, 0);
        quad([p[0], p[1], zf + 0.02], [p[0], p[1], d0], [q[0], q[1], d0], [q[0], q[1], zf + 0.02], [-(Math.cos(t0)), -(Math.sin(t0)), 0],
          [v * 0.1, zf * s], [v * 0.1, d0 * s], [(v + 1) * 0.1, d0 * s], [(v + 1) * 0.1, zf * s], col.map(c => c * 0.45));
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('wa', new THREE.Float32BufferAttribute(WA, 2));
    const mat = new THREE.MeshStandardMaterial({ map: lD, normalMap: lN, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
    // weathering (by eye from research/c1/ref/peirene): CC0 worn rock grain over the limestone, uneven colour per block,
    // rain streaks running down from the courses, darker grime low down and in the rubble, pale bleached patches
    mat.onBeforeCompile = sh => {
      sh.uniforms.wD = { value: bD }; sh.uniforms.wN = { value: bN };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 wa; varying vec2 vWa; varying vec3 vFp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWa = wa; vFp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D wD; uniform sampler2D wN; varying vec2 vWa; varying vec3 vFp;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb = diffuseColor.rgb / max(0.001, dot(texture2D(map, vMapUv, 6.0).rgb, vec3(0.333)));
        { vec3 w = texture2D(wD, vMapUv * 0.8 + vWa.x * 5.0).rgb; float wl = dot(w, vec3(0.333));
          diffuseColor.rgb *= mix(1.0, wl / 0.42, 0.55);
          diffuseColor.rgb *= 0.78 + 0.44 * vWa.x;
          float streak = vn(vec2(vFp.x * 3.1, vFp.y * 0.35)) * vn(vec2(vFp.x * 7.3, vFp.y * 0.8 + 3.0));
          float ptc = vn(vFp.xy * 0.7 + 11.0), grime = smoothstep(3.6, 2.4, vFp.y);
          diffuseColor.rgb *= 1.0 - 0.38 * smoothstep(0.25, 0.6, streak);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.78, 0.72, 0.62), 0.5 * smoothstep(0.45, 0.8, ptc) + 0.35 * grime + 0.3 * vWa.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.4))) * vec3(1.05, 1.02, 0.95), 0.4 * smoothstep(0.6, 0.85, vn(vFp.xy * 1.3 + 5.0))); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dn = texture2D(wN, vMapUv * 0.8 + vWa.x * 5.0).xyz * 2.0 - 1.0; normal = normalize(normal + (0.5 + 0.6 * vWa.y) * vec3(dn.xy, 0.0)); }`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        if (vColor.r < 0.03) gl_FragColor.rgb = vColor.rgb * 1.5;`);
    };
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  }

  // ---------- the surviving Doric half-column on the pier at x -4.0 m (Hill: effaced Doric half-columns on the Roman piers).
  // Size from the survey: chord 0.68 m, surviving projection 0.17 m, from 2.4 m to 5.0 m; worn back, so no flutes or capital survive.
  {
    const ch = 0.68, pr = 0.17, R = (ch * ch / 4 + pr * pr) / (2 * pr), al = Math.asin(ch / 2 / R), y0 = 2.4, y1 = 5.0;
    const sh = new THREE.Shape(); sh.moveTo(-ch / 2, 0);
    for (let i = 0; i <= 24; i++) { const t = -al + 2 * al * i / 24; sh.lineTo(R * Math.sin(t), R * Math.cos(t) - (R - pr)); }
    sh.lineTo(ch / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 24 });
    g.rotateX(-Math.PI / 2);   // extrude upward; the shape's +y (the bulge) now faces -z, the court
    g.computeVertexNormals();
    const pp = g.attributes.position, cc = new Float32Array(pp.count * 3);
    for (let k = 0; k < pp.count; k++) { const t = Math.min(1, Math.abs(pp.getX(k)) / (ch / 2)), f = 0.45 + 0.55 * Math.sqrt(1 - t * t); cc[k * 3] = f; cc[k * 3 + 1] = f; cc[k * 3 + 2] = f; }
    g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: lD, normalMap: lN, normalScale: new THREE.Vector2(1.3, 1.3), color: new THREE.Color(1.0, 0.82, 0.60), vertexColors: true, roughness: 0.95, metalness: 0 }));
    m.position.set(-4.0, y0, 10.18 + 0.005); m.castShadow = m.receiveShadow = true; grp.add(m);
  }

  // ---------- the two free-standing column shafts in front of the central chambers, measured from the survey
  // (centre, radius 0.29 m, from the parapet to the surveyed top); their survey surface was too rough to keep
  {
    const cm = new THREE.MeshStandardMaterial({ map: lD, normalMap: lN, normalScale: new THREE.Vector2(1.2, 1.2), color: new THREE.Color(1.0, 0.84, 0.64), roughness: 0.95, metalness: 0 });
    // the same weathering as the facade: uneven pale/dark patches, rain streaks down the shaft, grime low down
    cm.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vCp;
        float c21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float cvn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(c21(i), c21(i + vec2(1, 0)), f.x), mix(c21(i + vec2(0, 1)), c21(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { float an = atan(vCp.z, vCp.x); float stk = cvn(vec2(an * 5.0, vCp.y * 0.3)) * cvn(vec2(an * 11.0, vCp.y * 0.7 + 4.0));
          float ptc = cvn(vec2(an * 2.0, vCp.y * 0.9) + 7.0), gr = smoothstep(0.4, -1.4, vCp.y);
          diffuseColor.rgb *= (0.8 + 0.4 * ptc) * (1.0 - 0.3 * smoothstep(0.25, 0.6, stk));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.80, 0.74, 0.64), 0.5 * gr + 0.3 * smoothstep(0.5, 0.85, cvn(vec2(an * 3.0, vCp.y * 1.4) + 2.0))); }`);
    };
    for (const [cx, cz, r, y0, y1] of [[-1.83, 8.71, 0.29, 2.3, 5.9], [0.60, 8.66, 0.29, 2.3, 6.15]]) {
      const g = new THREE.CylinderGeometry(r * 0.93, r, y1 - y0, 40, 1, false);
      const u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 2 * Math.PI * r / 1.3, u.getY(k) * (y1 - y0) / 1.3);
      const m = new THREE.Mesh(g, cm); m.position.set(cx, (y0 + y1) / 2, cz); m.castShadow = m.receiveShadow = true; grp.add(m);
    }
    // a round stone lying in the court north of the basin stair: real (seen in the survey's colour and in site photographs),
    // 0.62 m across and 0.17 m above the floor; set into the floor so it does not float, edge worn
    const dg = new THREE.CylinderGeometry(0.30, 0.31, 0.22, 36, 1);
    { const u = dg.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 2 * Math.PI * 0.31 / 1.3, u.getY(k) * 0.22 / 1.3); }
    const dmat = new THREE.MeshStandardMaterial({ map: lD, normalMap: lN, color: new THREE.Color(1.0, 0.86, 0.66), roughness: 1.0, metalness: 0 });
    const dm = new THREE.Mesh(dg, dmat); dm.position.set(-1.28, 2.43, -3.3); dm.castShadow = dm.receiveShadow = true; grp.add(dm);
  }

  // ---------- walking surface and surrounding ground level ----------
  const walkH = new Float32Array(T.w * T.h);
  for (let k = 0; k < T.w * T.h; k++) walkH[k] = tm[k * 4] > 127 ? TH[k] / 100 : NaN;
  const E = M.ext, EF = new Float32Array(extB);
  return { plants: new Float32Array(plB), group: grp, walk: { ...T, H: walkH }, ext: { ...E, H: EF.subarray(0, E.w * E.h), D: EF.subarray(E.w * E.h) } };
}
