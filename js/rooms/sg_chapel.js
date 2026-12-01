import { scanRoom } from './scan.js?v=7';
const { build } = scanRoom({ dark:0x161310, file:'e8f0c8', v:7,
  spawn:{ x:-1.97, z:1.5, yaw:-Math.PI/2 },
  // the stairs down at the side of the nave (the survey stops there)
  doors:[
    { x:-0.85, z:5.05, r:0.6, lx:-0.85, lz:5.6, label:'On to: the 5th century', sub:'Crypt of the Bishops · 4th century not yet rebuilt', to:'sg_bishops' },
    { x:-1.97, z:3.6, r:0.8, lx:-1.97, lz:3.6, label:'Back: the upper vestibule', sub:'2nd–3rd century', to:'sg_vestibule' }
  ],
  spots:[ { x:10.0, z:1.5, r:6, title:'Chancel with altar and bishop’s chair, 8th century' } ],
  note:'Chapel of St Agrippinus, lower level: three burial chambers joined in the 8th century (survey scan)',
  plaque:{ title:'Chapel of St Agrippinus, Catacombs of San Gennaro, Naples',
    text:[
      'In the 8th century three separate burial chambers on the lower level were joined to make the chapel of Sant’Agrippino. Two of the chambers seem to be 3rd century. A child’s burial niche with mosaic is 5th century.',
      'The vaults of three former arched tomb niches became the arches of a triple arcade that divides the nave from the chancel. The chancel has the altar, two arcosolia and a bishop’s chair.',
      'The nave has early medieval paintings of male saints. An inscription on one fresco identifies a miracle of Agrippinus, who seems to be healing a man named Mauro. The miracle is told in a 10th-century text. Agrippinus, an early bishop of Naples, is the city’s second patron saint after Januarius.' ],
    source:'Source: Global Digital Heritage survey, descriptions by Prof. Dieter Korol (University of Münster).' } });
export { build };
