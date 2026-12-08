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
  const [M, gBuf, alb, atlas, mask, plantsBuf] = await Promise.all([
    fetch(base + 'model.json' + V).then(r => r.json()), fetch(base + 'ground.bin' + V).then(r => r.arrayBuffer()),
    tex('ground_alb.jpg', true), tex('col_atlas.jpg', true), tex('ground_mask.png', false),
    fetch(base + 'plants.bin' + V).then(r => r.arrayBuffer())
  ]);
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
  const colMat = stoneMat(atlas, null, 0.15, 0.45);
  const sc = M.styl_col, ac = M.arch_col;
  const toLin = c => Math.pow(c / 255, 2.2);
  // krepis: the survey's own top-down colour of the steps and stylobate (sharp on the treads, its average on the risers)
  const stylMat = stoneMat(alb, null, 0.45, 1.1);
  stylMat.onBeforeCompile = (prev => s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTop;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTop = smoothstep(0.6, 0.9, abs(normal.y));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTop;')
      .replace('#include <map_fragment>', 'vec4 tcA = mix(texture2D(map, vMapUv, 5.0), texture2D(map, vMapUv), vTop); diffuseColor *= tcA * 1.05;');
    prev(s);
  })(stylMat.onBeforeCompile);
  const archMat = stoneMat(null, new THREE.Color(toLin(ac[0]) * 1.15, toLin(ac[1]) * 1.15, toLin(ac[2]) * 1.15));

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
    const mesh = new THREE.Mesh(geo, mat);
    const [cx, cz] = at((a0 + a1) / 2, (o0 + o1) / 2, frontLine);
    mesh.position.set(cx, (y0 + y1) / 2, cz);
    mesh.rotation.y = frontLine ? angFront + Math.PI / 2 : angFront;
    if (mat === stylMat) {
      mesh.updateMatrix(); const v = new THREE.Vector3(), uvA = geo.attributes.uv;
      for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(mesh.matrix);
        uvA.setXY(k, (v.x - M.alb.x0) / (M.alb.w * M.alb.cell), 1 - (v.z - M.alb.z0) / (M.alb.h * M.alb.cell)); }
      uvA.needsUpdate = true;
    }
    mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  };
  // west front: stylobate and its steps as surveyed (worn stylobate surface at 1.86 m; risers about 0.36 m)
  const FR = M.front, FL = M.flank;
  const fx0 = FR.a0, fx1 = FR.a1;
  // the front blocks are laid along the front line; 'o' runs outward (west)
  const frontBox = (o0, o1, top) => block(fx0, fx1, o0, o1, 0.3, top, true, stylMat, 0.04);
  frontBox(-0.8, 0.95, 1.86); frontBox(0.95, 1.30, 1.50); frontBox(1.30, 1.65, 1.14); frontBox(1.65, 2.75, 0.78);
  // south flank: the stylobate band survives (top 2.20 m); its steps are gone, the foundation below is left as surveyed
  block(FL.a0, FL.a1, FL.inner, FL.face, 0.3, FL.top, false, stylMat, 0.04);
  // further along the flank three stylobate blocks survive in place (survey: tops 2.20-2.30 m)
  for (const [a0, a1, t] of M.flank_blocks) block(a0, a1, FL.inner, FL.face, 0.3, t, false, stylMat, 0.04);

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
        uv1.push(y / 2.4, ph * 2 * Math.PI * R / 1.2);   // grain runs along the shaft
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
      uv1[k * 2] = x / 2.4; uv1[k * 2 + 1] = z / 2.4;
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
    const gm = new THREE.MeshStandardMaterial({ map: alb, normalMap: gn, normalScale: new THREE.Vector2(1.0, 1.0), roughness: 0.96 });
    gm.onBeforeCompile = s => {
      s.uniforms.detailMap = { value: detail };
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detailMap;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float dt = texture2D(detailMap, vNormalMapUv).r;
          diffuseColor.rgb *= 0.98 * mix(1.0, dt * 2.0, 0.7);`);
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
  return { group: grp, walk: { ...g, H: walkH }, plants: new Float32Array(plantsBuf) };
}
