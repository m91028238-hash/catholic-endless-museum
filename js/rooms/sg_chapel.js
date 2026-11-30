import { scanRoom } from './scan.js?v=2';
const { build } = scanRoom({ file:'e8f0c8', v:2,
  spawn:{ x:-1.97, z:1.5, yaw:-Math.PI/2 },
  doors:[ { x:12.4, z:2.8, r:0.8, lx:12.4, lz:2.8, label:'Back to the timeline', to:'menu' } ],
  spots:[ { x:10.0, z:1.5, r:6, title:'Chancel with altar and bishop’s chair, 8th century' } ],
  note:'Chapel of St Agrippinus, lower level: three burial chambers joined in the 8th century (survey scan)' });
export { build };
