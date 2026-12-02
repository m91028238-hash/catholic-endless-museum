// Hybrid room for Corinth North Market (v11).
// Near ground (30m+ around player) is modelled court/paving with sharp Poly Haven PBR.
// Scan is lowered so it sits below/behind the modelled geometry and never pokes through in the foreground.
// Columns are Doric (fluted shaft approximation, echinus + abacus capital, base) in light limestone/stucco.
import { scanRoom } from './scan.js?v=12';

export function hybridNorthMarket() {
  return {
    async build(THREE, scene, renderer, opts) {
      const scanCfg = {
        dark: 0xc5ced6, file: 'northmkt', v: 12,
        spawn: { x: -3.02, z: 2.56, yaw: 2.838, pitch: 0 },
        doors: [
          { x: -6.61, z: 14.01, r: 1.5, lx: -6.61, lz: 14.01, label: "On to: the Via Appia", sub: "Rome", to: "va_laterizio" },
          { x: -2.3, z: 0.27, r: 1.3, lx: -2.3, lz: 0.27, label: "Back: Fountain of Peirene", to: "cor_peirene" }
        ],
        spots: [{ x: -3.02, z: 2.56, r: 16, title: "North Market (North Stoa), Roman Corinth" }],
        note: "North Market, Corinth (hybrid: modelled near + scan far)",
        plaque: {
          title: "North Market (North Stoa), Ancient Corinth",
          text: [
            "Large rectangular peristyle market, overall 58 m east-west by 58 m north-south, built in the first quarter of the 1st century AD north of Temple Hill.",
            "Internal Doric colonnade approximately 37.76 m by 26.31 m; central court open to the air, paved with marble slabs. Originally about 50 rooms; second story on the south side. Entrances from east and west.",
            "Near ground and architecture are modelled geometry with sharp tiling PBR materials. Far background retains the licensed photogrammetry survey, kept below the modelled surface."
          ],
          source: "Dimensions and layout: Corinth Computer Project (corinth.sas.upenn.edu/ad150nmarket.html). Scan: jamesherbst, CC BY 4.0. Materials: Poly Haven marble_tiles, white_stucco, stone_floor, CC0."
        }
      };
      const baseRoom = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);

      // Lower the entire scan so modelled ground and structures sit on top / in front.
      // Also lower the parent group if present.
      scene.traverse(obj => {
        if (obj.isMesh && !obj.userData.isModelled) {
          obj.position.y -= 2.5;
          obj.renderOrder = -10;
          if (obj.material) {
            obj.material.depthWrite = false;
          }
        }
      });
      // Better: hide scan meshes that are too high after lower, or just rely on depth.
      // Force scan behind by setting their material to not write depth near player.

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

      const stuccoDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/white_stucco/white_stucco_diff_2k.jpg', 4, 2);
      const stuccoNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/white_stucco/white_stucco_nor_gl_2k.jpg', 4, 2);
      const stuccoRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/white_stucco/white_stucco_rough_2k.jpg', 4, 2);

      const marbleDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_diff_2k.jpg', 18, 12);
      const marbleNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_nor_gl_2k.jpg', 18, 12);
      const marbleRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_rough_2k.jpg', 18, 12);

      const paveDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_diff_2k.jpg', 16, 16);
      const paveNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_nor_gl_2k.jpg', 16, 16);
      const paveRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_rough_2k.jpg', 16, 16);

      const stuccoMat = new THREE.MeshStandardMaterial({
        map: stuccoDiff, normalMap: stuccoNor, roughnessMap: stuccoRough,
        roughness: 0.7, metalness: 0.0, color: 0xf2eadc
      });
      const marbleMat = new THREE.MeshStandardMaterial({
        map: marbleDiff, normalMap: marbleNor, roughnessMap: marbleRough,
        roughness: 0.4, metalness: 0.05
      });
      const paveMat = new THREE.MeshStandardMaterial({
        map: paveDiff, normalMap: paveNor, roughnessMap: paveRough,
        roughness: 0.8, metalness: 0.0
      });

      const nearGround = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), paveMat);
      nearGround.rotation.x = -Math.PI / 2;
      nearGround.position.set(0, 0.22, 0);
      nearGround.receiveShadow = true;
      nearGround.userData.isModelled = true;
      nearGround.renderOrder = 1;
      scene.add(nearGround);

      const court = new THREE.Mesh(new THREE.PlaneGeometry(37.76, 26.31), marbleMat);
      court.rotation.x = -Math.PI / 2;
      court.position.set(0, 0.25, 0);
      court.receiveShadow = true;
      court.userData.isModelled = true;
      court.renderOrder = 2;
      scene.add(court);

      function addDoricColumn(x, z) {
        const group = new THREE.Group();
        group.position.set(x, 0.25, z);
        group.userData.isModelled = true;

        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 1.1), stuccoMat);
        plinth.position.y = 0.125;
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        group.add(plinth);
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 8, 16), stuccoMat);
        torus.rotation.x = Math.PI / 2;
        torus.position.y = 0.28;
        group.add(torus);

        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.6, 32), stuccoMat);
        shaft.position.y = 3.3;
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        group.add(shaft);

        const echinus = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), stuccoMat);
        echinus.position.y = 6.15;
        echinus.scale.y = 0.55;
        group.add(echinus);
        const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 1.05), stuccoMat);
        abacus.position.y = 6.45;
        abacus.castShadow = true;
        group.add(abacus);

        scene.add(group);
      }

      for (let i = 0; i <= 12; i++) {
        const x = -18.88 + (i * 37.76 / 12);
        addDoricColumn(x, 13.155);
        addDoricColumn(x, -13.155);
      }
      for (let i = 1; i < 8; i++) {
        const z = -13.155 + (i * 26.31 / 8);
        addDoricColumn(18.88, z);
        addDoricColumn(-18.88, z);
      }

      const wallH = 5.0;
      const wallT = 0.45;
      function addWall(w, h, d, x, y, z) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stuccoMat);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.isModelled = true;
        m.renderOrder = 1;
        scene.add(m);
      }
      addWall(58, wallH, wallT, 0, wallH / 2 + 0.25, 29);
      addWall(58, wallH, wallT, 0, wallH / 2 + 0.25, -29);
      addWall(wallT, wallH, 52, 29, wallH / 2 + 0.25, 0);
      addWall(wallT, wallH, 52, -29, wallH / 2 + 0.25, 0);

      const amb = new THREE.AmbientLight(0xc5d0dc, 0.55);
      scene.add(amb);
      const dir = new THREE.DirectionalLight(0xfff6e8, 1.2);
      dir.position.set(18, 28, 12);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.camera.near = 1;
      dir.shadow.camera.far = 100;
      dir.shadow.camera.left = -40;
      dir.shadow.camera.right = 40;
      dir.shadow.camera.top = 40;
      dir.shadow.camera.bottom = -40;
      dir.shadow.bias = -0.0004;
      scene.add(dir);
      scene.fog = new THREE.FogExp2(0xc5ced6, 0.007);

      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const plantMat = new THREE.MeshStandardMaterial({ color: 0x4a6a3c, roughness: 0.9 });
      for (let i = 0; i < 10; i++) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 1.4, 6), plantMat);
        stem.position.set((Math.random() - 0.5) * 55, 0.9, (Math.random() - 0.5) * 55);
        stem.castShadow = true;
        stem.userData.isModelled = true;
        scene.add(stem);
        const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 8), plantMat);
        leaves.position.y = 1.1;
        stem.add(leaves);
      }

      // Override floor height near spawn so player stands on the modelled court
      const origFloor = baseRoom.floorAt;
      const origWalk = baseRoom.walk;
      const GROUND_Y = 0.25;
      const NEAR = 35;
      baseRoom.floorAt = (x, z) => {
        const dx = x - scanCfg.spawn.x, dz = z - scanCfg.spawn.z;
        if (dx*dx + dz*dz < NEAR*NEAR) return GROUND_Y;
        return origFloor(x, z);
      };
      baseRoom.walk = (x, z) => {
        const dx = x - scanCfg.spawn.x, dz = z - scanCfg.spawn.z;
        if (dx*dx + dz*dz < NEAR*NEAR) return true;
        return origWalk(x, z);
      };
      baseRoom.snap = (x, z) => baseRoom.floorAt(x, z);

      return baseRoom;
    }
  };
}
