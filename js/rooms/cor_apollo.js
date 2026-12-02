import { scanRoom } from './scan.js?v=8';
const { build } = scanRoom({ dark:0xc5ced6, file:'apollo', v:8,
  spawn:{ x:0.9, z:-0.66, yaw:2.533, pitch:0 },
  doors:[
    { x:-18.4, z:27.04, r:1.4, lx:-18.4, lz:27.04, label:"On to: Fountain of Peirene", sub:"Corinth", to:"cor_peirene" },{ x:2.27, z:-2.63, r:1.3, lx:2.27, lz:-2.63, label:"Back to the timeline", to:"menu" }
  ],
  spots:[ { x:0.9, z:-0.66, r:20, title:"Temple of Apollo: seven standing Doric columns, mid-6th century BC" } ],
  note:"Temple of Apollo, Corinth (photogrammetry survey)",
  plaque:{ title:"Temple of Apollo, Ancient Corinth",
    text:[
      "A Doric temple of the mid-6th century BC. Seven of its monolithic limestone columns still stand on the hill above the forum of the Roman colony.",
      "In the 1st century this was the chief landmark of Corinth, the city where Paul lived and worked for about 18 months, and to which he later wrote 1 and 2 Corinthians (Acts 18). Just below the temple, in the forum, is the bema (the rostra) where, according to Acts 18:12–17, Paul was brought before the proconsul Gallio.",
      "The temple itself is older than the Church. The scan shows the ruins as they are today." ],
    source:"Source: CyArk 2018, CC BY-NC-SA; photogrammetry model by jamesherbst, CC BY 4.0. This museum is free. Dating and setting: standard archaeological accounts of the Temple of Apollo and the Roman forum at Corinth; Acts 18." } });
export { build };
