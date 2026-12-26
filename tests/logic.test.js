
const assert=require("assert");const P=require("../logic.js");
let n=0;const t=(name,fn)=>{fn();n++;console.log("ok -",name);};
t("median odd/even",()=>{assert.strictEqual(P.median([3,1,2]),2);assert.strictEqual(P.median([1,2,3,4]),2.5);});
t("parse JSON array + wrapper",()=>{assert.strictEqual(P.parseSnapshot('[{"netuid":1,"validators":5}]')[0].validators,5);
 assert.strictEqual(P.parseSnapshot('{"subnets":[{"netuid":2}]}').length,1);});
t("parse CSV with active flag",()=>{const r=P.parseSnapshot("netuid,name,validators,miners,emission,active,topValidatorShare\n7,Test,3,10,0.5,false,0.6");
 assert.strictEqual(r[0].active,false);assert.strictEqual(r[0].topValidatorShare,0.6);});
t("healthy subnet scores high, no flags",()=>{const a=P.analyze([{netuid:1,name:"H",validators:24,miners:200,emission:0.4,active:true,topValidatorShare:0.15}]);
 assert.strictEqual(a[0].score,100);assert.strictEqual(a[0].grade,"Healthy");});
t("centralized fragile subnet flagged critical",()=>{const a=P.analyze([{netuid:9,name:"X",validators:3,miners:5,emission:2,active:true,topValidatorShare:0.57},
 {netuid:1,name:"H",validators:24,miners:200,emission:0.4,active:true,topValidatorShare:0.15}]);
 assert.ok(a[0].score<40);assert.ok(a[0].flags.some(f=>f.level==="critical"));});
t("emission spike vs median flagged",()=>{const rows=[0.4,0.4,0.4,3.0].map((e,i)=>({netuid:i,name:"S"+i,validators:20,miners:100,emission:e,active:true,topValidatorShare:0.1}));
 assert.ok(P.analyze(rows).some(r=>r.flags.some(f=>/Emission/.test(f.msg))));});
t("report markdown contains table + source",()=>{const md=P.reportMarkdown([{netuid:1,name:"H",validators:24,miners:200,emission:0.4,active:true,topValidatorShare:0.15}],"unit test");
 assert.ok(md.includes("| 1 | H | 100 |"));assert.ok(md.includes("unit test"));});
t("mapTaoswap real fixture",()=>{const fx=require("./taoswap-fixture.json");
 const rows=P.mapTaoswap(fx);assert.strictEqual(rows.length,3);
 assert.strictEqual(rows[0].netuid,1);assert.strictEqual(rows[0].name,"Apex");
 assert.strictEqual(rows[0].miners,3);assert.strictEqual(rows[0].validators,null);
 assert.ok(Math.abs(rows[0].top10Share-0.5734)<0.001);assert.strictEqual(rows[0].nakamoto,6);
 const a=P.analyze(rows);assert.ok(a.every(r=>r.score>=0&&r.score<=100));});
t("mapTaoswap drops root + handles empty",()=>{assert.strictEqual(P.mapTaoswap({results:[{id:0,name:"root"}]}).length,0);
 assert.strictEqual(P.mapTaoswap(null).length,0);});
console.log(n+"/"+n+" tests passed");
