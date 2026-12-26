
const $=id=>document.getElementById(id);let lastRows=[],lastSource="";
function render(rows,source){lastRows=rows;lastSource=source;
 const a=SubnetPulse.analyze(rows);
 $("source").textContent="Source: "+source;
 $("summary").textContent=a.length+" subnets · "+a.filter(r=>r.grade==="Critical"||r.grade==="At risk").length+" at risk/critical · median emission "+SubnetPulse.median(rows.map(r=>r.emission)).toFixed(4);
 $("tbody").innerHTML=a.map(r=>"<tr><td>"+r.netuid+"</td><td>"+r.name+"</td><td>"+r.score+"</td><td>"+r.grade+"</td><td>"+r.validators+"</td><td>"+r.miners+"</td><td>"+r.emissionRatio.toFixed(2)+"x</td><td>"+(r.flags.map(f=>f.msg).join("; ")||"—")+"</td></tr>").join("");}
$("live").onclick=async()=>{try{$("summary").textContent="Fetching live snapshot…";
 const r=await fetch(SubnetPulse.LIVE_URL);if(!r.ok)throw new Error("HTTP "+r.status);
 const rows=SubnetPulse.mapTaoswap(await r.json());
 render(rows,"LIVE Finney data via Taoswap API ("+SubnetPulse.LIVE_URL+") · fetched "+new Date().toISOString()+" · "+rows.length+" subnets");
 }catch(e){$("summary").textContent="Live fetch error: "+e.message+" — try scripts/export-snapshot.mjs";}};
$("sample").onclick=()=>{$("input").value=JSON.stringify(window.SAMPLE_SNAPSHOT,null,1);render(window.SAMPLE_SNAPSHOT,"SAMPLE DATA (illustrative, not live chain data)");};
$("run").onclick=()=>{try{render(SubnetPulse.parseSnapshot($("input").value),"pasted snapshot");}catch(e){$("summary").textContent="Parse error: "+e.message;}};
$("fetch").onclick=async()=>{try{const r=await fetch($("url").value);render(SubnetPulse.parseSnapshot(await r.text()),"URL adapter: "+$("url").value);}catch(e){$("summary").textContent="Fetch error: "+e.message;}};
$("export").onclick=()=>{const blob=new Blob([SubnetPulse.reportMarkdown(lastRows,lastSource)],{type:"text/markdown"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="subnet-pulse-report.md";a.click();};
