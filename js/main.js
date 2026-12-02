import * as THREE from 'three';
import { CENTURIES } from './periods.js?v=11';
const EYE=2.05, SPEED=3.1, RUN=1.0; // adult eye height; long, quick stride (m/s)
const V=11;
const ROOMS={
  cor_apollo:()=>import('./rooms/cor_apollo.js?v=11'),
  cor_peirene:()=>import('./rooms/cor_peirene.js?v=11'),
  cor_northmkt:()=>import('./rooms/cor_northmkt.js?v=11'),
  va_laterizio:()=>import('./rooms/va_laterizio.js?v=11'),
  sg_vestibule:()=>import('./rooms/sg_vestibule.js?v=11'),
  sg_chapel:()=>import('./rooms/sg_chapel.js?v=11'),
  sg_bishops:()=>import('./rooms/sg_bishops.js?v=11')
};
const $=s=>document.querySelector(s);
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
if(isTouch) document.body.classList.add('touch');
const stage=$('#stage');
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NoToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(isTouch?70:62,1,0.08,1200);
camera.rotation.order='YXZ';
let scene=null, room=null, current=null;
const P={x:0,y:0,z:0,yaw:0,pitch:0};let entering=false;
window.G={P,camera,get joy(){return joy},get look(){return look},get entering(){return entering},get room(){return room},get scene(){return scene},renderer,ready:false,enter,render:()=>renderer.render(scene,camera)};

const FOV_MIN=30,FOV_MAX=75;let fovT=isTouch?72:62;camera.fov=fovT;
function setFov(v,immediate){fovT=Math.max(FOV_MIN,Math.min(FOV_MAX,v));if(immediate){camera.fov=fovT;camera.updateProjectionMatrix();}}
function tickFov(){const d=fovT-camera.fov;if(Math.abs(d)<0.05){if(d){camera.fov=fovT;camera.updateProjectionMatrix();}return;}camera.fov+=d*0.3;camera.updateProjectionMatrix();}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

// ---------- menu / timeline ----------
function buildMenu(){
  const ol=$('#periods');ol.innerHTML='';
  const sp=$('#spine');sp.innerHTML='';
  CENTURIES.forEach(c=>{
    const li=document.createElement('li');if(c.rooms.length)li.className='built';
    li.innerHTML=`<div class=\"pn\">${c.dates}</div>`;
    if(c.rooms.length){
      c.rooms.forEach(id=>{
        const r=ROOM_INFO[id];
        const row=document.createElement('div');row.className='rm';row.setAttribute('role','button');row.tabIndex=0;
        row.innerHTML=`<div class=\"tx\">${r.name}, ${r.place} · ${r.date}</div>`;
        const b=document.createElement('button');b.type='button';b.textContent='Enter';
        const go=e=>{e&&e.stopPropagation();enter(id);};
        b.onclick=go; row.onclick=go;
        row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter(id);}});
        row.appendChild(b);li.appendChild(row);
      });
    } else li.innerHTML+=`<div class=\"closed\">Not yet rebuilt</div>`;
    ol.appendChild(li);
    const i=document.createElement('i');i.dataset.p=c.id;if(c.rooms.length)i.className='built';sp.appendChild(i);
  });
}
const ROOM_INFO={
  cor_apollo:{name:'Temple of Apollo',place:'Ancient Corinth',date:'standing in the 1st century',period:'c1'},
  cor_peirene:{name:'Fountain of Peirene',place:'Ancient Corinth',date:'Roman fountain, 1st century city',period:'c1'},
  cor_northmkt:{name:'North Market (North Stoa)',place:'Ancient Corinth',date:'Roman colony, 1st century',period:'c1'},
  va_laterizio:{name:'Via Appia Antica, Laterizio I and II',place:'Rome',date:'Appian Way, 1st century',period:'c1'},
  sg_vestibule:{name:'Catacombs of San Gennaro, upper vestibule',place:'Naples',date:'2nd–3rd century',period:'c2'},
  sg_chapel:{name:'Catacombs of San Gennaro, chapel of St Agrippinus',place:'Naples',date:'3rd century (joined as a chapel in the 8th)',period:'c3'},
  sg_bishops:{name:'Catacombs of San Gennaro, Crypt of the Bishops',place:'Naples',date:'5th–6th century',period:'c5'}
};
buildMenu();
fetch('ASSETS.md?v='+V).then(r=>r.text()).then(t=>{ $('#credits').innerHTML='<pre style=\"white-space:pre-wrap;font:inherit\">'+t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</pre>'; }).catch(()=>{});

function showMenu(){ $('#menu').classList.add('open'); document.body.classList.remove('playing'); $('#doorlabels').innerHTML=''; }
$('#exit').onclick=showMenu;

// Rooms are kept built in a small cache. The rooms a door leads to are loaded in the background while you walk,
// so stepping through a doorway is a short soft fade, not a loading stop.
const cache={};
function getRoom(id){
  if(!cache[id]) cache[id]=(async()=>{const mod=await ROOMS[id]();const sc=new THREE.Scene();const rm=await mod.build(THREE,sc,renderer,{mobile:isTouch});
    sc.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{if(m.map&&renderer.initTexture)renderer.initTexture(m.map)})});
    try{renderer.compile(sc,camera)}catch(_){}
    return {scene:sc,room:rm};})().catch(e=>{delete cache[id];throw e});
  return cache[id];
}
function dispose(sc){sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()})}})}
function preloadNext(){
  const keep=new Set();
  if(current) keep.add(current);
  for(const d of (room&&room.doors)||[]) if(ROOMS[d.to]) keep.add(d.to);
  for(const k in cache){ if(!keep.has(k)){const c=cache[k];delete cache[k];c.then(r=>dispose(r.scene)).catch(()=>{});} }
  let t=0; for(const id of keep) if(id!==current){ setTimeout(()=>{getRoom(id).catch(()=>{})},t); t+=250; } }
