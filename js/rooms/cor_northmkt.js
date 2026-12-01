import { scanRoom } from './scan.js?v=7';
const { build } = scanRoom({ dark:0xc5ced6, file:'northmkt', v:7,
  spawn:{ x:-3.02, z:2.56, yaw:2.838, pitch:0 },
  doors:[
    { x:-6.61, z:14.01, r:1.5, lx:-6.61, lz:14.01, label:"On to: the Via Appia", sub:"Rome", to:"va_laterizio" },{ x:-2.3, z:0.27, r:1.3, lx:-2.3, lz:0.27, label:"Back: Fountain of Peirene", to:"cor_peirene" }
  ],
  spots:[ { x:-3.02, z:2.56, r:16, title:"North Market (North Stoa), Roman Corinth" } ],
  note:"North Market, Corinth (photogrammetry survey)",
  plaque:{ title:"North Market (North Stoa), Ancient Corinth",
    text:[
      "A long commercial colonnade on the north side of the forum of Roman Corinth, known to excavators as the North Market or North Stoa.",
      "It belonged to the civic and market quarter of the 1st-century colony, the setting of Paul’s stay and of the church he later addressed in his letters to the Corinthians.",
      "The scan shows the excavated remains as they are today." ],
    source:"Source: photogrammetry by jamesherbst, CC BY 4.0. Identification follows the American School excavations at Corinth (North Market / North Stoa)." } });
export { build };
