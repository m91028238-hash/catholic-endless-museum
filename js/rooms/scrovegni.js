// WORK IN PROGRESS – NOT ENABLED IN THE TIMELINE. Shell of the Scrovegni Chapel nave (Padua, consecrated 1305)
// used only to test movement. Published dimensions: nave 20.88 x 8.41 m, 12.65 m high (barrel vault).
// The wall decoration, side altars, benches and the chancel are NOT yet reconstructed; see RESEARCH.md.
export async function build(THREE,scene){
  const L=20.88,Wd=8.41,Hc=12.65,R=Wd/2,spring=Hc-R;
  scene.background=new THREE.Color(0x1d1914);
  scene.add(new THREE.HemisphereLight(0xfff4e0,0x5a4c3c,1.6));
  const plaster=new THREE.MeshStandardMaterial({color:0xcfc4b0,roughness:.95,side:THREE.DoubleSide});
  const g=new THREE.Group();scene.add(g);
  const wall=(w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),plaster);m.position.set(x,y,z);m.rotation.y=ry;g.add(m)};
  wall(L,spring,-R,spring/2,0,Math.PI/2); wall(L,spring,R,spring/2,0,-Math.PI/2);
  wall(Wd,spring,0,spring/2,L/2,Math.PI); wall(Wd,spring,0,spring/2,-L/2,0);
  const v=new THREE.Mesh(new THREE.CylinderGeometry(R,R,L,48,1,true,-Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:0x34508a,roughness:1,side:THREE.BackSide}));
  v.rotation.x=Math.PI/2;v.rotation.y=0;v.position.y=spring;v.rotation.z=Math.PI/2;g.add(v);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(Wd,L),new THREE.MeshStandardMaterial({color:0x6b6157,roughness:1}));fl.rotation.x=-Math.PI/2;g.add(fl);
  const m=0.45;
  return {spawn:{x:0,z:L/2-1.5,yaw:0},walk:(x,z)=>Math.abs(x)<R-m&&Math.abs(z)<L/2-m,
    doors:[{x:0,z:L/2-0.3,r:0.55,lx:0,ly:2.6,lz:L/2-0.05,label:'Timeline',sub:'west door',to:'menu'}],spots:[],defaultNote:'Work in progress – not reconstructed'};
}