const fade=$('#fade');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function fadeTo(o,ms){fade.style.transition=`opacity ${ms}ms ease`;fade.style.opacity=o;return wait(ms);}
async function enter(id,fromDoor){
  const pending=getRoom(id);
  let ready=false; pending.then(()=>ready=true,()=>{});
  const tFade=performance.now();
  if(fromDoor){ await fadeTo(1,240); }
  await Promise.resolve();
  if(!ready) $('#loading').classList.add('on');
  const r=await pending;
  scene=r.scene; room=r.room; current=id;
  if(room.reset)room.reset();
  P.x=room.spawn.x;P.z=room.spawn.z;P.yaw=room.spawn.yaw;P.pitch=room.spawn.pitch||0;P.y=room.floorAt?room.floorAt(P.x,P.z):0;
  armDoors();
  const info=ROOM_INFO[id];
  $('#when').textContent=info.date;
  $('#room').textContent=`${info.name}, ${info.place}`;
  document.querySelectorAll('#spine i').forEach(i=>i.classList.toggle('here',i.dataset.p===info.period));
  makeDoorLabels(); setPlaque(room.plaque);
  $('#menu').classList.remove('open');document.body.classList.add('playing');$('#loading').classList.remove('on');
  step(0);renderer.render(scene,camera);
  G.ready=true;
  if(fromDoor){ await fadeTo(0,260); window._lastFade=(performance.now()-tFade)/1000; }
  else {fade.style.transition='none';fade.style.opacity=0;}
  preloadNext();
}
// A door only works once you have stepped away from it, so arriving next to one never sends you straight back.
function armDoors(){(room.doors||[]).forEach(d=>d.armed=Math.hypot(P.x-d.x,P.z-d.z)>d.r+0.5);}

// ---------- plaque (short description of the place; tap to open or close) ----------
const plq=$('#plaque');
function setPlaque(pq){ if(!pq){plq.style.display='none';return;} plq.style.display=''; plq.classList.remove('open');
  plq.innerHTML=`<div class=\"pt\">${pq.title}<span class=\"pm\">About this place</span></div><div class=\"pb\">${pq.text.map(t=>`<p>${t}</p>`).join('')}<p class=\"src\">${pq.source}</p></div>`; }
