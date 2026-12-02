// Hybrid room for Corinth North Market: scan for far background only.
// Near ground, court, colonnade, shops rebuilt as real geometry from published plans (58x58m overall, internal Doric colonnade 37.76x26.31m).
// Sharp tiling PBR (Poly Haven CC0 2k marble tiles and stone), real-time shadows, fog, plants.
import { scanRoom } from './scan.js?v=10';

export function hybridNorthMarket() {
  return {
    async build(THREE, scene, renderer, opts) {
      const scanCfg = {
        dark: 0xc5ced6, file: 'northmkt', v: 10,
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
            "Near ground, marble court, columns and shop walls are modelled geometry with sharp tiling PBR materials (albedo, normal, roughness). Far background retains the licensed photogrammetry survey."
          ],
          source: "Dimensions and layout: Corinth Computer Project (corinth.sas.upenn.edu/ad150nmarket.html). Scan: jamesherbst, CC BY 4.0. Materials: Poly Haven marble_tiles and stone_wall, CC0."
        }
      };
      const baseRoom = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);

      // Modelled geometry covers near ground and structures; scan remains for far background

      const loader = new THREE.TextureLoader();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const loadTex = (url, repeatX=1, repeatY=1) => {
        const t = loader.load(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        t.repeat.set(repeatX, repeatY);
        return t;
      };

      // Marble tiles for central court (CC0 Poly Haven)
      const marbleDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_diff_2k.jpg', 19, 13);
      const marbleNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_nor_gl_2k.jpg', 19, 13);
      const marbleRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_rough_2k.jpg', 19, 13);
      const marbleAO = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_tiles/marble_tiles_ao_2k.jpg', 19, 13);

      // Stone for walls/colonnade
      const stoneDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_diff_2k.jpg', 6, 3);
      const stoneNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_nor_gl_2k.jpg', 6, 3);
      const stoneRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_rough_2k.jpg', 6, 3);

      const marbleMat = new THREE.MeshStandardMaterial({
        map: marbleDiff, normalMap: marbleNor, roughnessMap: marbleRough, aoMap: marbleAO,
        roughness: 0.45, metalness: 0.05, aoMapIntensity: 0.8
      });
      const stoneMat = new THREE.MeshStandardMaterial({
        map: stoneDiff, normalMap: stoneNor, roughnessMap: stoneRough,
        roughness: 0.75, metalness: 0.0
      });

      // Central marble court: 37.76 x 26.31 m
      const court = new THREE.Mesh(new THREE.PlaneGeometry(37.76, 26.31), marbleMat);
      court.rotation.x = -Math.PI / 2;
      court.position.set(0, 0.05, 0);
      court.receiveShadow = true;
      scene.add(court);

      // Surrounding ground plane for near area
      const groundMat = new THREE.MeshStandardMaterial({
        map: loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_diff_2k.jpg', 20, 20),
        normalMap: loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_nor_gl_2k.jpg', 20, 20),
        roughnessMap: loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_rough_2k.jpg', 20, 20),
        roughness: 0.85, metalness: 0.0
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70, 16, 16), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0.01;
      ground.receiveShadow = true;
      scene.add(ground);

      // Doric columns around the court
      const colGeo = new THREE.CylinderGeometry(0.42, 0.48, 5.8, 12);
      const colBase = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 8);
      function addColumn(x, z) {
        const col = new THREE.Mesh(colGeo, stoneMat);
        col.position.set(x, 3.1, z);
        col.castShadow = true;
        col.receiveShadow = true;
        scene.add(col);
        const base = new THREE.Mesh(colBase, stoneMat);
        base.position.set(x, 0.15, z);
        base.castShadow = true;
        scene.add(base);
      }
      for (let i = 0; i <= 12; i++) {
        const x = -18.88 + (i * 37.76 / 12);
        addColumn(x, 13.155);
        addColumn(x, -13.155);
      }
      for (let i = 1; i <= 7; i++) {
        const z = -13.155 + (i * 26.31 / 8);
        addColumn(18.88, z);
        addColumn(-18.88, z);
      }

      // Shop walls outer perimeter ~58m
      const wallH = 5.2;
      const wallT = 0.5;
      const nWall = new THREE.Mesh(new THREE.BoxGeometry(58, wallH, wallT), stoneMat);
      nWall.position.set(0, wallH/2, 29);
      nWall.castShadow = true;
      scene.add(nWall);
      const sWall = new THREE.Mesh(new THREE.BoxGeometry(58, wallH, wallT), stoneMat);
      sWall.position.set(0, wallH/2, -29);
      sWall.castShadow = true;
      scene.add(sWall);
      const eWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 50), stoneMat);
      eWall.position.set(29, wallH/2, 0);
      eWall.castShadow = true;
      scene.add(eWall);
      const wWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 50), stoneMat);
      wWall.position.set(-29, wallH/2, 0);
      wWall.castShadow = true;
      scene.add(wWall);

      // Lighting
      const amb = new THREE.AmbientLight(0xb8c4d0, 0.5);
      scene.add(amb);
      const dir = new THREE.DirectionalLight(0xfff8ee, 1.15);
      dir.position.set(20, 30, 15);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.camera.near = 1;
      dir.shadow.camera.far = 90;
      dir.shadow.camera.left = -35;
      dir.shadow.camera.right = 35;
      dir.shadow.camera.top = 35;
      dir.shadow.camera.bottom = -35;
      dir.shadow.bias = -0.0005;
      scene.add(dir);
      scene.fog = new THREE.FogExp2(0xc5ced6, 0.008);

      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Plants
      const plantMat = new THREE.MeshStandardMaterial({ color: 0x3d5a32, roughness: 0.85 });
      for (let i = 0; i < 12; i++) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), plantMat);
        stem.position.set((Math.random()-0.5)*50, 0.6, (Math.random()-0.5)*50);
        stem.castShadow = true;
        scene.add(stem);
        const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), plantMat);
        leaves.position.y = 1.0;
        leaves.scale.set(1, 0.6, 1);
        stem.add(leaves);
      }

      return baseRoom;
    }
  };
}
