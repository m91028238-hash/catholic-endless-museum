import { scanRoom } from './scan.js?v=3';
const { build } = scanRoom({ file:'fbd5cf', v:3,
  spawn:{ x:-0.5, z:4.2, yaw:Math.PI/2 },
  doors:[
    // the dark arch at the end of the scanned chamber (the survey stops there)
    { x:0.01, z:6.4, r:0.8, lx:0.01, lz:6.9, label:'On to: Crypt of the Bishops', sub:'5th–6th century', to:'sg_bishops' },
    { x:0.41, z:2.2, r:0.8, lx:0.41, lz:2.2, label:'Back to the timeline', to:'menu' }
  ],
  spots:[ { x:0, z:5, r:7, title:'Painted ceiling and arcosolia (arched tombs), 2nd–3rd century' } ],
  note:'Upper vestibule, Catacombs of San Gennaro (survey scan)',
  plaque:{ title:'Upper vestibule, Catacombs of San Gennaro, Naples',
    text:[
      'Two underground burial chambers (hypogea), dated to the 3rd century AD and among the oldest parts of the upper level of the catacomb. Christians of Naples were burying their dead here before the Church was granted freedom in 313.',
      'The walls are lined with arched burial niches (arcosolia), with graves cut into the walls (loculi) and into the floor (formae). The front chamber is partly destroyed and has no figurative painting. The rear chamber has a finely painted ceiling laid out in symmetrical fields, and figurative paintings there and in several arcosolia, some of them among the earliest in Christian art.',
      'This is a laser and photo survey of the chambers as they are today, including modern lighting and small survey markers.' ],
    source:'Source: Global Digital Heritage survey, descriptions by Prof. Dieter Korol (University of Münster).' } });
export { build };
