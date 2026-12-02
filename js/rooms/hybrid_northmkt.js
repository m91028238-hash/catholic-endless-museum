// Hybrid room for Corinth North Market: scan for far background, real geometry + PBR for near ground/buildings.
import { scanRoom } from './scan.js?v=9';

export function hybridNorthMarket() {
  return {
    async build(THREE, scene, renderer, opts) {
      const scanCfg = {
        dark: 0xc5ced6, file: 'northmkt', v: 9,
        spawn: { x: -3.02, z: 2.56, yaw: 2.838, pitch: 0 },
        doors: [
          { x: -6.61, z: 14.01, r: 1.5, lx: -6.61, lz: 14.01, label: "On to: the Via Appia", sub: "Rome", to: "va_laterizio" },
          { x: -2.3, z: 0.27, r: 1.3, lx: -2.3, lz: 0.27, label: "Back: Fountain of Peirene", to: "cor_peirene" }
        ],
        spots: [{ x: -3.02, z: 2.56, r: 16, title: "North Market (North Stoa), Roman Corinth" }],
        note: "North Market, Corinth (hybrid: scan background + modelled near geometry)",
        plaque: {
          title: "North Market (North Stoa), Ancient Corinth",
          text: [
            "A large rectangular peristyle market, overall 58 m east-west by 58 m north-south, built in the first quarter of the 1st century AD north of Temple Hill.",
            "Internal Doric colonnade approximately 37.76 m by 26.31 m; central court open to the air, paved with marble slabs. Originally about 50 rooms; second story on the south side.",
            "Near ground, colonnade and shop walls are modelled geometry with sharp tiling PBR materials. Far background retains the licensed photogrammetry survey."
          ],
          source: "Dimensions: Corinth Computer Project (corinth.sas.upenn.edu). Scan: jamesherbst, CC BY 4.0. Materials: Poly Haven stone floor and stone wall, CC0."
        }
      };
      const baseRoom = await scanRoom(scanCfg).build(THREE, scene, renderer, opts);

      const loader = new THREE.TextureLoader();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const loadTex = (url) => {
        const t = loader.load(url);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.magFilter = THREE.LinearFilter;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
        return t;
      };
      const floorDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_diff_2k.jpg');
      const floorNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_nor_gl_2k.jpg');
      const floorRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_floor/stone_floor_rough_2k.jpg');
      floorDiff.repeat.set(12, 12);
      floorNor.repeat.set(12, 12);
      floorRough.repeat.set(12, 12);

      const wallDiff = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_diff_2k.jpg');
      const wallNor = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_nor_gl_2k.jpg');
      const wallRough = loadTex('https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/stone_wall/stone_wall_rough_2k.jpg');
      wallDiff.repeat.set(4, 2);
      wallNor.repeat.set(4, 2);
      wallRough.repeat.set(4, 2);

      const floorMat = new THREE.MeshStandardMaterial({
        map: floorDiff, normalMap: floorNor, roughnessMap: floorRough,
        roughness: 0.8, metalness: 0.0
      });
      const wallMat = new THREE.MeshStandardMaterial({
        map: wallDiff, normalMap: wallNor, roughnessMap: wallRough,
        roughness: 0.7, metalness: 0.0
      });

      const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 32, 32), floorMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0.02;
      ground.receiveShadow = true;
      scene.add(ground);

      const colGeo = new THREE.CylinderGeometry(0.45, 0.5, 6.5, 16);
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const r = 16;
        const col = new THREE.Mesh(colGeo, wallMat);
        col.position.set(Math.cos(angle) * r, 3.25, Math.sin(angle) * r);
        col.castShadow = true;
        col.receiveShadow = true;
        scene.add(col);
      }
      const wallGeo = new THREE.BoxGeometry(40, 5.5, 0.6);
      const w1 = new THREE.Mesh(wallGeo, wallMat);
      w1.position.set(0, 2.75, 20);
      scene.add(w1);
      const w2 = new THREE.Mesh(wallGeo, wallMat);
      w2.position.set(0, 2.75, -20);
      scene.add(w2);
      const sideGeo = new THREE.BoxGeometry(0.6, 5.5, 40);
      const w3 = new THREE.Mesh(sideGeo, wallMat);
      w3.position.set(20, 2.75, 0);
      scene.add(w3);
      const w4 = new THREE.Mesh(sideGeo, wallMat);
      w4.position.set(-20, 2.75, 0);
      scene.add(w4);

      const amb = new THREE.AmbientLight(0xb0c0d0, 0.45);
      scene.add(amb);
      const dir = new THREE.DirectionalLight(0xfff5e6, 1.1);
      dir.position.set(15, 25, 10);
      dir.castShadow = true;
      dir.shadow.mapSize.set(2048, 2048);
      dir.shadow.camera.near = 0.5;
      dir.shadow.camera.far = 80;
      dir.shadow.camera.left = -40;
      dir.shadow.camera.right = 40;
      dir.shadow.camera.top = 40;
      dir.shadow.camera.bottom = -40;
      scene.add(dir);
      scene.fog = new THREE.FogExp2(0xc5ced6, 0.012);

      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const plantMat = new THREE.MeshStandardMaterial({ color: 0x4a6b3a, roughness: 0.9 });
      for (let i = 0; i < 8; i++) {
        const p = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 8), plantMat);
        p.position.set((Math.random() - 0.5) * 30, 0.9, (Math.random() - 0.5) * 30);
        p.castShadow = true;
        scene.add(p);
      }

      return baseRoom;
    }
  };
}
