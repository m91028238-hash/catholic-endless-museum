// North Market, Ancient Corinth (v14). Rebuilt from the survey itself.
// Every height, wall, kerb and cover below is traced from the jamesherbst photogrammetry survey (CC BY 4.0):
//  - ground: the survey height grid at 10 cm, coloured with the survey's own top-down colour,
//    plus a CC0 Poly Haven ground grain (dry_ground_rocks) and normal map so it stays sharp at 2.05 m eye height;
//  - shop partitions, piers, back wall and loose blocks: laid as individual squared blocks in 0.46 m courses,
//    only where the survey shows stone, to the surveyed footprint and height (Poly Haven rock_boulder_dry grain);
//  - gutter: the white kerb blocks and channel measured from the survey; covers: the corrugated sheets lying on site;
//  - distance: real terrain (Terrarium/SRTM elevation) around the site, incl. Acrocorinth and the Gulf;
//  - sky: Poly Haven kloofendal_43d_clear_puresky (CC0), sun matched to it.
// The scan mesh itself is not drawn; it is the measured source for everything above.
import { scanRoom } from './scan.js?v=14';

export function hybridNorthMarket() {
  return {
    async build(THREE, scene, renderer, opts) {
      const scanCfg = {
        dark: 0xbcd0e6, file: 'northmkt', v: 13,
        spawn: { x: -3.02, z: 2.56, yaw: 2.838, pitch: 0 },
        doors: [
          { x: -6.61, z: 14.01, r: 1.5, lx: -6.61, lz: 14.01, label: "On to: the Via Appia", sub: "Rome", to: "va_laterizio" },
          { x: -2.3, z: 0.27, r: 1.3, lx: -2.3, lz: 0.27, label: "Back: Fountain of Peirene", to: "cor_peirene" }
        ],
        spots: [{ x: -3.02, z: 2.56, r: 16, title: "North Market, Roman Corinth" }],
        note: "North Market, Ancient Corinth",
        plaque: {
          title: "North Market, Ancient Corinth",
          text: [
            "A market built north of Temple Hill in the first quarter of the 1st century AD: a square peristyle about 58 m by 58 m, with a Doric colonnade round an open court and about fifty rooms. Corinth was the city where St Paul lived and worked for eighteen months (Acts 18).",
            "You stand in the colonnade of the south range. Beside you runs the stone gutter at the colonnade's edge; across it stands the row of shops, their partition walls and piers built of squared blocks, set against the slope of Temple Hill. The corrugated sheets on the ground cover excavated areas today.",
            "Everything here follows a measured survey of the site as it is now: walls only where stone survives, at the height it survives."
          ],
          source: "Survey: North Market, Corinth, by jamesherbst (Sketchfab, CC BY 4.0). History: Corinth Computer Project (Univ. of Pennsylvania); R.L. Scranton, Corinth I.iii (1951) 180-194. Terrain: Terrarium/SRTM elevation (open data). Textures and sky: Poly Haven (CC0)."
        }
      };
      const before = new Set(scene.children);
      const room = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);
      const scanRoot = scene.children.find(o => !before.has(o));

      const base = new URL('../../assets/nm14/', import.meta.url).href;
      const V = '?v=14';
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const texLoader = new THREE.TextureLoader();
      const tex = (f, srgb, rep) => new Promise((res, rej) => texLoader.load(base + f + V, t => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
        if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        res(t);
      }, undefined, rej));
      const [layout, terrBuf, farMeta, farBuf, albedo, detail, groundNor, stoneNor, ironDiff, sky] = await Promise.all([
        fetch(base + 'layout.json' + V).then(r => r.json()),
        fetch(base + 'terrain.bin' + V).then(r => r.arrayBuffer()),
        fetch(base + 'far.json' + V).then(r => r.json()),
        fetch(base + 'far.bin' + V).then(r => r.arrayBuffer()),
        tex('albedo.jpg', true, false), tex('detail.jpg', false, true), tex('ground_nor.jpg', false, true),
        tex('stone_nor.jpg', false, true), tex('iron_diff.jpg', true, true), tex('sky.jpg', true, false)
      ]);

      // ---------- sky and light ----------
      sky.mapping = THREE.EquirectangularReflectionMapping;
      sky.generateMipmaps = false; sky.minFilter = THREE.LinearFilter;
      scene.background = sky;
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromEquirectangular(sky).texture;
      scene.environmentIntensity = 0.75;
      pmrem.dispose();
      // Sun taken from the HDRI: 43 deg up, azimuth matched to the sky image.
      const sunDir = new THREE.Vector3(Math.cos(0.628) * Math.cos(0.75), Math.sin(0.75), Math.sin(0.628) * Math.cos(0.75)).normalize();
      const sun = new THREE.DirectionalLight(0xfff3e0, 1.55);
      sun.position.copy(sunDir).multiplyScalar(60);
      sun.target.position.set(0, 0, 0);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 5; sc.far = 140;
      sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
      scene.add(sun, sun.target);
      scene.add(new THREE.HemisphereLight(0xd6e4f2, 0xb39874, 0.6));
      scene.fog = new THREE.FogExp2(0xc9d6e2, 0.0011);
      renderer.shadowMap.enabled = true;

      const W = 392, H = 714, cell = 0.1, x0 = -19.576667763189032, z0 = -35.684852359835205;
      const T = new Int16Array(terrBuf);
      // The survey mesh itself is not shown: every surface you see is modelled from it.
      if (scanRoot) scanRoot.visible = false;

      // ---------- ground: survey heights at 10 cm ----------
      const N = W * H;
      const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2);
      for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
        const k = i * W + j, x = x0 + (j + 0.5) * cell, z = z0 + (i + 0.5) * cell;
        pos[k * 3] = x; pos[k * 3 + 1] = T[k] / 100; pos[k * 3 + 2] = z;
        uv[k * 2] = (j + 0.5) / W; uv[k * 2 + 1] = 1 - (i + 0.5) / H;
        uv1[k * 2] = x / 2.4; uv1[k * 2 + 1] = z / 2.4;
      }
      const idx = new Uint32Array((W - 1) * (H - 1) * 6);
      let n = 0;
      for (let i = 0; i < H - 1; i++) for (let j = 0; j < W - 1; j++) {
        const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
        idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
      }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      gg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      gg.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
      gg.setIndex(new THREE.BufferAttribute(idx, 1));
      // Normals from a lightly smoothed copy of the heights, so the 10 cm grid never shows as stripes on slopes.
      {
        let hA = new Float32Array(N), hB = new Float32Array(N);
        for (let k = 0; k < N; k++) hA[k] = T[k] / 100;
        for (let pass = 0; pass < 14; pass++) {
          for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
            let sum = 0, cnt = 0;
            for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
              const ii = i + di, jj = j + dj;
              if (ii < 0 || jj < 0 || ii >= H || jj >= W) continue;
              sum += hA[ii * W + jj]; cnt++;
            }
            hB[i * W + j] = sum / cnt;
          }
          const t = hA; hA = hB; hB = t;
        }
        const nrm = new Float32Array(N * 3);
        for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
          const k = i * W + j;
          const hl = hA[i * W + Math.max(0, j - 1)], hr = hA[i * W + Math.min(W - 1, j + 1)];
          const hu = hA[Math.max(0, i - 1) * W + j], hd = hA[Math.min(H - 1, i + 1) * W + j];
          let nx = (hl - hr) / (2 * cell), nz = (hu - hd) / (2 * cell), ny = 1;
          const l = Math.hypot(nx, ny, nz); nrm[k * 3] = nx / l; nrm[k * 3 + 1] = ny / l; nrm[k * 3 + 2] = nz / l;
        }
        gg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      }
      albedo.wrapS = albedo.wrapT = THREE.ClampToEdgeWrapping;
      const gNor = groundNor; gNor.channel = 1;
      const groundMat = new THREE.MeshStandardMaterial({ map: albedo, normalMap: gNor, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.96, metalness: 0, fog: false });
      groundMat.onBeforeCompile = s => {
        s.uniforms.detailMap = { value: detail };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detailMap; varying vec3 vWp; varying vec3 vWn;')
          .replace('#include <map_fragment>', `#include <map_fragment>
            vec3 an = abs(normalize(vWn)); an = pow(an, vec3(4.0)); an /= (an.x + an.y + an.z);
            float dt = texture2D(detailMap, vWp.xz / 2.4).r * an.y + texture2D(detailMap, vWp.zy / 2.4).g * an.x + texture2D(detailMap, vWp.xy / 2.4).g * an.z;
            float steep = smoothstep(0.12, 0.3, 1.0 - an.y);
            vec2 hn = normalize(normalize(vWn).xz + vec2(1e-4));
            vec2 fuv = vec2(dot(vWp.xz, vec2(-hn.y, hn.x)), vWp.y);
            float dts = texture2D(detailMap, fuv / 1.7).r;
            float dst = texture2D(detailMap, fuv / 1.9).g;
            float lum = dot(diffuseColor.rgb, vec3(0.333));
            vec3 face = mix(vec3(0.30, 0.21, 0.13), textureLod(map, vMapUv, 5.0).rgb, 0.45);
            diffuseColor.rgb = mix(diffuseColor.rgb, face, steep);
            diffuseColor.rgb *= mix(1.0, mix(dt, 0.5 * (dts + dst), steep) * 2.0, 0.9);`)
          .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1.0 - smoothstep(0.35, 0.7, 1.0 - abs(normalize(vWn).y)));') + `
          {
            vec3 wn = normalize(vWn);
            float st = smoothstep(0.35, 0.7, 1.0 - abs(wn.y));
            if (st > 0.001) {
              vec2 hn2 = normalize(wn.xz + vec2(1e-4));
              vec3 tg = vec3(-hn2.y, 0.0, hn2.x);
              vec3 tF = texture2D(normalMap, vec2(dot(vWp.xz, vec2(-hn2.y, hn2.x)), vWp.y) / 1.7).xyz * 2.0 - 1.0;
              vec3 nw = normalize(wn + 1.4 * (tg * tF.x + vec3(0.0, 1.0, 0.0) * tF.y));
              normal = normalize(mix(normal, normalize((viewMatrix * vec4(nw, 0.0)).xyz), st));
            }
          }`);
      };
      const ground = new THREE.Mesh(gg, groundMat);
      ground.receiveShadow = true;
      scene.add(ground);

      // ---------- squared stone blocks (walls, piers, loose blocks, gutter kerbs) ----------
      const tpl = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
      const tp = tpl.attributes.position.array, tn = tpl.attributes.normal.array, ti = tpl.index.array;
      const tv = tp.length / 3;
      const B = layout.blocks;
      const bp = new Float32Array(B.length * tv * 3), bn = new Float32Array(B.length * tv * 3), bu = new Float32Array(B.length * tv * 2), bc = new Float32Array(B.length * tv * 3);
      const bi = new Uint32Array(B.length * ti.length);
      let seed = 1234; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const toLin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      const v = new THREE.Vector3(), inner = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
      B.forEach((b, bIdx) => {
        const [cx, y0, cz, sx0, sy0, sz0, r, g, bl, kind] = b;
        const sx = sx0 - 0.018, sy = sy0 - 0.012, sz = sz0 - 0.018;
        const hx = sx / 2, hy = sy / 2, hz = sz / 2, rad = Math.min(0.06, hx * 0.4, hy * 0.4, hz * 0.4);
        e.set((rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.03, (rnd() - 0.5) * 0.02); q.setFromEuler(e);
        const jx = (rnd() - 0.5) * 0.03, jz = (rnd() - 0.5) * 0.03;
        const ou = rnd() * 4, ov = rnd() * 4;
        const shade = 0.9 + rnd() * 0.16;
        const cr = toLin(r) * shade, cg = toLin(g) * shade, cb = toLin(bl) * shade;
        const o = bIdx * tv;
        for (let k = 0; k < tv; k++) {
          const px = tp[k * 3], py = tp[k * 3 + 1], pz = tp[k * 3 + 2];
          const m = (p, h) => Math.sign(p) * (Math.abs(p) > 0.4 ? h : h - rad);
          v.set(m(px, hx), m(py, hy), m(pz, hz));
          inner.set(Math.max(-(hx - rad), Math.min(hx - rad, v.x)), Math.max(-(hy - rad), Math.min(hy - rad, v.y)), Math.max(-(hz - rad), Math.min(hz - rad, v.z)));
          const dvec = v.clone().sub(inner); const dl = dvec.length();
          if (dl > 1e-6) v.copy(inner).add(dvec.multiplyScalar(rad / dl));
          // weathering: the same corner always moves the same way, so faces stay closed
          const hsh = Math.sin((px * 12.9898 + py * 78.233 + pz * 37.719 + bIdx * 0.1731) * 43758.5453);
          const hr = hsh - Math.floor(hsh);
          if (dl > 1e-6) v.multiplyScalar(1 - (hr * 0.045) / Math.max(0.3, Math.min(hx, hy, hz) * 2));
          else v.addScaledVector(v.clone().normalize(), (hr - 0.5) * 0.012);
          const nx = tn[k * 3], ny = tn[k * 3 + 1], nz = tn[k * 3 + 2];
          let U, Vv;
          if (Math.abs(nx) > 0.5) { U = v.z; Vv = v.y; } else if (Math.abs(ny) > 0.5) { U = v.x; Vv = v.z; } else { U = v.x; Vv = v.y; }
          bu[(o + k) * 2] = U / 1.6 + ou; bu[(o + k) * 2 + 1] = Vv / 1.6 + ov;
          v.applyQuaternion(q);
          bp[(o + k) * 3] = v.x + cx + jx; bp[(o + k) * 3 + 1] = v.y + y0 + sy0 / 2; bp[(o + k) * 3 + 2] = v.z + cz + jz;
          bc[(o + k) * 3] = cr; bc[(o + k) * 3 + 1] = cg; bc[(o + k) * 3 + 2] = cb;
        }
        for (let k = 0; k < ti.length; k++) bi[bIdx * ti.length + k] = ti[k] + o;
      });
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
      bg.setAttribute('uv', new THREE.BufferAttribute(bu, 2));
      bg.setAttribute('color', new THREE.BufferAttribute(bc, 3));
      bg.setIndex(new THREE.BufferAttribute(bi, 1));
      bg.computeVertexNormals();
      tpl.dispose();
      const stoneMat = new THREE.MeshStandardMaterial({ map: detail, normalMap: stoneNor, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.9, metalness: 0, fog: false });
      stoneMat.onBeforeCompile = s => {
        s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
          vec4 dtx = texture2D(map, vMapUv);
          diffuseColor.rgb *= mix(1.0, dtx.g * 2.0, 0.9);`);
      };
      const blocks = new THREE.Mesh(bg, stoneMat);
      blocks.castShadow = true; blocks.receiveShadow = true;
      scene.add(blocks);

      // ---------- corrugated covers lying on the site ----------
      const ironMat = new THREE.MeshStandardMaterial({ map: ironDiff, color: 0xe2e6ea, roughness: 0.7, metalness: 0.1, side: THREE.DoubleSide, fog: false });
      for (const [cx, cy, cz, w, dpt, ang] of layout.covers) {
        const segs = Math.max(8, Math.round(dpt / 0.076) * 6);
        const geo = new THREE.PlaneGeometry(w, dpt, 1, segs);
        const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getY(k) / 0.076 * Math.PI * 2) * 0.012);
        geo.computeVertexNormals();
        const uvA = geo.attributes.uv; for (let k = 0; k < uvA.count; k++) uvA.setXY(k, uvA.getX(k) * w / 1.5, uvA.getY(k) * dpt / 1.5);
        const mesh = new THREE.Mesh(geo, ironMat);
        mesh.rotation.order = 'YXZ';
        mesh.rotation.set(-Math.PI / 2, -ang * Math.PI / 180, 0);
        mesh.position.set(cx, cy + 0.02, cz);
        mesh.castShadow = true; mesh.receiveShadow = true;
        scene.add(mesh);
      }

      // ---------- real terrain around the site ----------
      const NR = farMeta.NR, NA = farMeta.NA;
      const fp = new Float32Array(farBuf, 0, NR * NA * 3);
      const fc = new Uint8Array(farBuf, NR * NA * 3 * 4, NR * NA * 3);
      const fi = [];
      for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) {
        const a = i * NA + j, b2 = i * NA + (j + 1) % NA, c = a + NA, d = b2 + NA;
        fi.push(a, b2, c, b2, d, c);
      }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
      fg.setAttribute('color', new THREE.BufferAttribute(fc, 3, true));
      fg.setIndex(fi);
      fg.computeVertexNormals();
      const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
      const far = new THREE.Mesh(fg, farMat);
      far.receiveShadow = false;
      scene.add(far);

      return room;
    }
  };
}
