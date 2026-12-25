
// Subnet Pulse core logic — pure functions, testable in Node and browser.
(function (global) {
  "use strict";
  function median(xs){const s=[...xs].sort((a,b)=>a-b);if(!s.length)return 0;const m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;}
  function num(v,d){const n=Number(v);return Number.isFinite(n)?n:(d||0);}
  function normalizeRow(r){
    return {netuid:num(r.netuid),name:String(r.name||("Subnet "+r.netuid)),
      validators:num(r.validators),miners:num(r.miners),
      emission:num(r.emission),tempo:num(r.tempo,360),
      active:r.active===undefined?true:!!r.active,
      topValidatorShare:Math.min(1,Math.max(0,num(r.topValidatorShare!==undefined?r.topValidatorShare:r.topvalidatorshare)))};
  }
  function parseSnapshot(text){
    text=String(text||"").trim(); if(!text) return [];
    if(text[0]==="["||text[0]==="{"){const j=JSON.parse(text);const arr=Array.isArray(j)?j:(j.subnets||[]);return arr.map(normalizeRow);}
    const lines=text.split(/\r?\n/).filter(l=>l.trim()); if(!lines.length)return[];
    const head=lines[0].split(",").map(h=>h.trim().toLowerCase());
    return lines.slice(1).map(l=>{const c=l.split(",");const o={};head.forEach((h,i)=>o[h]=(c[i]||"").trim());
      if(o.active!==undefined)o.active=!["false","0","no"].includes(String(o.active).toLowerCase());
      return normalizeRow(o);});
  }
  function analyze(rows){
    const emMed=median(rows.map(r=>r.emission))||1;
    return rows.map(r=>{
      const flags=[];
      if(!r.active)flags.push({level:"critical",msg:"Subnet inactive"});
      if(r.validators<4)flags.push({level:"critical",msg:"Only "+r.validators+" validators — consensus fragile"});
      else if(r.validators<10)flags.push({level:"warn",msg:"Few validators ("+r.validators+")"});
      if(r.miners<16)flags.push({level:"warn",msg:"Thin miner set ("+r.miners+") — easy to game"});
      if(r.topValidatorShare>=0.5)flags.push({level:"critical",msg:"Top validator holds "+Math.round(r.topValidatorShare*100)+"% stake — centralization risk"});
      else if(r.topValidatorShare>=0.33)flags.push({level:"warn",msg:"Top validator share "+Math.round(r.topValidatorShare*100)+"%"});
      const ratio=r.emission/emMed;
      if(ratio>=4)flags.push({level:"warn",msg:"Emission "+ratio.toFixed(1)+"x median — check for anomaly"});
      if(r.emission===0&&r.active)flags.push({level:"warn",msg:"Zero emission while active"});
      let score=100;
      flags.forEach(f=>score-=f.level==="critical"?30:12);
      score=Math.max(0,Math.min(100,score));
      return {...r,emissionRatio:ratio,flags,score,
        grade:score>=85?"Healthy":score>=65?"Watch":score>=40?"At risk":"Critical"};
    }).sort((a,b)=>a.score-b.score);
  }
  function reportMarkdown(rows,sourceLabel){
    const a=analyze(rows);
    const lines=["# Subnet Pulse report","","Source: "+(sourceLabel||"snapshot"),
      "Subnets: "+a.length+" · Median emission: "+median(rows.map(r=>r.emission)).toFixed(4),"",
      "| NetUID | Subnet | Score | Grade | Validators | Miners | Flags |","|---|---|---|---|---|---|---|"];
    a.forEach(r=>lines.push("| "+r.netuid+" | "+r.name+" | "+r.score+" | "+r.grade+" | "+r.validators+" | "+r.miners+" | "+(r.flags.map(f=>f.msg).join("; ")||"—")+" |"));
    return lines.join("\n");
  }
  const api={median,normalizeRow,parseSnapshot,analyze,reportMarkdown};
  if(typeof module!=="undefined"&&module.exports)module.exports=api; global.SubnetPulse=api;
})(typeof window!=="undefined"?window:globalThis);
