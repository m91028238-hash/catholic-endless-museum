import * as THREE from 'three';
import { PERIODS } from './periods.js?v=2';
const EYE=2.05, SPEED=3.1, RUN=1.0; // adult eye height; long, quick stride (m/s)
const V=2;
const ROOMS={
  sg_vestibule:()=>import('./rooms/sg_vestibule.js?v=2'),
  sg_bishops:()=>import('./rooms/sg_bishops.js?v=2'),
  sg_chapel:()=>import('./rooms/sg_chapel.js?v=2')
};
const $=s=>document.querySelector(s);
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
if(isTouch) document.body.classList.add('touch');
const stage=$('#stage');
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.75:2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NoToneMapping;
stage.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(isTouch?70:62,1,0.05,200);
camera.rotation.order='YXZ';
let scene=null, room=null, current=null;
const P={x:0,y:0,z:0,yaw:0,pitch:0};let doorLock=0,entering=false;
window.G={P,camera,get room(){return room},get scene(){return scene},renderer,ready:false,enter,render:()=>renderer.render(scene,camera)};

function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=(w<h)?(isTouch?72:68):62;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

// ---------- menu / timeline ----------
function buildMenu(){
  const ol=$('#periods');ol.innerHTML='';
  const sp=$('#spine');sp.innerHTML='';
  PERIODS.forEach(p=>{
    const li=document.createElement('li');if(p.room)li.className='built';
    li.innerHTML=`<div class="pd">${p.dates}</div><div class="pn">${p.name}</div>`;
    if(p.room){const r=ROOM_INFO[p.room];li.innerHTML+=`<div class="rm">${r.name}, ${r.place} · ${r.date}</div>`;const b=document.createElement('button');b.textContent='Enter';b.onclick=()=>enter(p.room);li.appendChild(b);}
    else li.innerHTML+=`<div class="closed">Not yet rebuilt</div>`;
    ol.appendChild(li);
    const i=document.createElement('i');i.dataset.p=p.id;if(p.room)i.className='built';sp.appendChild(i);
  });
}
const ROOM_INFO={
  sg_vestibule:{name:'Catacombs of San Gennaro, upper vestibule',place:'Naples',date:'2nd–3rd century',period:'early'},
  sg_bishops:{name:'Catacombs of San Gennaro, Crypt of the Bishops',place:'Naples',date:'5th–6th century',period:'fathers'},
  sg_chapel:{name:'Catacombs of San Gennaro, chapel of St Agrippinus',place:'Naples',date:'3rd–8th century',period:'earlymed'}
};
buildMenu();
fetch('ASSETS.md?v='+V).then(r=>r.text()).then(t=>{ $('#credits').innerHTML='<pre style="white-space:pre-wrap;font:inherit">'+t.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</pre>'; }).catch(()=>{});

function showMenu(){ $('#menu').classList.add('open'); document.body.classList.remove('playing'); $('#doorlabels').innerHTML=''; }
$('#exit').onclick=showMenu;

async function enter(id){
  $('#loading').classList.add('on');
  const mod=await ROOMS[id]();
  if(current!==id){
    if(scene){scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()})}})}
    scene=new THREE.Scene(); room=await mod.build(THREE,scene,renderer,{mobile:isTouch});
    current=id;
  }
  if(room.reset)room.reset();
  P.x=room.spawn.x;P.z=room.spawn.z;P.yaw=room.spawn.yaw;P.pitch=room.spawn.pitch||0;P.y=room.floorAt?room.floorAt(P.x,P.z):0;doorLock=0.8;
  const info=ROOM_INFO[id];
  $('#when').textContent=info.date;
  $('#room').textContent=`${info.name}, ${info.place}`;
  document.querySelectorAll('#spine i').forEach(i=>i.classList.toggle('here',i.dataset.p===info.period));
  makeDoorLabels();
  $('#menu').classList.remove('open');document.body.classList.add('playing');$('#loading').classList.remove('on');
  G.ready=true;
}

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true});addEventListener('keyup',e=>{keys[e.code]=false});
const joy={id:null,cx:0,cy:0,x:0,y:0};const look={id:null,lx:0,ly:0};
const J=$('#joy'),K=$('#knob');
function setKnob(){K.style.transform=`translate(${joy.x*38}px,${joy.y*38}px)`}
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){
    const r=J.getBoundingClientRect();
    if(joy.id===null&&e.clientX<innerWidth*0.45&&e.clientY>innerHeight*0.45){joy.id=e.pointerId;joy.cx=r.left+r.width/2;joy.cy=r.top+r.height/2;moveJoy(e);return;}
  }
  if(look.id===null){look.id=e.pointerId;look.lx=e.clientX;look.ly=e.clientY;}
});
J.addEventListener('pointerdown',e=>{const r=J.getBoundingClientRect();joy.id=e.pointerId;joy.cx=r.left+r.width/2;joy.cy=r.top+r.height/2;moveJoy(e);});
function moveJoy(e){let dx=(e.clientX-joy.cx)/48,dy=(e.clientY-joy.cy)/48;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}joy.x=dx;joy.y=dy;setKnob();}
addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){moveJoy(e);return}
  if(e.pointerId===look.id){const s=isTouch?0.0052:0.0034;P.yaw-=(e.clientX-look.lx)*s;P.pitch-=(e.clientY-look.ly)*s;P.pitch=Math.max(-1.25,Math.min(1.35,P.pitch));look.lx=e.clientX;look.ly=e.clientY;}
});
function up(e){if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;setKnob()}if(e.pointerId===look.id)look.id=null}
addEventListener('pointerup',up);addEventListener('pointercancel',up);

