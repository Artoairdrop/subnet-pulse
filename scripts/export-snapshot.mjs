#!/usr/bin/env node
// Zero-dependency exporter: fetch live Taoswap subnet data, write snapshot.json
// in Subnet Pulse shape. Usage: node scripts/export-snapshot.mjs [out.json]
import {writeFileSync} from "node:fs";
import {createRequire} from "node:module";
const P=createRequire(import.meta.url)("../logic.js");
const r=await fetch(P.LIVE_URL);
if(!r.ok)throw new Error("HTTP "+r.status);
const rows=P.mapTaoswap(await r.json());
const out=process.argv[2]||"snapshot.json";
writeFileSync(out,JSON.stringify(rows,null,1));
console.log(rows.length+" live subnets -> "+out);
