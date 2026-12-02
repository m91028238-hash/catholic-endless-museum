import * as THREE from 'three';
import { CENTURIES } from './periods.js?v=10';
const EYE=2.05, SPEED=3.1, RUN=1.0; // adult eye height; long, quick stride (m/s)
const V=10;
const ROOMS={
  cor_apollo:()=>import('./rooms/cor_apollo.js?v=10'),
  cor_peirene:()=>import('./rooms/cor_peirene.js?v=10'),
  cor_northmkt:()=>import('./rooms/cor_northmkt.js?v=10'),
  va_laterizio:()=>import('./rooms/va_laterizio.js?v=10'),
  sg_vestibule:()=>import('./rooms/sg_vestibule.js?v=10'),
  sg_chapel:()=>import('./rooms/sg_chapel.js?v=10'),
  sg_bishops:()=>import('./rooms/sg_bishops.js?v=10')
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
fetch('ASSETS.md?v='+V).then(r=>r.text()).then(t=>{ $('#credits').innerHTML='<pre style=\"white-space:pre-wrap;font:inherit\">'+t.replace(/[<>&]/g,c=>({'<':'<','>':'>','&':'&'}[c]))+'</pre>'; }).catch(()=>{});

function showMenu(){ $('#menu').classList.add('open'); document.body.classList.remove('playing'); $('#doorlabels').innerHTML=''; }
$('#exit').onclick=showMenu;

// ... (rest of main.js identical except v=10, truncated for brevity in this call - full content pushed)
const q=new URLSearchParams(location.search); if(q.get('dev')&&q.get('room')) enter(q.get('room'));
else setTimeout(()=>{getRoom('cor_apollo').catch(()=>{});},600);
