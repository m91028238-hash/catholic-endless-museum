// Temple of Apollo, Ancient Corinth: modelled at real size, in place on Temple Hill.
// Every position and level below was measured from the jamesherbst photogrammetry survey of the temple (CC BY 4.0):
// the seven standing columns (axes fitted to the scanned shafts), the stylobate and the steps of the west front,
// the stylobate band of the south flank, the architrave over five columns, and the ground of the temple platform.
// Profiles follow the published measurements (Dinsmoor; Pfaff 2003; Andrikou 2019): monolithic Doric shafts with
// 20 flutes, lower diameter 1.75 m (front) / 1.64 m (flank), upper 1.30 m, column 7.21-7.26 m, architrave 1.44 m.
// The survey's own colour is kept on the columns (weathered limestone with remains of stucco) and on the ground.
export async function addApollo(THREE, scene, env) {
  const { V, maxAniso, limeDiff, limeNor, detail, groundNor } = env;
  const base = new URL('../../assets/ap20/', import.meta.url).href;
  const loader = new THREE.TextureLoader();
  const tex = (f, srgb) => new Promise((res, rej) => loader.load(base + f + V, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; res(t);
  }, undefined, rej));
  const base21 = new URL('../../assets/ap21/', import.meta.url).href;
  const tex21 = (f, srgb) => new Promise((res, rej) => loader.load(base21 + f + V, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = maxAniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; res(t);
  }, undefined, rej));
  const [M, gBuf, alb, atlas, mask, plantsBuf, gW, bedD, bedN, soilD, soilN, LU] = await Promise.all([
    fetch(base + 'model.json' + V).then(r => r.json()), fetch(base21 + 'ground.bin' + V).then(r => r.arrayBuffer()),
    tex('ground_alb.jpg', true), tex21('col_atlas.jpg', true), tex('ground_mask.png', false),
    fetch(base + 'plants.bin' + V).then(r => r.arrayBuffer()),
    tex21('ground_w.png', false), tex21('bed_diff.jpg', true), tex21('bed_nor.jpg', false), tex21('soil_diff.jpg', true), tex21('soil_nor.jpg', false),
    fetch(base21 + 'lumps.json' + V).then(r => r.json())
  ]);
  for (const t of [atlas, gW]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; }
  gW.wrapS = gW.wrapT = THREE.ClampToEdgeWrapping;
  const grp = new THREE.Group();
  const g = M.grid, GH = new Int16Array(gBuf);
  const df = M.df, dl = M.dl, cor = M.corner;
  const loc = (x, z) => { const px = x - cor[0], pz = z - cor[1]; return { af: -(px * df[0] + pz * df[1]), of: -(px * dl[0] + pz * dl[1]), al: px * dl[0] + pz * dl[1], ol: px * df[0] + pz * df[1] }; };
  const at = (a, o, frontLine) => frontLine
    ? [cor[0] - df[0] * a - dl[0] * o, cor[1] - df[1] * a - dl[1] * o]
    : [cor[0] + dl[0] * a + df[0] * o, cor[1] + dl[1] * a + df[1] * o];
  const angFront = Math.atan2(-dl[1], dl[0]);   // rotation.y that turns local +x onto the flank direction

  // ---------- material: limestone with the survey colour ----------
  const lNor = limeNor.clone(); lNor.needsUpdate = true; lNor.wrapS = lNor.wrapT = THREE.RepeatWrapping; lNor.channel = 1;
  const lDif = limeDiff.clone(); lDif.needsUpdate = true; lDif.wrapS = lDif.wrapT = THREE.RepeatWrapping;
  const stoneMat = (map, tint, gk = 0.65, ns = 1.3) => {
    const m = new THREE.MeshStandardMaterial({ map, color: tint || 0xffffff, normalMap: lNor, normalScale: new THREE.Vector2(ns, ns), roughness: 0.92, metalness: 0 });
    m.onBeforeCompile = s => {
      s.uniforms.grain = { value: lDif };
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec3 gr = texture2D(grain, vNormalMapUv).rgb; diffuseColor.rgb *= ${(1 - gk).toFixed(3)} + ${gk.toFixed(3)} * dot(gr, vec3(0.333)) / 0.72;`);
    };
    return m;
  };
  const bedN1 = bedN.clone(); bedN1.needsUpdate = true; bedN1.channel = 1;
  const colMat = new THREE.MeshStandardMaterial({ map: atlas, normalMap: bedN1, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.94, metalness: 0 });
  colMat.onBeforeCompile = s => {
    s.uniforms.pore = { value: bedD }; s.uniforms.band = { value: lDif };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pore; uniform sampler2D band;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 po = texture2D(pore, vNormalMapUv).rgb; float pl = dot(po, vec3(0.333));
        float bd = dot(texture2D(band, vec2(vNormalMapUv.x * 0.15, vNormalMapUv.y * 1.3)).rgb, vec3(0.333));   // soft horizontal weathering bands
        diffuseColor.rgb *= 1.12 * (0.45 + 1.1 * pl / 0.62) * (0.88 + 0.24 * bd / 0.72);
        { float cl = dot(diffuseColor.rgb, vec3(0.333)); diffuseColor.rgb = mix(vec3(cl), diffuseColor.rgb, 0.7) * vec3(1.26, 1.0, 0.70); }   // warm buff-ochre poros with grey stucco/lichen patches, as in photos of the columns`);
  };
  const sc = M.styl_col, ac = M.arch_col;
  const toLin = c => Math.pow(c / 255, 2.2);
  // krepis: the survey's own top-down colour of the steps and stylobate (sharp on the treads, its average on the risers)
  const bedD1 = bedD.clone(); bedD1.needsUpdate = true; bedD1.channel = 1;
  const stylMat = new THREE.MeshStandardMaterial({ map: bedD1, normalMap: bedN1, normalScale: new THREE.Vector2(1.4, 1.4), color: new THREE.Color(0.80, 0.78, 0.72), vertexColors: true, roughness: 0.93, metalness: 0 });
  stylMat.onBeforeCompile = s => {
    s.uniforms.wx = { value: lDif }; s.uniforms.wn = { value: lNor };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = 1.0 - smoothstep(0.5, 0.8, abs(normal.y));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D wx; uniform sampler2D wn; varying float vSide;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 rn = texture2D(wn, vMapUv * 0.55).xyz * 2.0 - 1.0; normal = normalize(normal + vSide * 0.9 * vec3(rn.x, rn.y, 0.0)); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.333))), diffuseColor.rgb, 0.35) * 1.12;
        float wv = dot(texture2D(wx, vMapUv * 0.37).rgb, vec3(0.333)); diffuseColor.rgb *= 0.74 + 0.4 * wv / 0.72;
        // faces: weathered poros - Rock019 bedding and pitting, darker grey-buff weathering crust, as on the real steps
        vec3 rk = texture2D(wx, vMapUv * 0.55).rgb; float rl = dot(rk, vec3(0.333)) / 0.72;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (0.55 + 0.6 * rl) * vec3(1.04, 0.98, 0.88), vSide);`);
  };
  const archMat = stoneMat(bedD1, new THREE.Color(1.10, 1.0, 0.92), 0.5, 1.5);   // warm buff poros, as in photos of the architrave

  // ---------- boxes (krepis, stylobate, architrave) with world-metre detail uvs ----------
  const block = (a0, a1, o0, o1, y0, y1, frontLine, mat, chip) => {
    const L = a1 - a0, D = o1 - o0, Hh = y1 - y0;
    const geo = new THREE.BoxGeometry(L, Hh, D, Math.max(1, Math.round(L / 0.5)), 2, Math.max(1, Math.round(D / 0.5)));
    const p = geo.attributes.position, nrm = geo.attributes.normal, uv1 = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), nx = Math.abs(nrm.getX(k)), ny = Math.abs(nrm.getY(k));
      uv1[k * 2] = (nx > 0.5 ? z : x) / 1.6 + a0 * 0.37; uv1[k * 2 + 1] = (ny > 0.5 ? z : y) / 1.6 + o0 * 0.53;
      if (chip && y > Hh / 2 - 0.01 && (Math.abs(z) > D / 2 - 0.01)) { const h = Math.sin(x * 12.9 + a0 * 7.1) * 0.5 + 0.5; p.setY(k, y - h * chip); }
    }
    geo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); geo.computeVertexNormals();
    { const r = Math.abs(Math.sin(a0 * 12.9898 + o0 * 78.233 + y1 * 3.7) * 43758.5453) % 1, b = 0.86 + 0.22 * r, w = 0.98 + 0.05 * ((r * 7.3) % 1);
      const col = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) { col[k * 3] = b * w; col[k * 3 + 1] = b; col[k * 3 + 2] = b / w; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    const mesh = new THREE.Mesh(geo, mat);
    const [cx, cz] = at((a0 + a1) / 2, (o0 + o1) / 2, frontLine);
    mesh.position.set(cx, (y0 + y1) / 2, cz);
    mesh.rotation.y = frontLine ? angFront + Math.PI / 2 : angFront;
    mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  };
  // west front: stylobate and its steps as surveyed (worn stylobate surface at 1.86 m; risers about 0.36 m)
  const FR = M.front, FL = M.flank;
  const fx0 = FR.a0, fx1 = FR.a1;
  // the front blocks are laid along the front line; 'o' runs outward (west)
  // Block joints. The survey does not resolve them and no published block lengths were found, so the usual Doric
  // arrangement is used: two stylobate blocks to each interaxial (about 2.0 m), one centred under each column, and the
  // step blocks breaking joint with them (joints under the column axes and midway between). See RESEARCH.md.
  const GAP = 0.014;
  const laid = (a0, a1, cuts, o0, o1, y0, top, frontLine) => {
    const cs = [a0, ...cuts.filter(c => c > a0 + 0.3 && c < a1 - 0.3).sort((p, q) => p - q), a1];
    for (let k = 0; k < cs.length - 1; k++) block(cs[k] + (k ? GAP / 2 : 0), cs[k + 1] - (k < cs.length - 2 ? GAP / 2 : 0), o0, o1, y0, top, frontLine, stylMat, 0.035);
  };
  const axF = M.cols.slice(0, 5).map(c => loc(c.x, c.z).af), axL = [0, ...M.cols.slice(5).map(c => loc(c.x, c.z).al)];
  const run = (axes, lo, hi, off) => { const out = []; const ia = 4.0;
    const all = [...axes]; let a = Math.max(...axes); while (a < hi) { a += ia; all.push(a); } a = Math.min(...axes); while (a > lo) { a -= ia; all.push(a); }
    for (const x of all) for (const o of off) out.push(x + o); return out; };
  const styCutsF = run(axF, fx0, fx1, [-1.0, 1.0]), stepCutsF = run(axF, fx0, fx1, [0, 2.0]);
  laid(fx0, fx1, styCutsF, -0.8, 0.95, 0.3, 1.86, true);
  laid(fx0, fx1, stepCutsF, 0.95, 1.30, 0.3, 1.50, true);
  laid(fx0, fx1, styCutsF.map(c => c + 0.5), 1.30, 1.65, 0.3, 1.14, true);
  laid(fx0, fx1, stepCutsF.map(c => c + 0.5), 1.65, 2.75, 0.3, 0.78, true);
  // south flank: the stylobate band survives (top 2.20 m); its steps are gone, the foundation below is left as surveyed
  laid(FL.a0, FL.a1, run(axL, FL.a0, FL.a1, [-1.0, 1.0]), FL.inner, FL.face, 0.3, FL.top, false);
  // further along the flank three stylobate blocks survive in place (survey: tops 2.20-2.30 m)
  for (const [a0, a1, t] of M.flank_blocks) block(a0, a1, FL.inner, FL.face, 0.3, t, false, stylMat, 0.04);

  // ---------- squared blocks lying loose on the platform: each from its surveyed footprint and height ----------
  for (const [bx, bz, bw, bh, ba, b0, b1] of LU.blocks) {
    const geo = new THREE.BoxGeometry(bw, b1 - b0, bh, Math.max(1, Math.round(bw / 0.4)), 1, Math.max(1, Math.round(bh / 0.4)));
    const pp = geo.attributes.position, uvb = new Float32Array(pp.count * 2), nn = geo.attributes.normal;
    for (let k = 0; k < pp.count; k++) { const ax = Math.abs(nn.getX(k)), ay = Math.abs(nn.getY(k));
      uvb[k * 2] = ((ax > 0.5 ? pp.getZ(k) : pp.getX(k)) + bx) / 1.6; uvb[k * 2 + 1] = ((ay > 0.5 ? pp.getZ(k) : pp.getY(k)) + bz) / 1.6;
      if (pp.getY(k) > 0) pp.setY(k, pp.getY(k) - 0.03 * (Math.sin(pp.getX(k) * 9.1 + bx) * 0.5 + 0.5)); }
    geo.setAttribute('uv1', new THREE.BufferAttribute(uvb, 2)); geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pp.count * 3).fill(0.95), 3));
    const mb = new THREE.Mesh(geo, stylMat); mb.position.set(bx, (b0 + b1) / 2, bz); mb.rotation.y = -ba;
    mb.castShadow = true; mb.receiveShadow = true; grp.add(mb);
  }
  // ---------- columns ----------
  const NFL = 20, PER = 8, NSEG = NFL * PER;
  const shaftGeo = (yb, yt, rb, rt, n) => {
    const HS = 28, pos = [], uv = [], uv1 = [], idx = [];
    for (let h = 0; h <= HS; h++) {
      const t = h / HS, y = yb + (yt - yb) * t;
      const ent = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.012;              // slight entasis
      const R = rb + (rt - rb) * t + ent;
      for (let s = 0; s <= NSEG; s++) {
        const ph = s / NSEG, ang = ph * Math.PI * 2, u = (s % PER) / PER;
        const depth = R * 0.045 * Math.sin(Math.PI * u);                        // shallow Doric flutes meeting in sharp arrises
        const r = R - depth;
        pos.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
        const th = ((Math.atan2(Math.sin(ang), Math.cos(ang)) + Math.PI) / (2 * Math.PI));
        uv.push((n + th) / 7, Math.min(1, Math.max(0, (y - 1.6) / 8.0)));
        uv1.push(ph * 2 * Math.PI * R / 1.4, y / 1.4);
      }
    }
    for (let h = 0; h < HS; h++) for (let s = 0; s < NSEG; s++) {
      const a = h * (NSEG + 1) + s, b = a + 1, c = a + NSEG + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2));
    geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  };
  const lathe = (prof, n) => {   // prof: [r, y] pairs
    const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48);
    const p = geo.attributes.position, uv = new Float32Array(p.count * 2), uv1 = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), th = (Math.atan2(z, x) + Math.PI) / (2 * Math.PI);
      uv[k * 2] = (n + th) / 7; uv[k * 2 + 1] = Math.min(1, Math.max(0, (y - 1.6) / 8.0));
      uv1[k * 2] = th * 6.0; uv1[k * 2 + 1] = y / 1.6;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
    return geo;
  };
  const ABT = 9.50;   // top of the abaci = underside of the surviving architrave (survey)
  M.cols.forEach((c, n) => {
    const front = n <= 4, yb = front ? 1.86 : FL.top;
    const rb = front ? 0.875 : 0.82, rt = 0.65;
    const neck = ABT - 0.66, hasCap = c.top > 9.2;
    const yt = hasCap ? neck : Math.min(c.top, neck);
    const cg = new THREE.Group(); cg.position.set(c.x, 0, c.z);
    const sh = new THREE.Mesh(shaftGeo(yb, yt, rb, rt, n), colMat); sh.castShadow = true; sh.receiveShadow = true; cg.add(sh);
    if (hasCap) {
      // archaic echinus: wide, strongly curved, with three annulets at its foot; square abacus 0.26 m
      const e = lathe([[0.0, neck - 0.001], [0.655, neck], [0.67, neck + 0.04], [0.66, neck + 0.06], [0.69, neck + 0.09], [0.68, neck + 0.11], [0.71, neck + 0.14],
        [0.80, neck + 0.20], [0.90, neck + 0.27], [0.93, neck + 0.33], [0.955, neck + 0.38], [0.90, neck + 0.40], [0.0, neck + 0.40]], n);
      e.computeVertexNormals();
      const em = new THREE.Mesh(e, colMat); em.castShadow = true; cg.add(em);
      const abG = new THREE.BoxGeometry(1.94, 0.26, 1.94);
      const ap = abG.attributes.position, auv = new Float32Array(ap.count * 2), auv1 = new Float32Array(ap.count * 2);
      for (let k = 0; k < ap.count; k++) { const th = (Math.atan2(ap.getZ(k), ap.getX(k)) + Math.PI) / (2 * Math.PI); auv[k * 2] = (n + th) / 7; auv[k * 2 + 1] = (ABT - 0.13 + ap.getY(k) - 1.6) / 8; auv1[k * 2] = (ap.getX(k) + ap.getZ(k)) / 1.6; auv1[k * 2 + 1] = ap.getY(k) / 1.6; }
      abG.setAttribute('uv', new THREE.BufferAttribute(auv, 2)); abG.setAttribute('uv1', new THREE.BufferAttribute(auv1, 2));
      const ab = new THREE.Mesh(abG, colMat); ab.position.y = ABT - 0.13; ab.rotation.y = angFront; ab.castShadow = true; cg.add(ab);
    }
    grp.add(cg);
  });
  // ---------- architrave: as surveyed, over the three southern columns of the front and the two flank columns ----------
  const AW = M.arch.width, Ab = ABT, At = M.arch.top;
  const ca = n => { const l = loc(M.cols[n].x, M.cols[n].z); return l; };
  const a3 = ca(2).af, a4 = ca(3).af, f6 = ca(5).al, f7 = ca(6).al;
  block(-1.11, a4, -0.83, 0.97, Ab, At, true, archMat, 0.05);        // corner block (south end of the front)
  block(a4, a3, -0.83, 0.97, Ab, At, true, archMat, 0.05);
  block(0.83, f6, -0.68, 1.0, Ab, At, false, archMat, 0.05);
  block(f6, f7, -0.68, 1.0, Ab, At, false, archMat, 0.05);

  // ---------- ground of the temple platform: the survey's heights and colour, 15 cm ----------
  {
    const W = g.w, H = g.h, N = W * H, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2);
    const AWm = M.alb.w * M.alb.cell, AHm = M.alb.h * M.alb.cell;
    for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
      const k = i * W + j, x = g.x0 + (j + 0.5) * g.cell, z = g.z0 + (i + 0.5) * g.cell;
      pos[k * 3] = x; pos[k * 3 + 1] = GH[k] / 100; pos[k * 3 + 2] = z;
      uv[k * 2] = (x - M.alb.x0) / AWm; uv[k * 2 + 1] = 1 - (z - M.alb.z0) / AHm;
      uv1[k * 2] = (x + 0.8 * GH[k] / 100) / 2.4; uv1[k * 2 + 1] = (z - 0.8 * GH[k] / 100) / 2.4;   // the height shifts the uv so steep faces are not stretched
    }
    // triangles only where the survey has ground (mask)
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const mx = mc.getContext('2d');
    mx.drawImage(mask.image, 0, 0, W, H); const md = mx.getImageData(0, 0, W, H).data;
    const ok = k => md[k * 4] > 127;
    const idx = [];
    for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) {
      const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
      if (ok(a) && ok(b) && ok(c) && ok(d)) idx.push(a, c, b, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const gn = groundNor.clone(); gn.needsUpdate = true; gn.wrapS = gn.wrapT = THREE.RepeatWrapping; gn.channel = 1;
    // Temple Hill: pale cream limestone bedrock (Poly Haven worn_rock_natural_01) where the survey shows rock, dry tan soil
    // (Poly Haven rocks_ground_02) elsewhere, straw where the survey shows grass; the survey colour only decides which, and its light/dark
    const sN1 = soilN.clone(); sN1.needsUpdate = true; sN1.channel = 1;
    const gm = new THREE.MeshStandardMaterial({ map: gW, normalMap: sN1, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.96 });
    gm.onBeforeCompile = s => {
      Object.assign(s.uniforms, { bedD: { value: bedD }, soilD: { value: soilD }, bedN: { value: bedN } });
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D bedD; uniform sampler2D soilD; uniform sampler2D bedN; float gBed;')
        .replace('#include <map_fragment>', `
          vec4 wgt = texture2D(map, vMapUv);            // r bedrock, g grass, b survey light/dark
          vec2 wuv = vNormalMapUv;                       // world metres / 2.4
          vec3 bed = texture2D(bedD, wuv * 0.8).rgb; bed = mix(vec3(dot(bed, vec3(0.333))), bed, 0.4) * vec3(1.02, 0.98, 0.90) * 1.22;
          vec3 soil = texture2D(soilD, wuv * 1.1).rgb; soil = mix(vec3(dot(soil, vec3(0.333))), soil, 0.75) * vec3(1.10, 1.00, 0.84) * 1.1;
          vec3 straw = vec3(0.46, 0.41, 0.30);
          gBed = smoothstep(0.25, 0.65, wgt.r);
          vec3 cc = mix(soil, bed, gBed);
          cc = mix(cc, straw * (0.75 + 0.5 * dot(soil, vec3(0.333))), 0.55 * wgt.g * (1.0 - gBed));
          cc *= mix(1.0, clamp(wgt.b * 2.0, 0.7, 1.25), 0.6);
          diffuseColor.rgb *= cc;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 bn = texture2D(bedN, vNormalMapUv * 0.8).xyz * 2.0 - 1.0; normal = normalize(mix(normal, normalize(normal + 0.6 * vec3(bn.x, bn.y, 0.0)), gBed)); }`);
    };
    const gmesh = new THREE.Mesh(geo, gm); gmesh.receiveShadow = true; grp.add(gmesh);
  }

  // ---------- walking surface (temple frame): survey ground, steps and stylobate tops; columns are solid ----------
  const walkH = new Float32Array(g.w * g.h);
  const mc2 = document.createElement('canvas'); mc2.width = g.w; mc2.height = g.h; const m2 = mc2.getContext('2d');
  m2.drawImage(mask.image, 0, 0, g.w, g.h); const md2 = m2.getImageData(0, 0, g.w, g.h).data;
  for (let i = 0; i < g.h; i++) for (let j = 0; j < g.w; j++) {
    const k = i * g.w + j, x = g.x0 + (j + 0.5) * g.cell, z = g.z0 + (i + 0.5) * g.cell;
    let h = md2[k * 4] > 127 ? GH[k] / 100 : NaN;
    const l = loc(x, z);
    if (l.af > fx0 && l.af < fx1 && l.of > -0.8 && l.of < 2.75) h = l.of < 0.95 ? 1.86 : l.of < 1.30 ? 1.50 : l.of < 1.65 ? 1.14 : 0.78;
    if (l.al > FL.a0 && l.al < FL.a1 && l.ol > FL.inner && l.ol < FL.face) h = FL.top;
    for (const [a0, a1, t] of M.flank_blocks) if (l.al > a0 && l.al < a1 && l.ol > FL.inner && l.ol < FL.face) h = t;
    for (const c of M.cols) if (Math.hypot(x - c.x, z - c.z) < 1.05) h = NaN;
    walkH[k] = h;
  }
  return { group: grp, walk: { ...g, H: walkH }, plants: new Float32Array(plantsBuf), rubble: LU.rubble };
}
