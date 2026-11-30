import { scanRoom } from './scan.js?v=2';
const { build } = scanRoom({ file:'fbd5cf', v:2,
  spawn:{ x:-0.5, z:4.2, yaw:Math.PI/2 },
  doors:[
    { x:0.01, z:6.4, r:0.8, lx:0.01, lz:6.4, label:'On to: Crypt of the Bishops', sub:'5th–6th century', to:'sg_bishops' },
    { x:0.41, z:2.2, r:0.8, lx:0.41, lz:2.2, label:'Back to the timeline', to:'menu' }
  ],
  spots:[ { x:0, z:5, r:7, title:'Painted ceiling and arcosolia (arched tombs), 2nd–3rd century' } ],
  note:'Upper vestibule, Catacombs of San Gennaro (survey scan)' });
export { build };
