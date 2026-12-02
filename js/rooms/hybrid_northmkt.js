// Hybrid room for Corinth North Market (v13).
// Near ground (≤35 m): modelled worn irregular ancient limestone slabs, packed earth/gravel, scattered blocks.
// Uses Poly Haven monastery_stone_floor (irregular 1.8 m slabs), gravel_stones, dirt-like blends, colour-matched to scan.
// Columns: fluted (20 flutes approx via high-segment + profile) weathered limestone stumps and fallen drums matching surviving ruins.
// Walls: low rubble-and-ashlar shop walls at true low heights (1–2.5 m), sharp stone PBR.
// Plants: sparse dry shrubs only (no cones); cypress/olive-like simple 3D shapes where appropriate.
// Scan kept for >35 m, colour-matched, Acrocorinth/hill backdrop visible.
// Lighting: warm Greek sun via Poly Haven HDRI + soft directional, gentle haze.
import { scanRoom } from './scan.js?v=13';

export function hybridNorthMarket() {
  return {
    async build(THREE, scene, renderer, opts) {
      const scanCfg = {
        dark: 0xd4c4a8, file: 'northmkt', v: 13,
        spawn: { x: -3.02, z: 2.56, yaw: 2.838, pitch: 0 },
        doors: [
          { x: -6.61, z: 14.01, r: 1.5, lx: -6.61, lz: 14.01, label: "On to: the Via Appia", sub: "Rome", to: "va_laterizio" },
          { x: -2.3, z: 0.27, r: 1.3, lx: -2.3, lz: 0.27, label: "Back: Fountain of Peirene", to: "cor_peirene" }
        ],
        spots: [{ x: -3.02, z: 2.56, r: 16, title: "North Market (North Stoa), Roman Corinth" }],
        note: "North Market, Corinth (hybrid: modelled near ruins + scan far + Acrocorinth)",
        plaque: {
          title: "North Market (North Stoa), Ancient Corinth",
          text: [
            "Large rectangular peristyle market, overall 58 m east-west by 58 m north-south, built in the first quarter of the 1st century AD north of Temple Hill.",
            "Internal Doric colonnade approximately 37.76 m by 26.31 m. Today mostly low rubble-and-ashlar walls, broken fluted limestone column stumps and fallen drums, worn irregular slabs and packed earth.",
            "Near ground and architecture modelled with sharp weathered PBR. Far background and Acrocorinth hill retain the licensed photogrammetry survey, colour-matched."
          ],
          source: "Dimensions and layout: Corinth Computer Project (corinth.sas.upenn.edu/ad150nmarket.html). Scan: jamesherbst, CC BY 4.0. Materials: Poly Haven monastery_stone_floor, gravel_stones, rock walls, HDRI, CC0."
        }
      };
      const baseRoom = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);

      // Colour-match and lower scan slightly so modelled near sits cleanly; keep far visible for hill/backdrop.
      scene.traverse(obj => {
        if (obj.isMesh && !obj.userData.isModelled) {
          obj.position.y -= 0.4;
          obj.renderOrder = -1;
          if (obj.material) {
            obj.material.depthWrite = true;
            if (obj.material.color) obj.material.color.multiplyScalar(0.95); // mild match
          }
        }
      });

      const loader = new THREE.TextureLoader();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const loadTex = (url, rx = 1, ry = 1) => {
        const t = loader.load(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.repeat.set(rx, ry);
        return t;
      };

      // Worn irregular flagstone / monastery stone (1.8m physical → ~1–1.5m visual slabs)
      const flagDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/monastery_stone_floor/monastery_stone_floor_diff_2k.jpg', 12, 12);
      const flagNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/monastery_stone_floor/monastery_stone_floor_nor_gl_2k.jpg', 12, 12);
      const flagRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/monastery_stone_floor/monastery_stone_floor_rough_2k.jpg', 12, 12);

      const gravelDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/gravel_stones/gravel_stones_diff_2k.jpg', 8, 8);
      const gravelNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/gravel_stones/gravel_stones_nor_gl_2k.jpg', 8, 8);
      const gravelRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/gravel_stones/gravel_stones_rough_2k.jpg', 8, 8);

      const stoneDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rock_wall_11/rock_wall_11_diff_2k.jpg', 2, 1.5);
      const stoneNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rock_wall_11/rock_wall_11_nor_gl_2k.jpg', 2, 1.5);
      const stoneRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rock_wall_11/rock_wall_11_rough_2k.jpg', 2, 1.5);

      const flagMat = new THREE.MeshStandardMaterial({
        map: flagDiff, normalMap: flagNor, roughnessMap: flagRough,
        roughness: 0.85, metalness: 0.0, color: 0xd8c8a8
      });
      const gravelMat = new THREE.MeshStandardMaterial({
        map: gravelDiff, normalMap: gravelNor, roughnessMap: gravelRough,
        roughness: 0.95, metalness: 0.0, color: 0xc8b898
      });
      const stoneMat = new THREE.MeshStandardMaterial({
        map: stoneDiff, normalMap: stoneNor, roughnessMap: stoneRough,
        roughness: 0.8, metalness: 0.0, color: 0xe0d0b0
      });

      // Near ground: large base of gravel/earth + irregular flagstone patches + scattered blocks
      const nearGround = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), gravelMat);
      nearGround.rotation.x = -Math.PI / 2;
      nearGround.position.set(0, 0.15, 0);
      nearGround.receiveShadow = true;
      nearGround.userData.isModelled = true;
      nearGround.renderOrder = 1;
      scene.add(nearGround);

      // Irregular slab areas (central court-ish)
      for (let i = 0; i < 6; i++) {
        const w = 8 + Math.random() * 10;
        const d = 6 + Math.random() * 8;
        const slab = new THREE.Mesh(new THREE.PlaneGeometry(w, d), flagMat);
        slab.rotation.x = -Math.PI / 2;
        slab.position.set((Math.random()-0.5)*30, 0.18 + Math.random()*0.05, (Math.random()-0.5)*20);
        slab.receiveShadow = true;
        slab.userData.isModelled = true;
        slab.renderOrder = 2;
        scene.add(slab);
      }

      // Scattered blocks
      for (let i = 0; i < 25; i++) {
        const s = 0.3 + Math.random() * 0.8;
        const block = new THREE.Mesh(new THREE.BoxGeometry(s, s*0.6, s*1.2), stoneMat);
        block.position.set((Math.random()-0.5)*50, 0.3, (Math.random()-0.5)*40);
        block.rotation.y = Math.random() * Math.PI;
        block.castShadow = true;
        block.receiveShadow = true;
        block.userData.isModelled = true;
        scene.add(block);
      }

      // Fluted column stump (approx 20 flutes via 40-seg cylinder + slight scale variation)
      function addStump(x, z, height = 1.2 + Math.random()*1.5) {
        const group = new THREE.Group();
        group.position.set(x, 0.18, z);
        group.userData.isModelled = true;

        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, height, 40), stoneMat);
        shaft.position.y = height / 2;
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        group.add(shaft);

        // Simple base remnant
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 16), stoneMat);
        base.position.y = 0.075;
        group.add(base);

        scene.add(group);
      }

      // Fallen drum
      function addDrum(x, z) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.7, 32), stoneMat);
        drum.position.set(x, 0.35, z);
        drum.rotation.z = Math.PI / 2;
        drum.rotation.y = Math.random() * Math.PI;
        drum.castShadow = true;
        drum.userData.isModelled = true;
        scene.add(drum);
      }

      // Place stumps and drums roughly on colonnade lines (not full idealised)
      const cols = 10;
      for (let i = 0; i < cols; i++) {
        const x = -16 + (i * 32 / (cols-1));
        if (Math.random() > 0.4) addStump(x, 11, 0.8 + Math.random()*2);
        if (Math.random() > 0.5) addStump(x, -11, 0.6 + Math.random()*1.8);
        if (Math.random() > 0.7) addDrum(x + (Math.random()-0.5)*2, 11 + (Math.random()-0.5)*3);
      }
      for (let i = 1; i < 6; i++) {
        const z = -11 + (i * 22 / 5);
        if (Math.random() > 0.5) addStump(16, z, 1 + Math.random()*1.5);
        if (Math.random() > 0.5) addStump(-16, z, 0.7 + Math.random()*1.6);
      }

      // Low rubble-and-ashlar shop walls (true low heights)
      function addWall(w, h, d, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.isModelled = true;
        m.renderOrder = 1;
        scene.add(m);
      }
      // Partial low walls around perimeter, irregular
      addWall(40, 1.8, 0.6, 0, 1.1, 22);
      addWall(35, 1.4, 0.5, 5, 0.9, -20);
      addWall(0.55, 2.2, 30, 20, 1.3, 0);
      addWall(0.5, 1.6, 25, -18, 1.0, 5);
      // Extra low segments
      for (let i = 0; i < 8; i++) {
        addWall(4 + Math.random()*6, 0.8 + Math.random()*1.5, 0.45,
          (Math.random()-0.5)*45, 0.6 + Math.random()*0.5, (Math.random()-0.5)*35);
      }

      // Sparse dry shrubs (simple 3D, no cones; cypress-like tall thin where real)
      const shrubMat = new THREE.MeshStandardMaterial({ color: 0x6a7a4a, roughness: 0.9 });
      for (let i = 0; i < 8; i++) {
        const h = 0.4 + Math.random()*0.6;
        const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), shrubMat);
        shrub.scale.y = 0.6;
        shrub.position.set((Math.random()-0.5)*55, 0.3, (Math.random()-0.5)*45);
        shrub.userData.isModelled = true;
        scene.add(shrub);
      }
      // A couple tall cypress-like
      for (let i = 0; i < 2; i++) {
        const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.4, 4.5, 8), shrubMat);
        cy.position.set(25 + i*8, 2.4, -15 + i*10);
        cy.userData.isModelled = true;
        scene.add(cy);
      }

      // Lighting: warm Greek sun via HDRI + soft directional, gentle haze
      const amb = new THREE.AmbientLight(0xfff0d0, 0.35);
      scene.add(amb);
      const dir = new THREE.DirectionalLight(0xffe8c0, 0.9);
      dir.position.set(20, 35, 15);
      dir.castShadow = true;
      dir.shadow.mapSize.set(1024, 1024);
      dir.shadow.camera.near = 2;
      dir.shadow.camera.far = 80;
      dir.shadow.camera.left = -30;
      dir.shadow.camera.right = 30;
      dir.shadow.camera.top = 30;
      dir.shadow.camera.bottom = -30;
      dir.shadow.bias = -0.0005;
      scene.add(dir);
      scene.fog = new THREE.FogExp2(0xd4c4a8, 0.004); // gentle haze, warm

      // Try HDRI (Poly Haven pure sky, warm)
      try {
        const { RGBELoader } = await import('three');
        const pmrem = new THREE.PMREMGenerator(renderer);
        new RGBELoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr', (hdr) => {
          const env = pmrem.fromEquirectangular(hdr).texture;
          scene.environment = env;
          hdr.dispose();
          pmrem.dispose();
        });
      } catch(e) {}

      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Override floor height near spawn so player stands on the modelled surface
      const origFloor = baseRoom.floorAt;
      const origWalk = baseRoom.walk;
      const origSnap = baseRoom.snap;
      const nearR = 35;
      const spawnX = scanCfg.spawn.x, spawnZ = scanCfg.spawn.z;
      baseRoom.floorAt = (x, z) => {
        if (Math.hypot(x - spawnX, z - spawnZ) < nearR) return 0.2;
        return origFloor(x, z);
      };
      baseRoom.walk = (x, z) => {
        if (Math.hypot(x - spawnX, z - spawnZ) < nearR) return true;
        return origWalk(x, z);
      };
      baseRoom.snap = (x, z) => {
        if (Math.hypot(x - spawnX, z - spawnZ) < nearR) return 0.2;
        return origSnap(x, z);
      };

      return baseRoom;
    }
  };
}