plq.addEventListener('pointerdown',e=>e.stopPropagation());
plq.addEventListener('click',()=>plq.classList.toggle('open'));

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true});addEventListener('keyup',e=>{keys[e.code]=false});
const joy={id:null,cx:0,cy:0,x:0,y:0};const look={id:null,lx:0,ly:0};
const J=$('#joy'),K=$('#knob');
const pts=new Map(); let pinch=null;
function setKnob(){K.style.transform=`translate(${joy.x*38}px,${joy.y*38}px)`}
// Touch: only a touch that lands on the thumb stick (left, bottom) moves you. Every other touch, including anything
// on the right half, only turns the view. Each finger is tracked by its own pointerId, so stick + look work together.
// Two fingers on the view pinch-zoom the field of view and never move the player.
function onStick(e){const r=J.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;return Math.hypot(e.clientX-cx,e.clientY-cy)<=r.width/2+26&&e.clientX<innerWidth*0.5;}
function startJoy(e){const r=J.getBoundingClientRect();joy.id=e.pointerId;joy.cx=r.left+r.width/2;joy.cy=r.top+r.height/2;moveJoy(e);}
function startPinch(){const ids=[...pts.keys()];if(ids.length<2)return;const a=pts.get(ids[0]),b=pts.get(ids[1]);pinch={ids:[ids[0],ids[1]],dist:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y)),fov:camera.fov};look.id=null;}
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&joy.id===null&&onStick(e)){startJoy(e);return;}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(e.pointerType==='touch'&&pts.size>=2){startPinch();return;}
  if(look.id===null&&!pinch){look.id=e.pointerId;look.lx=e.clientX;look.ly=e.clientY;}
});
J.addEventListener('pointerdown',e=>{e.stopPropagation();if(joy.id===null)startJoy(e);});
function moveJoy(e){let dx=(e.clientX-joy.cx)/48,dy=(e.clientY-joy.cy)/48;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}joy.x=dx;joy.y=dy;setKnob();}
addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){moveJoy(e);return}
  if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pinch.ids.includes(e.pointerId)){
    const a=pts.get(pinch.ids[0]),b=pts.get(pinch.ids[1]);if(!a||!b)return;
    const d=Math.max(8,Math.hypot(a.x-b.x,a.y-b.y));
    setFov(pinch.fov*(pinch.dist/d),true);
    return;
  }
  if(e.pointerId===look.id){const s=isTouch?0.0052:0.0034;P.yaw-=(e.clientX-look.lx)*s;P.pitch-=(e.clientY-look.ly)*s;P.pitch=Math.max(-1.25,Math.min(1.35,P.pitch));look.lx=e.clientX;look.ly=e.clientY;}
});
function up(e){
  if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;setKnob()}
  pts.delete(e.pointerId);
  if(pinch&&pinch.ids.includes(e.pointerId)){
    pinch=null;
    const left=[...pts.keys()];
    if(left.length===1){const p=pts.get(left[0]);look.id=left[0];look.lx=p.x;look.ly=p.y;}
    else look.id=null;
    return;
  }
  if(e.pointerId===look.id)look.id=null;
}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();setFov(camera.fov+Math.sign(e.deltaY)*Math.min(8,Math.abs(e.deltaY)*0.05));},{passive:false});
$('#zin').onclick=()=>setFov(fovT-8);
$('#zout').onclick=()=>setFov(fovT+8);
G.setFov=setFov;

// fullscreen: fills the screen, and on a phone also asks for landscape
$('#fs').onclick=async()=>{
  const d=document.documentElement;
  try{ if(!document.fullscreenElement){ await (d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen()); try{await screen.orientation.lock('landscape')}catch(_){} } else { await document.exitFullscreen(); } }catch(_){}
  setTimeout(resize,200);
};
document.addEventListener('fullscreenchange',()=>setTimeout(resize,150));
addEventListener('orientationchange',()=>setTimeout(resize,250));

