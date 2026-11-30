import { scanRoom } from './scan.js?v=6';
const { build } = scanRoom({ dark:0xc5ced6, file:'peirene', v:6,
  spawn:{ x:-1.62, z:2.21, yaw:3.237, pitch:0 },
  doors:[
    { x:-14.12, z:3.41, r:1.4, lx:-14.12, lz:3.41, label:"On to: the North Market", sub:"Corinth", to:"cor_northmkt" },{ x:-1.85, z:-0.18, r:1.3, lx:-1.85, lz:-0.18, label:"Back: Temple of Apollo", to:"cor_apollo" }
  ],
  spots:[ { x:-1.62, z:2.21, r:16, title:"Fountain of Peirene: Roman courtyard and arched spring chambers" } ],
  note:"Fountain of Peirene, Corinth (CyArk survey)",
  plaque:{ title:"Fountain of Peirene, Ancient Corinth",
    text:[
      "The principal fountain of ancient Corinth, a spring used from the Greek period and rebuilt in Roman times as a courtyard with six arched chambers over the water.",
      "It stood in the lower city, close to the forum Paul would have known during his stay in Corinth (Acts 18). The ruins visible here are chiefly the Roman and later phases of that fountain.",
      "This is a CyArk survey of the remains as they are today." ],
    source:"Source: CyArk dataset, model published by vashar, CC BY 4.0. Historical setting: standard accounts of the Peirene fountain and Acts 18." } });
export { build };
