// North Market, Ancient Corinth (v16). Rebuilt from the survey itself.
// Every height, wall, kerb and cover below is traced from the jamesherbst photogrammetry survey (CC BY 4.0):
//  - ground: the survey height grid at 10 cm, coloured with the survey's own top-down colour,
//    plus a CC0 Poly Haven ground grain (dry_ground_rocks) and normal map so it stays sharp at 2.05 m eye height;
//  - shop partitions, piers, back wall and loose blocks: laid as individual squared blocks in 0.46 m courses,
//    only where the survey shows stone, to the surveyed footprint and height (Poly Haven rock_boulder_dry grain);
//  - gutter: the white kerb blocks and channel measured from the survey; covers: the corrugated sheets lying on site;
//  - distance: real terrain (Terrarium/SRTM elevation) around the site, incl. Acrocorinth and the Gulf;
//  - sky: Poly Haven kloofendal_43d_clear_puresky (CC0), sun matched to it.
// The scan mesh itself is not drawn; it is the measured source for everything above.
import { scanRoom } from './scan.js?v=28';
import { addApollo } from './apollo_model.js?v=28';
import { addPeirene } from './peirene_model.js?v=28';

export function hybridNorthMarket(mode) {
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
          source: "Survey: North Market, Corinth, by jamesherbst (Sketchfab, CC BY 4.0). History: Corinth Computer Project (Univ. of Pennsylvania); R.L. Scranton, Corinth I.iii (1951) 180-194. Terrain: Terrarium/SRTM elevation (open data). Temple of Apollo: survey by jamesherbst (CC BY 4.0). Village footprints: Microsoft Global ML Building Footprints and OpenStreetMap (ODbL). Land cover: ESA WorldCover 2021 v200 (CC BY 4.0). Imagery: contains modified Copernicus Sentinel-2 data (13 Nov 2025). Acrocorinth surface: Walker & Marshall 2023, Pleiades point cloud, OpenTopography (CC BY 4.0). Block stone: ambientCG Rock019 (CC0). Rubble: Poly Haven rock_07 (CC0). Plants, textures and sky: Poly Haven (CC0)."
        }
      };
      const before = new Set(scene.children);
      const room = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);
      const scanRoot = scene.children.find(o => !before.has(o));

      const base = new URL('../../assets/nm14/', import.meta.url).href;
      const V = '?v=28';
      const base15 = new URL('../../assets/nm15/', import.meta.url).href;
      const base16 = new URL('../../assets/nm16/', import.meta.url).href;
      const base17 = new URL('../../assets/nm17/', import.meta.url).href;
      const base18 = new URL('../../assets/nm18/', import.meta.url).href;
      const base19 = new URL('../../assets/nm19/', import.meta.url).href;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const texLoader = new THREE.TextureLoader();
      const tex = (f, srgb, rep) => new Promise((res, rej) => texLoader.load(base + f + V, t => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
        if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        res(t);
      }, undefined, rej));
      const tex15 = (f, srgb, rep) => new Promise((res, rej) => texLoader.load(base15 + f + V, t => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
        if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
        res(t);
      }, undefined, rej));
      const bin15 = f => fetch(base15 + f + V).then(r => r.arrayBuffer());
      const bin17 = f => fetch(new URL('../../assets/nm17/', import.meta.url).href + f + V).then(r => r.arrayBuffer());
      const [rockDiff, rockNor, hillDiff, hillNor, plasterDiff, roofDiff, roofNor, grassTex, weedTex, shrubTex,
        grassBin, weedBin, shrubBin, plantsBin, houses, olivesBin] = await Promise.all([
        tex15('rock_diff.jpg', true, true), tex15('rock_nor.jpg', false, true), tex15('hill_diff.jpg', true, true), tex15('hill_nor.jpg', false, true),
        tex15('plaster_diff.jpg', true, true), tex15('roof_diff.jpg', true, true), tex15('roof_nor.jpg', false, true),
        tex15('grass.png', true, false), tex15('weed.png', true, false), tex15('shrub.png', true, false),
        bin15('grass.bin'), bin15('weed.bin'), bin15('shrub.bin'), fetch(base19 + 'plants.bin' + V).then(r => r.arrayBuffer()),
        fetch(base18 + 'houses.json' + V).then(r => r.json()), fetch(base18 + 'olives.bin' + V).then(r => r.arrayBuffer())
      ]);
      const tex18 = (f, srgb, rep) => new Promise((res, rej) => texLoader.load(base18 + f + V, t => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
        t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
        res(t);
      }, undefined, rej));
      const tex19 = (f, srgb, rep) => new Promise((res, rej) => texLoader.load(base19 + f + V, t => {
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = maxAniso; t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
        t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
        res(t);
      }, undefined, rej));
      const [fillTex, rubDiff, rubNor, rockBin] = await Promise.all([
        tex19('fill.png', false, false), tex19('rock_diff.jpg', true, true), tex19('rock_nor.jpg', false, true),
        fetch(base19 + 'rock.bin' + V).then(r => r.arrayBuffer())
      ]);
      const [s2Tex, demNor, limeDiff, limeNor, farUvBuf] = await Promise.all([
        tex18('far_s2.jpg', true, false), tex18('far_nrm.jpg', false, false), tex18('lime_diff.jpg', true, true), tex18('lime_nor.jpg', false, true),
        fetch(base18 + 'far_uv.bin' + V).then(r => r.arrayBuffer())
      ]);
      const [layout, terrBuf, farMeta, farBuf, albedo, detail, groundNor, stoneNor, ironDiff, sky] = await Promise.all([
        fetch(base19 + 'layout.json' + V).then(r => r.json()),
        fetch(base19 + 'terrain.bin' + V).then(r => r.arrayBuffer()),
        fetch(base18 + 'far.json' + V).then(r => r.json()),
        fetch(base18 + 'far.bin' + V).then(r => r.arrayBuffer()),
        tex19('albedo.jpg', true, false), tex('detail.jpg', false, true), tex('ground_nor.jpg', false, true),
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
      scene.fog = new THREE.FogExp2(0xc9d6e2, 0.0007);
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
        s.uniforms.fillMap = { value: fillTex }; s.uniforms.s2Map = { value: s2Tex };
        s.uniforms.rockMap = { value: rockDiff };
        s.uniforms.rockNorMap = { value: rockNor };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detailMap; uniform sampler2D rockMap; uniform sampler2D rockNorMap; uniform sampler2D fillMap; uniform sampler2D s2Map; varying vec3 vWp; varying vec3 vWn; vec3 vRockLift = vec3(0.0);')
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
            // no survey here (outside the scanned footprint): real ground colour from the Sentinel-2 scene, same as the terrain beyond
            float fw = texture2D(fillMap, vMapUv).r;
            vec2 g2 = vec2(dot(vec3(vWp.x, vWp.z, 1.0), vec3(2.443001024e-05, -6.712090148e-05, 0.500857143)), dot(vec3(vWp.x, vWp.z, 1.0), vec3(-6.712090148e-05, -2.443001024e-05, 0.499035714)));
            vec3 s2g = texture2D(s2Map, g2).rgb; s2g = mix(vec3(dot(s2g, vec3(0.2126, 0.7152, 0.0722))), s2g, 0.78);
            diffuseColor.rgb = mix(diffuseColor.rgb, s2g, fw * 0.9);
            diffuseColor.rgb *= mix(1.0, mix(dt, 0.5 * (dts + dst), steep) * 2.0, 0.9);
            // cut faces of the excavation (vertical scarps behind the shops and round the court): bedded rock, as in the photographs
            float rockF = 1.0 - smoothstep(0.42, 0.68, abs(normalize(vWn).y));
            vec3 nR = abs(normalize(vWn)); float wbx = pow(nR.z, 8.0) + 1e-4, wbz = pow(nR.x, 8.0) + 1e-4;
            vec3 rk = (texture2D(rockMap, vWp.xy / 2.6).rgb * wbx + texture2D(rockMap, vWp.zy / 2.6).rgb * wbz) / (wbx + wbz);
            rk = mix(vec3(dot(rk, vec3(0.3, 0.5, 0.2))), rk, 0.3) * vec3(1.06, 1.02, 0.93) * 1.25;
            diffuseColor.rgb = mix(diffuseColor.rgb, rk, rockF);
            vRockLift = rk * rockF;`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vRockLift * 0.22;')
          .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (1.0 - smoothstep(0.35, 0.7, 1.0 - abs(normalize(vWn).y)));') + `
          {
            vec3 wn = normalize(vWn);
            float st = smoothstep(0.35, 0.7, 1.0 - abs(wn.y));
            if (st > 0.001) {
              vec2 hn2 = normalize(wn.xz + vec2(1e-4));
              vec3 tg = vec3(-hn2.y, 0.0, hn2.x);
              vec2 fuv2 = vec2(dot(vWp.xz, vec2(-hn2.y, hn2.x)), vWp.y);
              float rockF2 = 1.0 - smoothstep(0.42, 0.68, abs(wn.y));
              vec3 tF = mix(texture2D(normalMap, fuv2 / 1.7).xyz, texture2D(rockNorMap, fuv2 / 2.6).xyz, rockF2) * 2.0 - 1.0;
              vec3 nw = normalize(wn + 1.4 * (1.0 - 0.75 * rockF2) * (tg * tF.x + vec3(0.0, 1.0, 0.0) * tF.y));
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
        const hx = sx / 2, hy = sy / 2, hz = sz / 2, rad = Math.min(0.085, hx * 0.4, hy * 0.4, hz * 0.4);
        e.set((rnd() - 0.5) * 0.035, (rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.035); q.setFromEuler(e);
        const jx = (rnd() - 0.5) * 0.06, jz = (rnd() - 0.5) * 0.06;
        const ou = rnd() * 4, ov = rnd() * 4;
        const shade = 0.82 + rnd() * 0.26, warm = (rnd() - 0.5) * 0.08;   // each block weathered differently
        const cr = toLin(r) * shade * (1 + warm), cg = toLin(g) * shade, cb = toLin(bl) * shade * (1 - warm * 1.2);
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
          if (dl > 1e-6) v.multiplyScalar(1 - (hr * (py > 0.4 ? 0.13 : 0.07)) / Math.max(0.3, Math.min(hx, hy, hz) * 2));   // worn, chipped top arrises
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
      const stoneMat = new THREE.MeshStandardMaterial({ map: limeDiff, normalMap: limeNor, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true, roughness: 0.9, metalness: 0, fog: false });
      stoneMat.onBeforeCompile = s => {
        s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
          vec3 dtx = texture2D(map, vMapUv).rgb;   // ambientCG Rock019 weathered limestone (CC0), tinted by the survey colour
          diffuseColor.rgb *= mix(vec3(1.0), dtx / vec3(0.70, 0.70, 0.66), 0.85);
          { float lq = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = min(mix(vec3(lq), diffuseColor.rgb, 0.5) * vec3(2.25, 2.2, 2.0), vec3(0.92)); }   // v20: pale cream limestone as in the site photo (ref/northmkt/0.jpg)`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.40, 0.40, 0.42);   // v20: bright skylight and bounce off the pale stone, so stacks in shade stay as light as in the photo`);
      };
      const blocks = new THREE.Mesh(bg, stoneMat);
      blocks.castShadow = true; blocks.receiveShadow = true;
      scene.add(blocks);

      const groundAt0 = (x, z) => { const j = Math.max(0, Math.min(W - 1, Math.floor((x - x0) / cell))), i = Math.max(0, Math.min(H - 1, Math.floor((z - z0) / cell))); return T[i * W + j] / 100; };
      // ---------- loose rubble where the survey shows stone beside the walls: Poly Haven rock_07 (CC0), decimated ----------
      let rubGeoO = null, rubMatO = null;
      if (layout.rubble && layout.rubble.length) {
        const dvr = new DataView(rockBin); const rnv = dvr.getUint32(0, true), rni = dvr.getUint32(4, true);
        const rg = new THREE.BufferGeometry();
        rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rockBin, 8, rnv * 3), 3));
        rg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(rockBin, 8 + rnv * 12, rnv * 3), 3));
        rg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rockBin, 8 + rnv * 24, rnv * 2), 2));
        rg.setIndex(new THREE.BufferAttribute(new Uint32Array(rockBin, 8 + rnv * 32, rni), 1));
        const rubMat = new THREE.MeshStandardMaterial({ map: rubDiff, normalMap: rubNor, color: 0xffffff, roughness: 0.95, fog: false });
        // rock_07 is a brown field stone: keep its form and surface detail, take the colour of the site's grey-cream limestone
        rubMat.onBeforeCompile = s7 => { s7.fragmentShader = s7.fragmentShader.replace('#include <map_fragment>', `vec3 rkc = texture2D(map, vMapUv).rgb; diffuseColor.rgb *= vec3(0.74, 0.71, 0.64) * (0.55 + 1.6 * dot(rkc, vec3(0.333)));`); };
        rubGeoO = rg; rubMatO = rubMat;
        const rim = new THREE.InstancedMesh(rg, rubMat, layout.rubble.length);
        const rm4 = new THREE.Matrix4(), rq = new THREE.Quaternion(), rs3 = new THREE.Vector3(), rp3 = new THREE.Vector3(), re = new THREE.Euler();
        layout.rubble.forEach(([rx, ry, rz, rsz, rrot], k) => {
          re.set((Math.sin(k * 3.1) * 0.3), rrot, Math.cos(k * 1.7) * 0.3); rq.setFromEuler(re);
          rs3.set(rsz, rsz * (0.6 + 0.3 * Math.abs(Math.sin(k * 7.3))), rsz); rp3.set(rx, groundAt0(rx, rz) - rsz * 0.25, rz);   // half-bedded in the ground
          rm4.compose(rp3, rq, rs3); rim.setMatrixAt(k, rm4);
        });
        rim.castShadow = true; rim.receiveShadow = true; scene.add(rim);
      }

      // ---------- corrugated covers lying on the site ----------
      const ironMat = new THREE.MeshStandardMaterial({ map: ironDiff, color: 0x8e9aa8, roughness: 0.42, metalness: 0.5, side: THREE.DoubleSide, fog: false });
      ironMat.onBeforeCompile = s5 => { s5.fragmentShader = s5.fragmentShader.replace('#include <map_fragment>', `vec3 gz = texture2D(map, vMapUv).rgb; diffuseColor.rgb *= mix(vec3(0.86, 0.90, 0.95), vec3(dot(gz, vec3(0.33))) * 1.6, 0.35);`); };
      for (const [cx, cy, cz, w, dpt, ang] of layout.covers) {
        const segs = Math.max(8, Math.round(dpt / 0.076) * 6);
        const geo = new THREE.PlaneGeometry(w, dpt, 1, segs);
        const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getY(k) / 0.076 * Math.PI * 2) * 0.009);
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
      const fc4 = new Uint8Array(farBuf, NR * NA * 3 * 4, NR * NA * 4);
      const fc = new Uint8Array(NR * NA * 3), fcl = new Float32Array(NR * NA);
      for (let k = 0; k < NR * NA; k++) { fc[k * 3] = fc4[k * 4]; fc[k * 3 + 1] = fc4[k * 4 + 1]; fc[k * 3 + 2] = fc4[k * 4 + 2]; fcl[k] = fc4[k * 4 + 3] / 255; }
      const fi = [];
      for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) {
        const a = i * NA + j, b2 = i * NA + (j + 1) % NA, c = a + NA, d = b2 + NA;
        fi.push(a, b2, c, b2, d, c);
      }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
      fg.setAttribute('color', new THREE.BufferAttribute(fc, 3, true));
      fg.setAttribute('cliff', new THREE.BufferAttribute(fcl, 1));
      fg.setAttribute('geo', new THREE.BufferAttribute(new Float32Array(farUvBuf), 2));
      fg.setIndex(fi);
      fg.computeVertexNormals();
      { const fuvA = new Float32Array(NR * NA * 2); for (let k = 0; k < NR * NA; k++) { fuvA[k * 2] = fp[k * 3] / 38; fuvA[k * 2 + 1] = fp[k * 3 + 2] / 38; } fg.setAttribute('uv', new THREE.BufferAttribute(fuvA, 2)); }
      // smooth shading from the vertex normals; Poly Haven aerial_grass_rock (CC0) gives scrub and rock grain at hill scale
      for (const t of [hillDiff, hillNor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
      const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, map: hillDiff, normalMap: hillNor, normalScale: new THREE.Vector2(0.8, 0.8) });
      farMat.onBeforeCompile = s2 => {
        s2.uniforms.rockMap = { value: rockDiff }; s2.uniforms.rockNorMap = { value: rockNor };
        s2.uniforms.s2Map = { value: s2Tex }; s2.uniforms.demNor = { value: demNor };
        s2.vertexShader = s2.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp; attribute float cliff; varying float vCl; attribute vec2 geo; varying vec2 vGeo;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCl = cliff; vGeo = geo;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFp = (modelMatrix * vec4(transformed,1.0)).xyz;');
        s2.fragmentShader = s2.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFp; varying float vCl; uniform sampler2D rockMap; uniform sampler2D rockNorMap; uniform sampler2D s2Map; uniform sampler2D demNor; varying vec2 vGeo;')
          .replace('#include <map_fragment>', `
            float fd = length(vFp.xz);
            vec3 tA = texture2D(map, vFp.xz / 38.0).rgb, tB = texture2D(map, vFp.xz / 260.0).rgb;
            vec3 tt = mix(tA, tB, smoothstep(120.0, 500.0, fd));
            float tl = dot(tt, vec3(0.333));
            diffuseColor.rgb *= mix(1.0, 0.55 + 0.9 * tl, 0.6 * (1.0 - vCl));
            // Copernicus Sentinel-2 L2A true colour, 13 Nov 2025 (10 m), draped by geographic position
            float eB = smoothstep(0.0, 0.03, min(min(vGeo.x, 1.0 - vGeo.x), min(vGeo.y, 1.0 - vGeo.y)));
            vec3 s2c = texture2D(s2Map, vGeo).rgb * mix(1.0, 0.7 + 0.6 * tl, 0.5 * (1.0 - smoothstep(60.0, 250.0, fd)));
            s2c = mix(vec3(dot(s2c, vec3(0.2126, 0.7152, 0.0722))), s2c, 0.78);   // aerial haze over 1-10 km
            diffuseColor.rgb = mix(diffuseColor.rgb, s2c, eB);
            // limestone cliff bands of Acrocorinth (where photographs show cliffs): bedded rock, vertical projection
            vec3 wnF = normalize(cross(dFdx(vFp), dFdy(vFp)));
            vec2 cuv = vec2(dot(vFp.xz, normalize(vec2(-wnF.z, wnF.x) + 1e-4)), vFp.y) / 22.0;
            vec3 rkF = texture2D(rockMap, cuv).rgb; rkF = mix(vec3(dot(rkF, vec3(0.3, 0.5, 0.2))), rkF, 0.25);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.60, 0.58, 0.54) * (0.6 + 0.8 * rkF), vCl * 0.75);`)
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float eB2 = smoothstep(0.0, 0.03, min(min(vGeo.x, 1.0 - vGeo.x), min(vGeo.y, 1.0 - vGeo.y))); vec3 dn = texture2D(demNor, vGeo).xyz * 2.0 - 1.0; vec3 nW = normalize(dn.x * vec3(0.3420, 0.0, -0.9397) + dn.y * vec3(-0.9397, 0.0, -0.3420) + dn.z * vec3(0.0, 1.0, 0.0)); vec3 nV = normalize((viewMatrix * vec4(nW, 0.0)).xyz); if (dot(nV, normal) < 0.0) nV = -nV; normal = normalize(mix(normal, nV, eB2 * smoothstep(150.0, 400.0, length(vFp.xz)))); }\n{ vec3 wnF2 = normalize(cross(dFdx(vFp), dFdy(vFp))); vec2 cuv2 = vec2(dot(vFp.xz, normalize(vec2(-wnF2.z, wnF2.x) + 1e-4)), vFp.y) / 22.0; vec3 rn = texture2D(rockNorMap, cuv2).xyz * 2.0 - 1.0; normal = normalize(mix(normal, normalize(normal + 0.9 * vec3(rn.x, rn.y, 0.0)), vCl)); }');
      };
      const far = new THREE.Mesh(fg, farMat);
      far.receiveShadow = false;
      scene.add(far);


      // ---------- plants: Poly Haven grass_bermuda_01, weed_plant_02, shrub_03 (CC0), instanced where the survey shows them ----------
      const plantGeo = buf => {
        const dv = new DataView(buf); const nv = dv.getUint32(0, true), ni = dv.getUint32(4, true);
        let o = 8;
        const P = new Float32Array(buf.slice(o, o + nv * 12)); o += nv * 12;
        const Ni = new Int8Array(buf.slice(o, o + nv * 3)); o += nv * 3;
        const Nn = new Float32Array(nv * 3); for (let k = 0; k < nv * 3; k++) Nn[k] = Ni[k] / 127;
        const U = new Float32Array(buf.slice(o, o + nv * 8)); o += nv * 8;
        const I = nv < 65536 ? new Uint16Array(buf.slice(o, o + ni * 2)) : new Uint32Array(buf.slice(o, o + ni * 4));
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(P, 3));
        for (let k = 0; k < nv; k++) { Nn[k * 3] = 0; Nn[k * 3 + 1] = 1; Nn[k * 3 + 2] = 0; }  // lit like the ground: no dark backfaces
        g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
        g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
        g.setIndex(new THREE.BufferAttribute(I, 1));
        return g;
      };
      // ---------- Temple of Apollo on Temple Hill (v20): modelled at real size from the survey, see apollo_model.js ----------
      const AP = await addApollo(THREE, scene, { V, maxAniso, limeDiff, limeNor, detail, groundNor });
      const apg = AP.group; apg.position.set(48.4, 5.6, 11.7); apg.rotation.y = 1.054; scene.add(apg);
      // loose stone on the temple platform where the survey showed small lumps of stone (rock_07, half-bedded on the surveyed floor)
      if (rubGeoO && AP.rubble.length) {
        const ri = new THREE.InstancedMesh(rubGeoO, rubMatO, AP.rubble.length);
        const m4r = new THREE.Matrix4(), qr = new THREE.Quaternion(), er = new THREE.Euler(), pr = new THREE.Vector3(), sr3 = new THREE.Vector3();
        AP.rubble.forEach(([rx, ry, rz, rsz, rrot], k) => {
          er.set(Math.sin(k * 2.3) * 0.3, rrot, Math.cos(k * 1.9) * 0.3); qr.setFromEuler(er);
          sr3.set(rsz, rsz * (0.6 + 0.3 * Math.abs(Math.sin(k * 5.1))), rsz); pr.set(rx, ry - rsz * 0.25, rz);
          m4r.compose(pr, qr, sr3); ri.setMatrixAt(k, m4r);
        });
        ri.castShadow = true; ri.receiveShadow = true; apg.add(ri);
      }
      // the 30 m elevation model includes the temple and its hill top as a smooth bump: where the temple survey has ground,
      // the coarse terrain is kept just below the surveyed ground so it cannot show through it
      {
        const W = AP.walk, cA = Math.cos(1.054), sA = Math.sin(1.054); let moved = 0;
        for (let k = 0; k < fp.length / 3; k++) {
          const px = fp[k * 3] - 48.4, pz = fp[k * 3 + 2] - 11.7;
          const lx = px * cA - pz * sA, lz = px * sA + pz * cA;
          const j0 = Math.floor((lx - W.x0) / W.cell), i0 = Math.floor((lz - W.z0) / W.cell);
          if (i0 < -14 || j0 < -14 || i0 >= W.h + 14 || j0 >= W.w + 14) continue;
          let mn = Infinity;
          for (let i = Math.max(0, i0 - 14); i <= Math.min(W.h - 1, i0 + 14); i += 2) for (let j = Math.max(0, j0 - 14); j <= Math.min(W.w - 1, j0 + 14); j += 2) {
            const h = W.H[i * W.w + j]; if (h === h && h < mn) mn = h;
          }
          if (mn < Infinity && fp[k * 3 + 1] > mn + 5.6 - 0.3) { fp[k * 3 + 1] = mn + 5.6 - 0.3; moved++; }
        }
        if (moved) { fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); }
      }
      // ---------- Fountain of Peirene (v22): in its own room only; placed at the OpenStreetMap 'Pirene fountain' way,
      // its facade facing north 18 deg west (Robinson 2011: principal axis about 18 deg west of north)
      let PE = null; const PT = { x: 109.35, y: -3.2, z: -86.2, r: Math.PI / 2 - 0.035 };
      if (mode === 'peirene') {
        PE = await addPeirene(THREE, scene, { V, maxAniso, limeDiff, limeNor });
        PE.group.position.set(PT.x, PT.y, PT.z); PE.group.rotation.y = PT.r; scene.add(PE.group);
        // the 30 m elevation model cannot hold the sunken court: within 25 m of the surveyed area it is kept below the lowest
        // surveyed ground within 6 m, and over the next 15 m it eases back to the terrain model
        const E = PE.ext, cP = Math.cos(PT.r), sP = Math.sin(PT.r); let moved = 0;
        for (let k = 0; k < fp.length / 3; k++) {
          const px = fp[k * 3] - PT.x, pz = fp[k * 3 + 2] - PT.z, lx = px * cP - pz * sP, lz = px * sP + pz * cP;
          const j = Math.floor((lx - E.x0) / E.cell), i = Math.floor((lz - E.z0) / E.cell);
          if (i < 0 || j < 0 || i >= E.h || j >= E.w) continue;
          let e = 1e9; const d = E.D[i * E.w + j];
          for (let di = -6; di <= 6; di++) for (let dj = -6; dj <= 6; dj++) { const ii = i + di, jj = j + dj;
            if (ii >= 0 && jj >= 0 && ii < E.h && jj < E.w) e = Math.min(e, E.H[ii * E.w + jj]); }
          e += PT.y;
                    const t2 = Math.min(1, Math.max(0, (d - 25) / 15)), w2 = t2 * t2 * (3 - 2 * t2);
          fp[k * 3 + 1] = Math.min(fp[k * 3 + 1], e - 0.4) * (1 - w2) + fp[k * 3 + 1] * w2; moved++;
        }
        if (moved) { fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); }
      }
      const plantData = (() => {
        const a = new Float32Array(plantsBin), b = AP.plants;
        let pe = new Float32Array(0);
        if (PE) {   // Peirene's sparse plants (survey colour shows vegetation), from the model frame to the world
          const cr = Math.cos(PT.r), sr = Math.sin(PT.r), q = PE.plants; pe = new Float32Array(q.length);
          for (let k = 0; k < q.length; k += 7) { pe.set(q.subarray(k, k + 7), k); pe[k] = q[k] * cr + q[k + 2] * sr + PT.x; pe[k + 1] = q[k + 1] + PT.y; pe[k + 2] = -q[k] * sr + q[k + 2] * cr + PT.z; }
        }
        const c = new Float32Array(a.length + b.length + pe.length); c.set(a); c.set(b, a.length); c.set(pe, a.length + b.length); return c; })();
      const nP = plantData.length / 7;
      const kinds = [
        { geo: plantGeo(grassBin), tex: grassTex, base: 2.0, dry: new THREE.Color(0.93, 0.82, 0.58), green: new THREE.Color(0.70, 0.71, 0.56) },
        { geo: plantGeo(weedBin), tex: weedTex, base: 2.2, dry: new THREE.Color(0.78, 0.76, 0.60), green: new THREE.Color(0.62, 0.66, 0.50) },
        { geo: plantGeo(shrubBin), tex: shrubTex, base: 2.2, dry: new THREE.Color(1.35, 1.15, 0.7), green: new THREE.Color(1, 1, 0.85) }
      ];
      const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc3 = new THREE.Vector3(), ps3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      kinds.forEach((kd, kIdx) => {
        let cnt = 0; for (let k = 0; k < nP; k++) if (plantData[k * 7 + 5] === kIdx) cnt++;
        if (!cnt) return;
        kd.tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshStandardMaterial({ map: kd.tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.92, metalness: 0, fog: false });
        // December on site: mostly dry straw and grey-green; keep the texture's detail but take its hue from the instance colour
        mat.onBeforeCompile = s3 => { s3.fragmentShader = s3.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          diffuseColor.rgb = vec3(0.85 + 0.9 * dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)));`); };
        const im = new THREE.InstancedMesh(kd.geo, mat, cnt);
        const cc = new THREE.Color();
        let n2 = 0;
        for (let k = 0; k < nP; k++) {
          const o = k * 7; if (plantData[o + 5] !== kIdx) continue;
          const s3 = plantData[o + 4] * kd.base;
          qq.setFromAxisAngle(up, plantData[o + 3]);
          sc3.set(s3, s3 * (0.85 + 0.3 * ((k * 0.618) % 1)), s3);
          ps3.set(plantData[o], plantData[o + 1] - 0.01, plantData[o + 2]);
          m4.compose(ps3, qq, sc3); im.setMatrixAt(n2, m4);
          cc.copy(kd.green).lerp(kd.dry, plantData[o + 6]); im.setColorAt(n2, cc);
          n2++;
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.receiveShadow = false; im.castShadow = false;
        im.frustumCulled = false;
        scene.add(im);
      });

      // ---------- trees: the three trees the survey captures, at their surveyed place, crown width and height ----------
      // Poly Haven has no olive or Aleppo pine light enough for a phone, so each is built from a trunk and limbs plus
      // leaf cards cut from Poly Haven foliage (weed_plant_02 leaves, grass_bermuda_01 blades for pine needles).
      const leafMatOlive = new THREE.MeshStandardMaterial({ map: weedTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xa7b08c, fog: false });
      const leafMatPine = new THREE.MeshStandardMaterial({ map: grassTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85, color: 0x66763f, fog: false });
      const leafMatShrub = new THREE.MeshStandardMaterial({ map: weedTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0x8c9a6a, fog: false });
      const barkMat = new THREE.MeshStandardMaterial({ map: detail, color: 0x6b5a4a, roughness: 0.95, fog: false });
      for (const lm of [leafMatOlive, leafMatPine, leafMatShrub]) lm.onBeforeCompile = s6 => {
        s6.fragmentShader = s6.fragmentShader
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(mix(normal * (gl_FrontFacing ? 1.0 : -1.0), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.75)); nonPerturbedNormal = normal;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.28;');
      };
      let ts = 77; const trnd = () => ((ts = (ts * 16807) % 2147483647) / 2147483647);
      const card = new THREE.PlaneGeometry(1, 1); card.translate(0, 0.5, 0);
      const groundAt = (x, z) => { const j = Math.max(0, Math.min(W - 1, Math.floor((x - x0) / cell))), i = Math.max(0, Math.min(H - 1, Math.floor((z - z0) / cell))); return T[i * W + j] / 100; };
      const makeTree = (x, z, crownR, height, kind) => {
        const gy = groundAt(x, z);
        const grp = new THREE.Group(); grp.position.set(x, gy, z);
        const lean = (trnd() - 0.5) * (kind === 'pine' ? 0.25 : 0.12);
        const trunkH = kind === 'pine' ? height * 0.62 : kind === 'olive' ? height * 0.35 : height * 0.15;
        const tr = kind === "pine" ? 0.3 : kind === 'olive' ? 0.24 : 0.06;
        const tg = new THREE.CylinderGeometry(tr * 0.7, tr, trunkH, 9, 4); tg.translate(0, trunkH / 2, 0);
        const tp2 = tg.attributes.position; for (let k = 0; k < tp2.count; k++) { const yy = tp2.getY(k); tp2.setX(k, tp2.getX(k) + lean * yy + Math.sin(yy * 2.1) * 0.05); }
        tg.computeVertexNormals();
        const trunk = new THREE.Mesh(tg, barkMat); trunk.castShadow = true; grp.add(trunk);
        // limbs
        const nl = kind === 'pine' ? 9 : kind === 'olive' ? 5 : 0;
        const ends = [];
        const top = new THREE.Vector3(lean * trunkH, trunkH, 0);
        for (let l = 0; l < nl; l++) {
          const a = l / nl * Math.PI * 2 + trnd(); const len = crownR * (0.55 + 0.3 * trnd());
          const lg = new THREE.CylinderGeometry(tr * 0.25, tr * 0.45, len, 6); lg.translate(0, len / 2, 0);
          const lm = new THREE.Mesh(lg, barkMat);
          if (kind === 'pine') {
            // Aleppo pine: limbs leave the leaning trunk at different heights and climb steeply
            lm.position.set(lean * trunkH * (0.55 + 0.4 * l / nl), trunkH * (0.55 + 0.45 * l / nl), 0);
            lm.rotation.set(0, a, 0.45 + 0.45 * trnd(), 'YXZ');
          } else {
            lm.position.copy(top).add(new THREE.Vector3(0, -trunkH * 0.15 * trnd(), 0));
            lm.rotation.set(0, a, 0.9 + 0.35 * trnd(), 'YXZ');
          }
          lm.castShadow = true; grp.add(lm);
          lm.updateMatrix(); ends.push(new THREE.Vector3(0, len, 0).applyMatrix4(lm.matrix), new THREE.Vector3(0, len * 0.6, 0).applyMatrix4(lm.matrix));
        }
        // crown: leaf cards on clustered tufts inside the surveyed crown envelope
        const nCl = kind === 'pine' ? ends.length * 2 : kind === 'olive' ? 70 : 22;
        const per = kind === 'shrub' ? 22 : kind === 'pine' ? 70 : 30;
        const crownY0 = kind === 'pine' ? trunkH * 0.92 : kind === 'olive' ? trunkH * 0.8 : 0.1;
        const crownH = Math.max(0.6, height - crownY0);
        const mat = kind === 'pine' ? leafMatPine : kind === 'olive' ? leafMatOlive : leafMatShrub;
        const im = new THREE.InstancedMesh(card, mat, nCl * per);
        const cc = new THREE.Color(); let n3 = 0;
        for (let c = 0; c < nCl; c++) {
          const a = trnd() * Math.PI * 2, rr = crownR * Math.sqrt(trnd()) * 0.85;
          const pe = kind === 'pine' ? ends[c % ends.length] : null;
          const hy = kind === 'pine' ? Math.min(height - 0.6, pe.y + 0.35 + (trnd() - 0.3) * 0.6) : crownY0 + crownH * (0.2 + 0.7 * trnd()) * Math.sqrt(Math.max(0.05, 1 - (rr / crownR) ** 2));
          const cx = pe ? pe.x + (trnd() - 0.5) * 0.9 : Math.cos(a) * rr + lean * trunkH, cz = pe ? pe.z + (trnd() - 0.5) * 0.9 : Math.sin(a) * rr;
          const tuft = kind === 'pine' ? 1.5 + 0.7 * trnd() : 0.7 + 0.5 * trnd();
          for (let k = 0; k < per; k++) {
            const d = new THREE.Vector3(trnd() - 0.5, (trnd() - 0.5) * 0.6, trnd() - 0.5).multiplyScalar(tuft);
            qq.setFromEuler(new THREE.Euler((trnd() - 0.5) * 2.4, trnd() * 6.283, (trnd() - 0.5) * 2.4));
            const s4 = (kind === 'pine' ? 0.75 : 0.5) * (0.7 + 0.6 * trnd());
            ps3.set(cx + d.x, hy + d.y, cz + d.z); sc3.set(s4, s4, s4);
            m4.compose(ps3, qq, sc3); im.setMatrixAt(n3, m4);
            const sh = 0.75 + 0.35 * (hy / height) + 0.1 * trnd(); cc.setRGB(sh, sh, sh); im.setColorAt(n3, cc); n3++;
          }
        }
        im.castShadow = true; im.receiveShadow = false; grp.add(im);
        scene.add(grp);
      };
      makeTree(-6.7, -27.8, 4.6, 7.3, 'pine');    // north-east corner by the road: Aleppo pine (as in the photograph)
      makeTree(-5.5, 33.1, 2.8, 5.7, 'olive');    // west end, crown cut by the survey edge
      makeTree(12.4, 25.4, 1.3, 2.1, 'shrub');    // south-west slope: two evergreen shrubs
      makeTree(12.8, 28.1, 1.3, 2.0, 'shrub');

      // ---------- modern village round the site (Microsoft building footprints, ODbL; kept only where ESA WorldCover maps
      // built-up land). Each house stands on the ground under its corners, with a stone plinth down to the lowest corner,
      // white rendered walls with window and door openings, and a hipped terracotta roof at a real 25-degree pitch.
      {
        const wp = [], wn = [], wu = [], rp = [], rn = [], ru = [];
        const quad = (arrP, arrN, arrU, a, b, c, d, n, ua, ub, va, vb) => {
          arrP.push(...a, ...b, ...c, ...a, ...c, ...d);
          for (let k = 0; k < 6; k++) arrN.push(...n);
          arrU.push(ua, va, ub, va, ub, vb, ua, va, ub, vb, ua, vb);
        };
        const tri = (a, b, c, uvs) => {
          rp.push(...a, ...b, ...c);
          const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
          const l = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) rn.push(n[0] / l, n[1] / l, n[2] / l);
          ru.push(...uvs);
        };
        for (const [hx, gTop, gMin, hz, w, l, ang, hh] of houses) {
          const a = -ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
          const P2 = (lx, lz) => [hx + lx * ca + lz * sa, hz - lx * sa + lz * ca];
          const hw = w / 2, hl = l / 2;
          const cs = [P2(-hw, -hl), P2(hw, -hl), P2(hw, hl), P2(-hw, hl)];
          const yb = gMin - 0.4, y0 = gTop, y1 = gTop + hh;
          let uacc = 0;
          for (let e = 0; e < 4; e++) {
            const p = cs[e], q = cs[(e + 1) % 4];
            const ex = q[0] - p[0], ez = q[1] - p[1], el = Math.hypot(ex, ez);
            const n = [ez / el, 0, -ex / el];
            // v measured from the ground-floor level: below 0 is plinth
            quad(wp, wn, wu, [p[0], yb, p[1]], [q[0], yb, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], n, uacc, uacc + el, yb - y0, y1 - y0);
            uacc += el + 1.3;
          }
          // hipped roof, 25 degree pitch, 0.35 m eaves
          const ov = 0.35, rw = hw + ov, rl = hl + ov, longX = w >= l;
          const rh = Math.min(rw, rl) * Math.tan(25 * Math.PI / 180);
          const E = [P2(-rw, -rl), P2(rw, -rl), P2(rw, rl), P2(-rw, rl)].map(v => [v[0], y1, v[1]]);
          const ridge = longX ? [P2(-(rw - rl), 0), P2(rw - rl, 0)] : [P2(0, -(rl - rw)), P2(0, rl - rw)];
          const R0 = [ridge[0][0], y1 + rh, ridge[0][1]], R1 = [ridge[1][0], y1 + rh, ridge[1][1]];
          const tu = (v) => [v[0] * 1.6, v[2] * 1.6];
          if (longX) {
            tri(E[0], R0, R1, [0, 0, 0.5, 1, 1, 1]); tri(E[0], R1, E[1], [0, 0, 1, 1, 1, 0]);
            tri(E[2], R1, R0, [0, 0, 0.5, 1, 1, 1]); tri(E[2], R0, E[3], [0, 0, 1, 1, 1, 0]);
            tri(E[1], R1, E[2], [0, 0, 0.5, 1, 1, 0]); tri(E[3], R0, E[0], [0, 0, 0.5, 1, 1, 0]);
          } else {
            tri(E[1], R0, E[0], [0, 0, 0.5, 1, 1, 0]); tri(E[3], R1, E[2], [0, 0, 0.5, 1, 1, 0]);
            tri(E[0], R0, R1, [0, 0, 0.5, 1, 1, 1]); tri(E[0], R1, E[3], [0, 0, 1, 1, 1, 0]);
            tri(E[2], R1, R0, [0, 0, 0.5, 1, 1, 1]); tri(E[2], R0, E[1], [0, 0, 1, 1, 1, 0]);
          }
        }
        const wg = new THREE.BufferGeometry();
        wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2));
        const rg = new THREE.BufferGeometry();
        rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(rn, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2));
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.92, side: THREE.DoubleSide });
        wallMat.onBeforeCompile = s4 => {
          s4.vertexShader = s4.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHu;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvHu = uv;');
          s4.fragmentShader = s4.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHu;').replace('#include <map_fragment>', `
            float u = vHu.x, v = vHu.y;
            vec3 c = vec3(0.95, 0.93, 0.89);
            if (v < 0.0) c = vec3(0.62, 0.59, 0.54);                       // stone plinth down to the ground
            else {
              float fv = mod(v, 3.1), fu = mod(u, 3.4);
              bool win = fv > 0.95 && fv < 2.25 && fu > 1.15 && fu < 2.25;   // window openings with dark shutters/glass
              bool door = v < 2.2 && mod(u + 1.7, 10.2) > 4.6 && mod(u + 1.7, 10.2) < 5.6;
              if (door) c = vec3(0.30, 0.24, 0.18);
              else if (win) c = (fu < 1.25 || fu > 2.15 || fv < 1.05) ? vec3(0.80, 0.78, 0.74) : vec3(0.16, 0.17, 0.18);
              if (v > 0.0 && v < 0.12) c *= 0.85;
            }
            diffuseColor.rgb *= c;`);
        };
        roofDiff.wrapS = roofDiff.wrapT = THREE.RepeatWrapping; roofNor.wrapS = roofNor.wrapT = THREE.RepeatWrapping;
        const roofMat = new THREE.MeshStandardMaterial({ map: roofDiff, normalMap: roofNor, color: 0xc98a68, roughness: 0.85, side: THREE.DoubleSide });
        // roof tiles in world metres
        for (let k = 0; k < rp.length / 3; k++) { ru[k * 2] = rp[k * 3] / 2.2 + rp[k * 3 + 1] / 2.2; ru[k * 2 + 1] = rp[k * 3 + 2] / 2.2; }
        rg.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2));
        scene.add(new THREE.Mesh(wg, wallMat), new THREE.Mesh(rg, roofMat));
      }

      // ---------- olive groves on the plain (ESA WorldCover tree cover, planted in rows 7 m x 6 m) ----------
      {
        const od = new Float32Array(olivesBin), no = od.length / 5;
        if (no) {
          const crown = new THREE.IcosahedronGeometry(1, 1);
          const cpp = crown.attributes.position;
          for (let k = 0; k < cpp.count; k++) { const f = 0.8 + 0.4 * Math.abs(Math.sin(k * 12.9898) * 43758.5453 % 1); cpp.setXYZ(k, cpp.getX(k) * f * 2.3, cpp.getY(k) * f * 1.4 + 2.6, cpp.getZ(k) * f * 2.3); }
          crown.computeVertexNormals();
          const trunkG = new THREE.CylinderGeometry(0.16, 0.24, 2.0, 6); trunkG.translate(0, 1.0, 0);
          const crownMat = new THREE.MeshStandardMaterial({ color: 0x7c8463, roughness: 1, flatShading: false });
          const trunkMat2 = new THREE.MeshStandardMaterial({ color: 0x5d5246, roughness: 1 });
          const ci = new THREE.InstancedMesh(crown, crownMat, no), ti = new THREE.InstancedMesh(trunkG, trunkMat2, no);
          const cc2 = new THREE.Color();
          for (let k = 0; k < no; k++) {
            const o = k * 5; qq.setFromAxisAngle(up, od[o + 3]); const sk = od[o + 4];
            ps3.set(od[o], od[o + 1] - 0.1, od[o + 2]); sc3.set(sk, sk * (0.9 + 0.2 * ((k * 0.37) % 1)), sk);
            m4.compose(ps3, qq, sc3); ci.setMatrixAt(k, m4); ti.setMatrixAt(k, m4);
            const sh = 0.85 + 0.25 * ((k * 0.618) % 1); cc2.setRGB(sh, sh, sh * 0.95); ci.setColorAt(k, cc2);
          }
          scene.add(ci, ti);
        }
      }

      if (mode === 'peirene') {
        // ---------- Fountain of Peirene room: walk on the surveyed ground of the court ----------
        const cr = Math.cos(PT.r), sr = Math.sin(PT.r);
        const toW = (x, z) => ({ x: x * cr + z * sr + PT.x, z: -x * sr + z * cr + PT.z });
        const toL = (x, z) => { const px = x - PT.x, pz = z - PT.z; return { x: px * cr - pz * sr, z: px * sr + pz * cr }; };
        const W = PE.walk;
        const cell = (x, z) => { const l = toL(x, z); const j = Math.floor((l.x - W.x0) / W.cell), i = Math.floor((l.z - W.z0) / W.cell);
          if (i < 0 || j < 0 || i >= W.h || j >= W.w) return null; const h = W.H[i * W.w + j]; return Number.isNaN(h) ? null : h + PT.y; };
        const sp = toW(-1.5, -5.0), tg = toW(-1.5, 10.0), yawW = Math.atan2(-(tg.x - sp.x), -(tg.z - sp.z));
        const dN = toW(-14.12, 3.41), dA = toW(-6.0, -3.0);
        room.spawn = { x: sp.x, z: sp.z, yaw: yawW, pitch: 0.1 };
        room.doors = [
          { x: dN.x, z: dN.z, r: 1.4, lx: dN.x, lz: dN.z, label: "On to: the North Market", sub: "Corinth", to: "cor_northmkt" },
          { x: dA.x, z: dA.z, r: 1.3, lx: dA.x, lz: dA.z, label: "Back: Temple of Apollo", to: "cor_apollo" }
        ];
        room.spots = [{ x: sp.x, z: sp.z, r: 30, title: "Fountain of Peirene: Roman courtyard and arched spring chambers" }];
        room.defaultNote = "Fountain of Peirene, Ancient Corinth";
        room.plaque = {
          title: "Fountain of Peirene, Ancient Corinth",
          text: [
            "The principal fountain of ancient Corinth, fed by a spring under the terrace of the forum. Water gathered in reservoirs behind six arched chambers, from which it was drawn at the facade. In Roman times the front was rebuilt as a two-storey arcade, and the court in front was given a sunken basin; the three great apses were added in the 2nd century AD.",
            "It stood at the head of the Lechaion Road, beside the forum where St Paul was brought before the proconsul Gallio during his eighteen months in Corinth (Acts 18).",
            "Everything here follows a measured survey of the fountain as it is now: the facade, the court, the basin and the apses where they stand today."
          ],
          source: "Survey: CyArk dataset, Fountain of Peirene, model published by vashar (Sketchfab, CC BY 4.0), resampled for every surface. History: B.H. Hill, Corinth I.6, The Springs: Peirene, Sacred Spring, Glauke (ASCSA, 1964); B.A. Robinson, Histories of Peirene (ASCSA, 2011). Terrain: Terrarium/SRTM elevation (open data). Imagery: contains modified Copernicus Sentinel-2 data (13 Nov 2025). Acrocorinth surface: Walker & Marshall 2023, Pleiades point cloud, OpenTopography (CC BY 4.0). Temple of Apollo: survey by jamesherbst (CC BY 4.0). Village footprints: Microsoft Global ML Building Footprints and OpenStreetMap (ODbL). Wall stone: ambientCG Rock019 (CC0). Plants, textures and sky: Poly Haven (CC0)."
        };
        let curF = cell(sp.x, sp.z) ?? 0;
        room.walk = (x, z) => { const f = cell(x, z); if (f === null || Math.abs(f - curF) > 0.7) return false; curF = f; return true; };
        room.floorAt = (x, z) => { const f = cell(x, z); return f === null ? curF : f; };
        room.snap = (x, z) => { const f = cell(x, z); if (f !== null) curF = f; return curF; };
        room.reset = () => { curF = cell(sp.x, sp.z) ?? 0; };
        for (const d of room.doors) d.ly = (cell(d.x, d.z) ?? curF) + 2.35;
        for (const s of room.spots) s.y = (cell(s.x, s.z) ?? curF) + 2;
      }
      if (mode === 'apollo') {
        // ---------- Temple of Apollo room: walk on the modelled temple platform ----------
        const TX = 48.4, TY = 5.6, TZ = 11.7, cr = Math.cos(1.054), sr = Math.sin(1.054);
        const toW = (x, z) => ({ x: x * cr + z * sr + TX, z: -x * sr + z * cr + TZ });
        const toL = (x, z) => { const px = x - TX, pz = z - TZ; return { x: px * cr - pz * sr, z: px * sr + pz * cr }; };
        const W = AP.walk;
        const cell = (x, z) => { const l = toL(x, z); const j = Math.floor((l.x - W.x0) / W.cell), i = Math.floor((l.z - W.z0) / W.cell);
          if (i < 0 || j < 0 || i >= W.h || j >= W.w) return null; const h = W.H[i * W.w + j]; return Number.isNaN(h) ? null : h + TY; };
        const sp = toW(-10.0, 24.0), tg = toW(-20.0, 15.0), yawW = Math.atan2(-(tg.x - sp.x), -(tg.z - sp.z));
        const dP = toW(-18.4, 27.04), dM = toW(-6.0, 22.0);
        room.spawn = { x: sp.x, z: sp.z, yaw: yawW, pitch: 0.16 };
        room.doors = [
          { x: dP.x, z: dP.z, r: 1.5, lx: dP.x, lz: dP.z, label: "On to: Fountain of Peirene", sub: "Corinth", to: "cor_peirene" },
          { x: dM.x, z: dM.z, r: 1.3, lx: dM.x, lz: dM.z, label: "Back to the timeline", to: "menu" }
        ];
        room.spots = [{ x: sp.x, z: sp.z, r: 30, title: "Temple of Apollo: seven standing Doric columns, mid-6th century BC" }];
        room.defaultNote = "Temple of Apollo, Ancient Corinth";
        room.plaque = {
          title: "Temple of Apollo, Ancient Corinth",
          text: [
            "Built about 560-540 BC on the low hill above the agora, this was one of the oldest Doric temples in Greece: 6 by 15 columns on a stylobate about 21.5 m by 53.8 m. Each column is a single block of limestone, about 7.2 m high, once covered in fine white stucco.",
            "Seven columns still stand at the south-west corner, five carrying their architrave. When St Paul came to Corinth about AD 50 and stayed eighteen months (Acts 18), the temple stood over the Roman city; he was brought before the proconsul Gallio in the forum just below.",
            "Everything here follows a measured survey of the temple as it is now: the columns, steps, stylobate and ground where they stand today, at their real size."
          ],
          source: "Survey: Temple of Apollo, Corinth, by jamesherbst (Sketchfab, CC BY 4.0), used to measure and place every part. Dimensions: W.B. Dinsmoor, The Architecture of Ancient Greece; C.A. Pfaff, Corinth XX (ASCSA, 2003); interaxials after Andrikou (2007). Terrain: Terrarium/SRTM elevation (open data). Imagery: contains modified Copernicus Sentinel-2 data (13 Nov 2025). Acrocorinth surface: Walker & Marshall 2023, Pleiades point cloud, OpenTopography (CC BY 4.0). Village footprints: Microsoft Global ML Building Footprints and OpenStreetMap (ODbL). Land cover: ESA WorldCover 2021 v200 (CC BY 4.0). Stone: ambientCG Rock019 (CC0); Poly Haven worn_rock_natural_01, rocks_ground_02, rock_07 (CC0). Plants, textures and sky: Poly Haven (CC0)."
        };
        let curF = cell(sp.x, sp.z) ?? 6;
        room.walk = (x, z) => { const f = cell(x, z); if (f === null || Math.abs(f - curF) > 0.7) return false; curF = f; return true; };
        room.floorAt = (x, z) => { const f = cell(x, z); return f === null ? curF : f; };
        room.snap = (x, z) => { const f = cell(x, z); if (f !== null) curF = f; return curF; };
        room.reset = () => { curF = cell(sp.x, sp.z) ?? 6; };
        for (const d of room.doors) d.ly = (cell(d.x, d.z) ?? curF) + 2.35;
        for (const s of room.spots) s.y = (cell(s.x, s.z) ?? curF) + 2;
      }
      return room;
    }
  };
}