// fullscreen: fills the screen, and on a phone also asks for landscape
$('#fs').onclick=async()=>{
  const d=document.documentElement;
  try{ if(!document.fullscreenElement){ await (d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen()); try{await screen.orientation.lock('landscape')}catch(_){} } else { await document.exitFullscreen(); } }catch(_){}
  setTimeout(resize,200);
};
document.addEventListener('fullscreenchange',()=>setTimeout(resize,150));
addEventListener('orientationchange',()=>setTimeout(resize,250));

// ---------- door labels (projected, small) ----------
function makeDoorLabels(){const c=$('#doorlabels');c.innerHTML='';(room.doors||[]).forEach(d=>{const el=document.createElement('div');el.className='dl';el.innerHTML=d.label+(d.sub?`<small>${d.sub}</small>`:'');c.appendChild(el);d.el=el;});}
const v3=new THREE.Vector3();
function updateLabels(){(room.doors||[]).forEach(d=>{v3.set(d.lx,d.ly,d.lz).project(camera);const dist=Math.hypot(P.x-d.lx,P.z-d.lz);const vis=v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1&&dist<16;d.el.style.display=vis?'block':'none';if(vis){d.el.style.left=((v3.x+1)/2*innerWidth)+'px';d.el.style.top=((1-v3.y)/2*innerHeight)+'px';d.el.style.opacity=Math.max(.35,Math.min(1,1.4-dist/14));}})}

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
    doorLock=Math.max(0,doorLock-dt);
    if(!doorLock&&!entering)for(const d of room.doors||[]){ if(Math.hypot(P.x-d.x,P.z-d.z)<d.r){ doorLock=1; if(d.to==='menu'){showMenu();P.x=room.spawn.x;P.z=room.spawn.z;} else if(ROOMS[d.to]){entering=true;enter(d.to).finally(()=>entering=false);} break; } }
    // nearest spot in view -> quiet note in the top bar
    let best=null,bd=1e9;for(const sp of room.spots||[]){const ddx=sp.x-P.x,ddz=sp.z-P.z,dist=Math.hypot(ddx,ddz);if(dist>sp.r)continue;const ang=Math.atan2(-ddx,-ddz);let da=Math.abs(((ang-P.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);if(da>0.7)continue;const sc=dist+da*3;if(sc<bd){bd=sc;best=sp}}
    const t=best?best.title:(room.defaultNote||'');if(t!==noteT){noteT=t;$('#note').textContent=t;}
  }
  if(room&&room.floorAt){const fy=room.floorAt(P.x,P.z);P.y+= (fy-P.y)*Math.min(1,dt*8);}
  camera.position.set(P.x,(P.y||0)+EYE,P.z);camera.rotation.set(P.pitch,P.yaw,0);
}
function loop(){const now=performance.now();const dt=Math.min(.05,(now-last)/1000);last=now;
  if(scene&&document.body.classList.contains('playing')){step(dt);updateLabels();renderer.render(scene,camera);} }
renderer.setAnimationLoop(loop);
G.step=step;G.showMenu=showMenu;
const q=new URLSearchParams(location.search); if(q.get('dev')&&q.get('room')) enter(q.get('room')); // test-only entry; unbuilt rooms stay closed in the timeline
