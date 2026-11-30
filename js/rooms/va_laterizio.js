import { scanRoom } from './scan.js?v=5';
const { build } = scanRoom({ dark:0xc5ced6, file:'laterizio', v:5,
  spawn:{ x:0.48, z:1.48, yaw:1.878, pitch:0 },
  doors:[
    { x:-5.24, z:3.29, r:1.6, lx:-5.24, lz:3.29, label:"On to: the 2nd–3rd century", sub:"Catacombs of San Gennaro", to:"sg_vestibule" },{ x:2.77, z:0.75, r:1.3, lx:2.77, lz:0.75, label:"Back: the North Market", to:"cor_northmkt" }
  ],
  spots:[ { x:0.48, z:1.48, r:16, title:"Via Appia Antica: brick tombs called Laterizio I and II" } ],
  note:"Via Appia Antica, Laterizio I and II (survey)",
  plaque:{ title:"Via Appia Antica, Laterizio I and II, Rome",
    text:[
      "Two brick funerary monuments standing beside the Appian Way, the old road south from Rome. The road itself dates from the 4th century BC and was in constant use in the 1st century. The brick tombs are Roman, in the latericium (brick-faced) manner that becomes common from the 1st century onwards; they have not been given a narrower date here.",
      "By a tradition recorded from late antiquity, Peter, leaving Rome during the persecution under Nero (about 64), met Christ on this road and turned back. The story is tradition, not an account in the New Testament. The spot later called Domine, quo vadis? lies on the same road, nearer the city than these tombs.",
      "The scan shows the two monuments and the stretch of road as they are today." ],
    source:"Source: Mapping the Via Appia project (model “Via Appia Antica – Laterizio I & II”), CC BY 4.0. The Quo Vadis tradition is late-antique; it is not treated here as a documented 1st-century event." } });
export { build };
