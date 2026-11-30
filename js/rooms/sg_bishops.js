import { scanRoom } from './scan.js?v=6';
const { build } = scanRoom({ dark:0x161310, file:'8ed34d', v:6,
  // you come in at the east end, by the dark opening, facing into the crypt
  spawn:{ x:0.1, z:-0.35, yaw:Math.PI/2, pitch:0.05 },
  doors:[ { x:0.85, z:-0.15, r:0.8, lx:0.35, lz:-0.35, h:1.85, label:'Back: chapel of St Agrippinus', sub:'3rd century', to:'sg_chapel' } ],
  spots:[ { x:-1.4, z:-1.3, r:4, title:'Mosaic portrait of Quodvultdeus, Bishop of Carthage, 5th century' } ],
  note:'Crypt of the Bishops and the so-called tomb of San Gennaro (survey scan)',
  plaque:{ title:'Crypt of the Bishops, Catacombs of San Gennaro, Naples',
    text:[
      'A burial crypt on the upper level of the catacomb. Four tombs keep their mosaic portraits of bishops. Three are 5th century, among them John I of Naples on the back wall, the bishop who brought the relics of St Januarius (San Gennaro) to the catacomb, and, on the right side below, Quodvultdeus, Bishop of Carthage. Quodvultdeus was driven out of Africa by the Vandal king Geiseric and died in exile in Naples. The fourth mosaic, above, is 6th century.',
      'The four painted saints on the front of the crypt, Januarius among them, are medieval. Most of the painted marble imitation and the other paintings are lost.',
      'The survey also takes in what is traditionally called the tomb of San Gennaro, on the lower level. The name comes from tradition. St Januarius, Bishop of Benevento, was martyred about 305 under Diocletian.' ],
    source:'Source: Global Digital Heritage survey, descriptions by Prof. Dieter Korol (University of Münster).' } });
export { build };