// ---------- door labels (projected, small) ----------
function goDoor(d){
  if(entering) return;
  entering=true;
  const done=()=>{entering=false;};
  if(d.to==='menu'){ const tFade=performance.now(); fadeTo(1,240).then(()=>{showMenu();P.x=room.spawn.x;P.z=room.spawn.z;armDoors();return fadeTo(0,260);}).finally(()=>{window._lastFade=(performance.now()-tFade)/1000;done();}); }
  else if(ROOMS[d.to]){ enter(d.to,true).finally(done); }
  else entering=false;
}
function makeDoorLabels(){const c=$('#doorlabels');c.innerHTML='';(room.doors||[]).forEach(d=>{
  const el=document.createElement('button');el.type='button';el.className='dl';
  el.innerHTML=d.label+(d.sub?`<small>${d.sub}</small>`:'');
  el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();});
  el.addEventListener('pointerup',e=>{e.stopPropagation();});
  el.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();goDoor(d);});
  c.appendChild(el);d.el=el;
});}
const v3=new THREE.Vector3();
function updateLabels(){(room.doors||[]).forEach(d=>{v3.set(d.lx,d.ly,d.lz).project(camera);const dist=Math.hypot(P.x-d.lx,P.z-d.lz);const vis=v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1&&dist<40;d.el.style.display=vis?'block':'none';if(vis){d.el.style.left=((v3.x+1)/2*innerWidth)+'px';d.el.style.top=((1-v3.y)/2*innerHeight)+'px';d.el.style.opacity=Math.max(.35,Math.min(1,1.4-dist/28));}})}

// ---------- step ----------
let last=performance.now(),noteT='';
function step(dt){
  let f=0,s=0;
  if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyA)s-=1;if(keys.KeyD)s+=1;
  if(keys.ArrowLeft)P.yaw+=1.8*dt;if(keys.ArrowRight)P.yaw-=1.8*dt;
  if(joy.id!==null){f-=joy.y;s+=joy.x}
  const m=Math.hypot(f,s);if(m>1){f/=m;s/=m}
  const sp=SPEED*(keys.ShiftLeft?1.4:1)*dt;
  const dx=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*s)*sp, dz=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*s)*sp;
  if(room){
    if(room.walk(P.x+dx,P.z+dz)){P.x+=dx;P.z+=dz}else if(room.walk(P.x+dx,P.z)){P.x+=dx}else if(room.walk(P.x,P.z+dz)){P.z+=dz}
    // Doors are entered only by a tap or click on the sign, never by walking into the doorway.
    // nearest spot in view -> quiet note in the top bar
    let best=null,bd=1e9;for(const sp of room.spots||[]){const ddx=sp.x-P.x,ddz=sp.z-P.z,dist=Math.hypot(ddx,ddz);if(dist>sp.r)continue;const ang=Math.atan2(-ddx,-ddz);let da=Math.abs(((ang-P.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);if(da>0.7)continue;const sc=dist+da*3;if(sc<bd){bd=sc;best=sp}}
    const t=best?best.title:(room.defaultNote||'');if(t!==noteT){noteT=t;$('#note').textContent=t;}
  }
  if(room&&room.floorAt){const fy=room.floorAt(P.x,P.z);P.y+= (fy-P.y)*Math.min(1,dt*8);}
  camera.position.set(P.x,(P.y||0)+EYE,P.z);camera.rotation.set(P.pitch,P.yaw,0);
}
function loop(){const now=performance.now();const dt=Math.min(.05,(now-last)/1000);last=now;
  if(scene&&document.body.classList.contains('playing')){tickFov();step(dt);updateLabels();renderer.render(scene,camera);} }
renderer.setAnimationLoop(loop);
G.step=step;G.showMenu=showMenu;G.goDoor=goDoor;G.current=()=>current;
const q=new URLSearchParams(location.search); if(q.get('dev')&&q.get('room')) enter(q.get('room')); // test-only entry; unbuilt rooms stay closed in the timeline
else setTimeout(()=>{getRoom('cor_apollo').catch(()=>{});},600);
