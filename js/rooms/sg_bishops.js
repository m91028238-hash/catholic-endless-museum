import { scanRoom } from './scan.js?v=2';
const { build } = scanRoom({ file:'8ed34d', v:2,
  spawn:{ x:-1.4, z:-0.3, yaw:0, pitch:0.12 },
  doors:[ { x:1.11, z:0.04, r:0.8, lx:1.11, lz:0.04, label:'On to: chapel of St Agrippinus', sub:'3rd–8th century', to:'sg_chapel' } ],
  spots:[ { x:-1.4, z:-1.3, r:4, title:'Mosaic portrait of Quodvultdeus, Bishop of Carthage, 5th century' } ],
  note:'Crypt of the Bishops and the so-called tomb of San Gennaro (survey scan)' });
export { build };
