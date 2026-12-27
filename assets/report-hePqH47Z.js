const c=(t,n)=>t.toString(2).padStart(n,"0").slice(-n),m=(t,n)=>t===n?`#${t}`:`#${t}–${n}`;function b(t,n,s,i){const a=t.op==="add"?"vadd.vv":"vsub.vv",o=t.masked?`按 v0.t 掩码 ${c(t.mask,t.old.length)} 选择元素，最右一位控制编号 0。`:"忽略掩码。";return x({name:"RVV 向量加减执行单元",color:"#3e42a2",lanes:t.lanes,active:t.vl,caseCount:s,rule:`<code>${a} v4, v2, v3${t.masked?", v0.t":""}</code> · 指令字 <code>0x${i.toString(16).padStart(8,"0")}</code><br>
    v4 取 v2 ${t.op==="add"?"+":"−"} v3 的低 ${t.sew} 位（SEW），按无符号数显示。${o}`,columns:["元素","输入 v2","输入 v3","原 v4","新 v4","写回或保留"],inputs:e=>[t.a[e],t.b[e],t.old[e]],keep:e=>e>=t.vl?"尾部保留":"掩码保留",timing:t.vl===0?"有效长度 vl 为 0，电路用一拍回复，所有元素保留原值。":`每拍最多处理 ${t.lanes} 个元素，共处理前 ${t.vl} 个位置（vl）。${t.masked?"掩码位为 0 的位置保留原值，仍占用通道。":""}`,scope:"支持 vadd.vv 和 vsub.vv，VLEN 为 128 位，LMUL=1，vstart=0。尾部与被掩码跳过的位置保留原值（tu、mu）。寄存器数据由端口提供，未实现取指和访存。",steps:n.map(({tick:e,writeMask:d,output:p})=>({tick:e,output:p,writes:d,activity:t.vl?`元素 ${m((e-1)*t.lanes,Math.min(e*t.lanes,t.vl)-1)}`:"空向量回复"}))})}function u(t,n,s){const i={bright:"提亮",dark:"压暗"};return x({name:"GPU 灰度图执行单元",color:"#9a4016",lanes:t.lanes,active:t.length,caseCount:s,rule:`灰度小于阈值 ${t.threshold} 时加 ${t.delta}，大于或等于阈值时减 ${t.delta}。结果限制在 0 到 255 之间。<br>
    每个线程负责一个像素。第 0 组负责 #0–3，第 1 组负责 #4–7。有效长度以外的像素保留旧画布。`,columns:["像素","输入","执行路径","旧画布","输出","写回或保留"],inputs:a=>{const o=n.find(e=>e.writes&1<<a)?.phase;return[t.pixels[a],o&&o!=="mask"?i[o]:"跳过",t.old[a]]},keep:()=>"越界保留",timing:"每组先比较一拍，掩码从右到左对应组内四个线程。先提亮再压暗，有人执行的路径都要扫完整组，某些拍可能没有写入。",scope:"教学电路用两个四线程组（warp）依次执行固定的灰度调整程序。未实现通用 GPU 指令集、显存或图形流水线。",steps:n.map(a=>{const o=a.warp*4+a.base,e=a.phase==="mask"?`比较 · 亮 ${c(a.bright,4)} 暗 ${c(a.dark,4)}`:`${i[a.phase]} ${m(o,o+t.lanes-1)}`;return{tick:a.tick,output:a.output,writes:a.writes,activity:`组 ${a.warp} · ${e}`}})})}function x(t){const n=t.steps.at(-1).output,s=[["物理通道",`${t.lanes} 条`],["有效长度 / 容量",`${t.active} / ${n.length}`],["计算用时",`${t.steps.length} 拍`],["仿真通过",`${t.caseCount} / ${t.caseCount}`]],i=n.map((o,e)=>{const d=t.steps.find(r=>r.writes&1<<e),p=d?`<a href="#t${d.tick}">T${d.tick} 写回</a>`:t.keep(e);return`<tr>${[`#${e}`,...t.inputs(e),`<strong>${o}</strong>`,p].map((r,l)=>`<td data-label="${t.columns[l]}">${r}</td>`).join("")}</tr>`}),a=t.steps.map(({tick:o,activity:e,writes:d,output:p})=>{const r=p.map((l,h)=>d&1<<h?`<span>#${h} → ${l}</span>`:"").join("");return`<tr id="t${o}"><th scope="row">T${o}</th><td>${e}</td><td>${r||"无写入"}</td></tr>`});return`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.name} · 仿真复盘</title>
<style>:root{--brand:${t.color}}${g}</style>
</head>
<body><main>
<header><b>造芯实验室 · 仿真复盘</b><small>浏览器菜单 → 打印或另存为 PDF</small></header>
<h1>${t.name}</h1>
<p>${t.rule}</p>
<dl>${s.map(([o,e])=>`<div><dt>${o}</dt><dd>${e}</dd></div>`).join("")}</dl>
<h2>01　输入与结果</h2>
<p>编号从 0 开始。<span class="hint">点拍号跳到下表。</span>新旧值相同时，仍标出允许写入的拍号。</p>
<table class="values" aria-label="输入与结果">
<thead><tr>${t.columns.map(o=>`<th scope="col">${o}</th>`).join("")}</tr></thead>
<tbody>${i.join(`
`)}</tbody></table>
<h2>02　逐拍写回</h2>
<p>T0 锁存输入，T1 开始计算，T${t.steps.length} 完成（done=1）。${t.timing}</p>
<table class="ticks" aria-label="逐拍写回">
<thead><tr><th scope="col">拍号</th><th scope="col">本拍动作</th><th scope="col">编号 → 本拍值</th></tr></thead>
<tbody>${a.join(`
`)}</tbody></table>
<h2>03　验证范围与复验</h2>
<p>${t.scope} 本页展示首例。Icarus Verilog 仿真核对了 ${t.caseCount} 组请求，未做实板测试。课程目标另行验收。</p>
<p>把 <code>design.json</code> 导回工坊重新仿真，或按 <code>README.md</code> 在解压目录运行 <code>make test</code>。对照 <code>trace.csv</code> 的逐拍快照与 <code>simulation.log</code> 的仿真记录。</p>
</main></body></html>`}const g=`
*{box-sizing:border-box}
body{margin:0;color:#202939;background:#f3f5f8;font:16px/1.6 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
main{max-width:900px;margin:28px auto;padding:clamp(16px,5vw,48px);background:white;border-top:5px solid var(--brand)}
header,dl{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
small,dt,p{color:#465367}
h1,h2,p,dl,dd{margin:0}
h1{font-size:clamp(22px,4vw,32px);margin:12px 0 4px;line-height:1.3}
h2{margin-top:26px;font-size:19px}
header,h2,strong,dd,a,.ticks tbody th{color:var(--brand)}
a{text-underline-offset:3px}
p{margin-top:6px}
code{font-size:.96em;white-space:nowrap}
dl{margin-top:18px}
dl div{flex:1 1 20%;padding:11px;border:1px solid #d6dbe4;border-radius:8px}
dt{font-size:14px}
dd{font-size:21px;font-weight:700}
table{border-collapse:collapse;width:100%;margin-top:12px;text-align:left}
th,td{border-bottom:1px solid #d6dbe4;padding:6px 9px}
thead{background:#f3f5f8}
.ticks span{display:inline-block;margin-right:.75em}
.ticks tr:target{background:#fff1b8;outline:2px solid var(--brand)}
.ticks tr{scroll-margin-top:12px}
@media screen and (max-width:680px){
  main{margin:0}
  dl div{flex-basis:45%}
  .values thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .values tr{display:grid;grid-template-columns:1fr 1fr;margin-top:8px;border:1px solid #d6dbe4;border-radius:8px;padding:6px}
  .values td{border:0;padding:3px 6px}
  .values td::before{content:attr(data-label);display:block;font-size:13px;color:#465367}
  .ticks{font-size:14px;table-layout:fixed}
  .ticks th,.ticks td{padding:6px 3px}
  .ticks th:first-child{width:3em}
  .ticks th:last-child{width:48%}
  .ticks span{display:block;margin:0;overflow-wrap:anywhere}
}
@page{size:A4 portrait;margin:11mm}
@media print{
  body{background:white;font-size:12px;line-height:1.35}
  main{max-width:none;padding:0;margin:0;border-width:3px}
  small,.hint{display:none}
  header{margin-top:5px}
  h1{font-size:20px;margin:4px 0 0}
  h2{margin-top:10px;font-size:15px}
  p,dl,table{margin-top:4px}
  dt{font-size:11px}
  dd{font-size:15px}
  dl div{padding:3px 8px;border-radius:0}
  th,td{padding:1px 6px}
  tr{break-inside:avoid}
  a{text-decoration:none}
}
`;export{u as g,b as r};
