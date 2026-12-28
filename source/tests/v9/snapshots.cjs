const fs=require('fs'),G=require('../load.cjs'),D=G.Prov;
const content={scenes:D.scenes.map(e=>({...e,group:D.groups[e.group],routes:e.routes.map(D.offerText)})),arcs:D.arcs.map(a=>({...a,open:a.open.map(D.offerText),turn:a.turn.map(D.offerText),end:a.end.map(D.offerText)})),facilities:D.facilities,labels:G.labels,jobs:D.jobs,policy:D.policy,ops:G.ops55,flags:D.flags,priorities:D.priorities};
fs.writeFileSync('evidence/catalog91.json',JSON.stringify(content));
