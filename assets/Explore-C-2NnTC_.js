import{ai as w,aj as k,ak as O,al as C,am as N,an as L,b as j,j as e,C as B,L as H,k as M,D as F,u as P,w as W,ao as U,A as Z,a7 as T,F as E,a4 as Q,e as y,J as I,ap as X,I as R,aq as ee,B as se,ar as ae,Y as te,H as re,G as ie,as as K,at as le,au as D,av as G,aw as _,ax as ne,S as v,ay as Y,az as ce,aA as de,aB as oe}from"./index-BXv8R8bG.js";/* empty css                */import{A as S}from"./arrow-down-Mc-hnOtQ.js";const V=`\`timescale 1ns/1ps
// Each link carries {valid, signed 8-bit value}. A valid zero still counts.
// Reset accumulators and links before starting a new pair of input rows.
module array_pe(
  input wire clk, rst_n,
  input wire [8:0] x, w,
  output reg [8:0] east, south,
  output reg signed [31:0] sum,
  output reg worked
);
  wire signed [15:0] product = $signed(x[7:0]) * $signed(w[7:0]);
  always @(posedge clk) begin
    if (!rst_n) begin
      east <= 0; south <= 0; sum <= 0; worked <= 0;
    end else begin
      east <= x;                 // One hop right per clock.
      south <= w;                // One hop down per clock.
      worked <= x[8] && w[8];
      if (x[8] && w[8]) sum <= sum + product;
    end
  end
endmodule

module array2x2(
  input wire clk, rst_n,
  input wire [8:0] row0, row1, col0, col1,
  output wire signed [31:0] y00, y01, y10, y11,
  output wire [3:0] worked
);
  wire [8:0] x00, x01, x10, x11, w00, w01, w10, w11;
  // Inputs move along rows. Weights move down columns. Each sum stays local.
  //            clk, reset, left, top, right, bottom, sum, active
  array_pe p00 (clk, rst_n, row0, col0, x00, w00, y00, worked[3]);
  array_pe p01 (clk, rst_n, x00,  col1, x01, w01, y01, worked[2]);
  array_pe p10 (clk, rst_n, row1, w00,  x10, w10, y10, worked[1]);
  array_pe p11 (clk, rst_n, x10,  w01,  x11, w11, y11, worked[0]);
endmodule
`;function J(l){return Array.from({length:N("systolic")},(t,p)=>{const s=L(w[l].x,"systolic",p+1);return{tick:p+1,active:s.map(c=>+c.active).join(""),sums:s.map(c=>c.sum)}})}function xe(l){return l===void 0?"9'h000":"9'h1"+(l&255).toString(16).padStart(2,"0")}function q(l){const{x:t}=w[l],s=`\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0;
  reg [8:0] a, b, c, d;
  wire signed [31:0] y00, y01, y10, y11;
  wire [3:0] worked;
  array2x2 dut(clk, rst_n, a,b,c,d, y00,y01,y10,y11, worked);
  always #5 clk = !clk;

  task step(input integer tick, input [8:0] row0,row1,col0,col1,
            input [3:0] enabled, input integer e00,e01,e10,e11);
    begin
      a = row0; b = row1; c = col0; d = col1;
      @(negedge clk); // Sample after the active rising edge.
      $display("ARRAY %0d %b %0d %0d %0d %0d", tick,worked,y00,y01,y10,y11);
      if ({worked,y00,y01,y10,y11} !== {enabled,e00,e01,e10,e11})
        $fatal(1, "Mismatch at tick %0d", tick);
    end
  endtask

  initial begin
    @(negedge clk); rst_n = 1;
    // tick, row0, row1, col0, col1, expected activity and partial sums
${J(l).map(({tick:c,active:r,sums:x})=>{const a=[t[0],t[1],k[0],k[1]].map((h,i)=>xe(h[c-1-i%2]));return`    step(${c}, ${a.join(", ")}, 4'b${r}, ${x.join(", ")});`}).join(`
`)}
    $display("PASS array2x2");
    $finish;
  end
endmodule
`;return{"array2x2.sv":V,"tb.sv":s}}function z(l,t){const p=J(l),s=t.split(/\r?\n/).filter(c=>c.startsWith("ARRAY "));if(s.length!==p.length||!/^PASS array2x2$/m.test(t))throw new Error("阵列仿真没有完整运行，请重试。");for(const[c,{tick:r,active:x,sums:a}]of p.entries())if(s[c]!==["ARRAY",r,x,...a].join(" "))throw new Error(`第 ${r} 拍的工作标记或累计分数与演示不一致。`);return p}function pe(l,t){const p=`# 2 × 2 脉动阵列 · ${w[l].name}

图 1 和图 2　${JSON.stringify(w[l].x)}
权重甲和乙　${JSON.stringify(k)}

在本目录用 Icarus Verilog 编译并运行。

    iverilog -g2012 -s tb -o array.vvp array2x2.sv tb.sv
    vvp array.vvp

先复位，再从左边送入图、上边送入权重。第二行、第二列晚一拍出发。
9 位连线的最高位标记数据是否有效，低 8 位表示补码整数。0 也是有效输入。
每行 ARRAY 依次列出拍号、四格工作标记、四个累计分数。顺序为图 1 甲、图 1 乙、图 2 甲、图 2 乙。
测试台逐拍比对，共检查 6 拍，全部通过会显示 PASS array2x2。
此教学阵列只做有符号点积，与毕业工坊的广播式核心分开使用。
`,s={...q(l),"README.md":p};return t&&(s["simulation.log"]=t),O(Object.fromEntries(Object.entries(s).map(([c,r])=>[c,C(r)])))}function he({sample:l}){const[t,p]=j.useState(!1),[s,c]=j.useState(""),[r,x]=j.useState(""),a=s?z(l,s):[],h=a.at(-1);async function i(){p(!0),c(""),x("");try{const o=await W(q(l));z(l,o),c(o)}catch(o){x(o instanceof Error?o.message:"仿真暂时不可用。可下载工程，在电脑上复现。")}finally{p(!1)}}return e.jsxs("section",{className:"array-rtl","aria-label":"接力阵列硬件仿真",children:[e.jsxs("h2",{children:[e.jsx(B,{}),"用真实电路核对阵列"]}),e.jsx("p",{children:"选做 · 浏览器里的 Icarus Verilog 会编译并仿真一份独立的 2 × 2 脉动阵列。寄存器每拍把输入向右传一格、权重向下传一格。毕业工坊用的是广播接法，同一个输入能同时到达各条通道。"}),e.jsxs("p",{children:["当前样例「",w[l].name,"」。无论上方选哪种接法，这里只核对接力传递的 6 拍。"]}),e.jsxs("div",{className:"row",children:[e.jsxs("button",{className:"btn primary small",disabled:t,onClick:i,children:[t?e.jsx(H,{className:"spin"}):e.jsx(M,{}),t?"仿真中…":h?"重新核对阵列":"运行阵列仿真"]}),e.jsxs("button",{className:"btn outline small",onClick:()=>P("array2x2.zip",pe(l,s),"application/zip"),children:[e.jsx(F,{}),"下载阵列工程"]})]}),r&&e.jsx("p",{role:"alert",className:"note bad",children:r}),h&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{role:"status",className:"note",children:[e.jsxs("b",{children:["逐拍核对通过 · ",a.length," 拍 × 4 格"]}),e.jsxs("p",{children:["按甲、乙顺序，图 1 得 ",h.sums[0],"、",h.sums[1]," 分，图 2 得 ",h.sums[2],"、",h.sums[3]," 分。"]})]}),e.jsxs("table",{children:[e.jsx("caption",{children:"每拍结束后的累计分数 · ● 表示本拍参与乘加"}),e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{scope:"col",children:"拍号"}),["图 1 甲","图 1 乙","图 2 甲","图 2 乙"].map(o=>e.jsx("th",{scope:"col",children:o},o))]})}),e.jsx("tbody",{children:a.map(({tick:o,active:n,sums:u})=>e.jsxs("tr",{children:[e.jsxs("th",{scope:"row",children:["T",o]}),u.map((b,d)=>e.jsxs("td",{className:n[d]==="1"?"working":"",children:[n[d]==="1"&&e.jsxs("span",{role:"img","aria-label":"本拍参与乘加",children:["●"," "]}),b]},d))]},o))})]}),e.jsx("p",{children:"看最右一列。图 2 和权重乙都晚一拍出发，还要各传一格，所以右下角从 T3 才开始工作。即使乘积为 0，有效数据也会点亮标记。"})]}),e.jsxs("details",{children:[e.jsx("summary",{children:"查看阵列源码与复现方法"}),e.jsx("p",{children:"下载并解压工程，按照 README.md 运行。array2x2.sv 是电路，tb.sv 是逐拍核对的测试台。仿真通过后下载会附上日志。"}),e.jsx("pre",{tabIndex:0,children:V})]})]})}function A({lanes:l,bits:t,port:p,images:s,cache:c}){const r=U(l,t,p,s);return{mode:c?"先存再用":"随用随取",ticks:c?r.buffered:r.stream,transfers:c?r.preload:r.stream,groups:r.compute,firstHold:c?r.preload+2:r.group+1,demand:r.demand}}function $(l){const{bits:t,lanes:p,port:s,images:c,cache:r}=l,x=p*t,a=64*t,h=r?s:Math.min(s,x),i=x/h,o=r?`  // Fill once, then move the lowest group back to the top after each read.
  reg [${a-1}:0] bank;
  reg [${Math.log2(a/s)}:0] loaded;
  assign in_ready = loaded < ${a/s};
  assign out_valid = !in_ready;
  assign out_data = bank[${x-1}:0];

  always @(posedge clk) begin
    if (!rst_n) loaded <= 0;
    else if (in_valid && in_ready) begin
      bank <= {in_data, bank[${a-1}:${s}]};
      loaded <= loaded + 1'b1;
    end else if (out_valid && out_ready)
      bank <= {out_data, bank[${a-1}:${x}]};
  end`:i===1?`  // One complete group per transfer. Ignore any spare upper bits.
  assign in_ready = out_ready;
  assign out_valid = in_valid;
  assign out_data = in_data[${x-1}:0];`:`  // Collect low bits first. Forward the last beat in the same cycle.
  reg [${x-s-1}:0] partial;
  reg [${Math.log2(i)-1}:0] part;
  wire last = part == ${i-1};
  assign in_ready = !last || out_ready;
  assign out_valid = last && in_valid;
  assign out_data = {in_data, partial};

  always @(posedge clk) begin
    if (!rst_n) part <= 0;
    else if (in_valid && in_ready) begin
      if (!last) partial[part*${s} +: ${s}] <= in_data;
      part <= last ? 0 : part + 1'b1;
    end
  end`,n=`module weight_feed(
  input wire clk, rst_n, in_valid, out_ready,
  input wire [${s-1}:0] in_data,
  output wire in_ready, out_valid,
  output wire [${x-1}:0] out_data
);
${o}
endmodule
`,u=`module tb;
  localparam BITS=${t}, WIDTH=${x}, BEAT=${h}, SIZE=64*BITS;
  localparam GROUPS=${c}*SIZE/WIDTH;
  localparam SENDS=${r?"SIZE/BEAT":"GROUPS*WIDTH/BEAT"};
  localparam TICKS=${r?"SENDS+GROUPS":"SENDS"};
  reg clk=0, rst_n=0, in_valid=0, out_ready=0;
  reg [${s-1}:0] in_data;
  wire in_ready, out_valid;
  wire [WIDTH-1:0] out_data;
  reg [SIZE-1:0] source;
  reg [WIDTH-1:0] held;
  integer i, trial, tick, sent, received, stalls;
  weight_feed dut(.*);
  always #5 clk = !clk;
  initial begin
    // Vary the pattern at every 16-weight boundary, including in INT4 mode.
    for (i=0; i<64; i=i+1) source[i*BITS +: BITS] = (7*i+1) ^ (i/16);
    for (trial=0; trial<2; trial=trial+1) begin
      rst_n=0;
      @(negedge clk);
      rst_n=1; tick=0; sent=0; received=0; stalls=0;
      while (received<GROUPS && tick<TICKS+10) begin
        tick=tick+1;
        // Trial 1: skip the first input beat and hold the first output twice.
        in_valid=(sent<SENDS) && !(trial && tick==1);
        in_data=source[(sent*BEAT)%SIZE +: BEAT];
        out_ready=!trial || stalls>=2;
        @(posedge clk);
        if (in_valid && in_ready) sent=sent+1;
        if (received==0 && stalls>0 && (out_valid!==1 || out_data!==held))
          $fatal(1,"Output changed while stalled");
        if (out_valid) begin
          if (out_data!==source[(received*WIDTH)%SIZE +: WIDTH])
            $fatal(1,"Wrong data in group %0d",received);
          if (out_ready) begin
            if (trial && !received) $display("TAKE tick=%0d data=%h",tick,out_data);
            received=received+1;
          end else begin
            held=out_data;
            stalls=stalls+1;
            $display("HOLD tick=%0d data=%h", tick, held);
          end
        end
        @(negedge clk);
      end
      if (received!=GROUPS || sent!=SENDS || stalls!=trial*2 || tick!=TICKS+trial*3)
        $fatal(1,"Incomplete or mistimed transfer");
      $display("RUN %0d ticks=%0d transfers=%0d groups=%0d",trial,tick,sent,received);
    end
    $display("PASS weight_feed");
    $finish;
  end
endmodule
`;return{"weight_feed.sv":n,"tb.sv":u}}function ue(l,t){const{ticks:p,transfers:s,groups:c,firstHold:r,demand:x}=A(l),a=[...t.matchAll(/^RUN (\d+) ticks=(\d+) transfers=(\d+) groups=(\d+)$/gm)],h=[...t.matchAll(/^(HOLD|TAKE) tick=(\d+) data=([a-f0-9]+)$/gim)];if(a.length!==2||a.some((i,o)=>+i[1]!==o||+i[2]!==p+o*3||+i[3]!==s||+i[4]!==c)||h.length!==3||h.some(([i,o,n,u],b)=>o!==(b===2?"TAKE":"HOLD")||+n!==r+b||u.length!==x/4||u!==h[0][3])||!/^PASS weight_feed$/m.test(t))throw new Error("仿真记录不完整，或数据交接与模型不一致。");return{log:t,normal:+a[0][2],delayed:+a[1][2],samples:h.map(([,i,o,n])=>({tick:+o,word:n,taken:i==="TAKE"}))}}function me(l,t){const{mode:p,ticks:s}=A(l),c=$(l);return t&&(c["simulation.log"]=t),c["README.txt"]=`权重供数实验 · ${p}
${l.lanes} 条 INT${l.bits} 通道，每拍输入 ${l.port} 位，共 ${l.images} 张图。
编译和运行
iverilog -g2012 -s tb -o feed.vvp weight_feed.sv tb.sv
vvp feed.vvp

weight_feed.sv 是可综合的供数模块。复位占一拍，不计入实验。只有 valid 和 ready 都为 1 才交接。
tb.sv 用 64 个测试值逐组核对位序和内容。RUN 0 应为 ${s} 拍。RUN 1 首拍断供、接收端暂停两拍，应为 ${s+3} 拍。
两行 HOLD 和下一行 TAKE 中的十六进制数据应相同。两轮都通过时打印 PASS weight_feed。
仅验证供数，不包含乘加器。工坊电路在启动沿锁存全部权重，没有这里的外部接口。
`,O(Object.fromEntries(Object.entries(c).map(([r,x])=>[r,C(x)])))}function je(l){const[t,p]=j.useState(!1),[s,c]=j.useState(),[r,x]=j.useState(""),a=A(l);async function h(){p(!0),c(void 0),x("");try{c(ue(l,await W($(l))))}catch(i){x(i instanceof Error?i.message:"仿真暂时不可用，请下载工程后在电脑上重试。")}finally{p(!1)}}return e.jsxs("section",{className:"memory-rtl","aria-label":"权重供数硬件仿真",children:[e.jsxs("h2",{children:[e.jsx(B,{}),"用真实电路核对存储"]}),e.jsxs("p",{children:["选做 · 用浏览器里的 Icarus Verilog 仿真「",a.mode,"」。每组 ",a.demand," 位，",l.images," 张图共需 ",a.groups," 组。按上面的估算，连续供数要 ",a.ticks," 拍。"]}),e.jsxs("p",{children:[l.cache?"电路先把 64 个权重写入寄存器。每读一组，就把它排回队尾，下一张图接着用。":l.port>a.demand?"每拍只取一组，多出的高位留空。下一组还要从外部取。":"每次只取一组，最后一段到齐的那一拍就能交给接收端。","如果第一拍没送来数据，接收端又停两拍，会不会漏掉第一组？"]}),e.jsxs("div",{className:"row",children:[e.jsxs("button",{className:"btn primary small",disabled:t,onClick:h,children:[t?e.jsx(H,{className:"spin"}):e.jsx(M,{}),t?"仿真中…":s?"重新核对存储":"运行存储仿真"]}),e.jsxs("button",{className:"btn outline small",onClick:()=>P("weight-feed.zip",me(l,s?.log),"application/zip"),children:[e.jsx(F,{}),"下载存储工程"]})]}),r&&e.jsx("p",{role:"alert",className:"note bad",children:r}),s&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"note",role:"status",children:[e.jsxs("b",{children:["逐组核对通过 · 连续 ",s.normal," 拍，暂停后 ",s.delayed," 拍"]}),e.jsxs("p",{children:["两轮各从外部接收 ",a.transfers," 次，交出 ",a.groups," 组。第二轮多等了 3 拍，数据和顺序都没变。"]})]}),e.jsx("div",{className:"memory-holds","aria-label":"第二轮的第一组数据",role:"group",children:s.samples.map(({tick:i,word:o,taken:n})=>e.jsxs("div",{children:[e.jsxs("b",{children:["T",i]}),e.jsx("code",{children:o}),e.jsx("span",{children:n?"接收":"等待"})]},i))}),e.jsx("p",{children:"看第二轮的第一组。三个格子里的十六进制数相同。发送端一直举着「有数据」牌（valid），直到接收端也举起「能接收」牌（ready），这组才交出去。"})]}),e.jsxs("details",{children:[e.jsx("summary",{children:"查看存储源码与复现方法"}),e.jsx("p",{children:"解压 ZIP，按 README.txt 运行。weight_feed.sv 负责供数，tb.sv 送入 64 个测试值并逐组检查。仿真通过后下载会附上日志。"}),e.jsx("pre",{tabIndex:0,children:$(l)["weight_feed.sv"]}),s&&e.jsx("pre",{tabIndex:0,children:s.log})]}),e.jsx("p",{children:"这里只验证供数接口，每交出一组就算一个计算拍，不执行乘加。工坊核心在启动时一次保存全部权重，没有这条外部供数线路。"})]})}function be({onReady:l}){const[t,p]=j.useState(7),[s,c]=j.useState(1),r=K(4,900),x=le(t,s),a=x[r.tick-1],h=t+s;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"bit-column",children:[[["A",t,p],["B",s,c]].map(([i,o,n])=>e.jsxs("div",{className:"number-row",children:[e.jsxs("b",{children:[i," = ",o]}),[3,2,1,0].map(u=>e.jsxs("button",{"aria-pressed":!!D(o,u),onClick:()=>{n(o^1<<u),r.go(0)},children:[e.jsxs("span",{className:"visually-hidden",children:[i," 面值 ",2**u,"，当前"," "]}),D(o,u)," ",e.jsxs("small",{children:["× ",2**u]})]},u))]},i)),e.jsxs("div",{className:"number-row carry-row",children:[e.jsx("b",{children:"进位"}),[3,2,1,0].map(i=>e.jsx("div",{className:r.tick===i+1?"active":"",children:r.tick>i?e.jsxs(e.Fragment,{children:[e.jsx(Z,{size:15}),x[i].carry]}):"·"},i))]}),e.jsxs("div",{className:"number-row result-row",children:[e.jsx("span",{children:r.tick===4?x[3].carry:"?"}),[3,2,1,0].map(i=>e.jsx("b",{children:r.tick>i?x[i].sum:"?"},i))]})]}),e.jsx("div",{className:"note","aria-live":"polite",children:a?e.jsxs(e.Fragment,{children:["面值 ",a.place," 这一列收到 ",a.a,"、",a.b," 和右边的进位 ",a.cin,"。合计"," ",a.expected,"，留下 ",a.sum,"，往左送 ",a.carry,"。",r.tick===4&&e.jsxs("strong",{children:[" 总和 ",h,"。"]})]}):"先从最右边开始。两个数都能改，点任意一位可翻转它。"}),e.jsx(G,{state:r,label:"步"}),e.jsx(_,{onReady:l,ok:r.tick===4&&h===16,yes:"得到 10000！四位全是 0，第五位的 1 值 16。只留四位就看不见这次进位。",no:r.tick!==4?"点上面开关，再走完四步。每步只看一列，跟着箭头往左读。":h<16?"总和还没到 16。再给其中一个数加一点。":"总和大于 16。想一想怎样让下面四个结果都为 0。"})]})}function ge({onReady:l}){const[t,p]=j.useState(4),[s,c]=j.useState(.125),[r,x]=j.useState(0),a=ne(t,s),h=a.flatMap(u=>u.cells)[r],i=2**(t-1),o=a.every(u=>u.base===u.value),n=a[0].value===a[1].value?"并列":a[0].value>a[1].value?"甲":"乙";return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"explore-options",children:[e.jsxs("div",{children:[e.jsx("b",{children:"整数位宽"}),e.jsx(v,{label:"量化位宽",value:t,set:p,items:Y.map(u=>({key:u,text:"INT"+u}))})]}),e.jsxs("div",{children:[e.jsx("b",{children:"每格大小"}),e.jsx(v,{label:"量化刻度",value:s,set:c,items:ce.map(u=>({key:u,text:String(u)}))})]})]}),e.jsx("p",{children:"三个输入都是 1，起始分 0。前三列是权重，最右边是总分。箭头上面是原值，下面是读回的值。点一个权重看过程。"}),e.jsx("div",{className:"decimal-matrix",children:a.map((u,b)=>e.jsxs("div",{children:[e.jsx("b",{children:"甲乙"[b]}),u.cells.map((d,m)=>e.jsxs("button",{onClick:()=>x(b*3+m),"aria-pressed":r===b*3+m,className:d.delta?"changed":"",children:[e.jsxs("span",{className:"visually-hidden",children:["甲乙"[b]," 第 ",m+1," 个权重，从"," "]}),e.jsx("span",{children:d.value}),e.jsx(S,{size:14}),e.jsx("span",{className:"visually-hidden",children:" 变为 "}),e.jsx("b",{children:d.restored})]},m)),e.jsxs("div",{className:"decimal-score",children:[e.jsx("span",{children:u.base}),e.jsx(S,{size:14}),e.jsx("b",{children:u.value})]})]},b))}),e.jsxs("div",{className:"scale-view",children:[e.jsxs("h3",{children:["甲乙"[Math.floor(r/3)]," · 第 ",r%3+1," 个权重"]}),e.jsxs("div",{className:"scale-rail",children:[e.jsxs("div",{children:[e.jsxs("em",{children:["除以 ",s,"，取整"]}),e.jsx("b",{children:h.nearest})]}),e.jsx(y,{}),e.jsxs("div",{children:[e.jsx("em",{children:"存入整数"}),e.jsx("b",{children:h.code})]}),e.jsx(y,{}),e.jsxs("div",{children:[e.jsxs("em",{children:["乘回 ",s]}),e.jsx("b",{children:h.restored})]})]}),e.jsxs("p",{children:["INT",t," 能存 −",i," 到 ",i-1,"，按当前刻度可还原 −",i*s," 到"," ",(i-1)*s,"。",h.clipped?"超出了范围，只好取最近的端点。":h.delta?"落在两格之间，取最近的格子，正好一半时向远离 0 的方向取整。":"正好落在可用刻度上，读回时没有误差。"]})]}),e.jsxs("div",{className:"note",children:["原来甲得 1.75，乙得 1.5，甲领先。现在是 ",e.jsx("b",{children:n==="并列"?n:n+"领先"}),"。",n==="乙"?"排序被改变了！试试扩大每格的间距。":o?"两组分数都准确还原了。":"赢家没有变，但分数和原来有差别。"]}),e.jsx(_,{ok:t===4&&o,onReady:l,yes:"选择四位、每格 0.25。这六个数既装得下，又落在刻度上。换一批权重，最佳刻度可能不同。",no:t===8?"试试用一半的位数，保留这两项原始分数。":s>.25?"刻度可能太粗了。观察 0.75 能否被准确还原。":"刻度很细，却有数装不下。看看甲的第一个权重 1.5。"})]})}function ve({onReady:l}){const[t,p]=j.useState("systolic"),[s,c]=j.useState(0),[r,x]=j.useState([]),a=K(N(t),950),h=w[s].x,i=L(h,t,a.tick),o=a.tick===a.last,n=d=>r.includes(d)||t===d&&o,u=d=>{d!==t&&(o&&!r.includes(t)&&x([...r,t]),p(d),a.go(0))},b=i.filter(d=>d.active).length;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"explore-options",children:[e.jsxs("div",{children:[e.jsx("b",{children:"接法"}),e.jsx(v,{label:"阵列接法",items:[{key:"broadcast",text:"广播"},{key:"systolic",text:"接力传递"}],value:t,set:u})]}),e.jsxs("div",{children:[e.jsx("b",{children:"样例"}),e.jsx(v,{label:"阵列输入",items:w.map((d,m)=>({key:m,text:d.name})),value:s,set:d=>{d!==s&&(c(d),a.go(0),x([]))}})]})]}),e.jsx("p",{children:t==="broadcast"?"输入沿同一行同时送达，权重沿同一列同时送达。四个方块都能在第一拍起算。":"每拍把输入往右传一格，把权重往下传一格。第二行输入和第二列权重都晚一拍出发，同一项才能正好相遇。"}),e.jsxs("div",{className:"pe-grid",children:[e.jsxs("span",{className:"pe-corner",children:["输入 →",e.jsx("br",{}),"权重 ↓"]}),k.map((d,m)=>e.jsxs("div",{className:"pe-label",children:["权重 ","甲乙"[m],e.jsx("code",{children:d.join(" ")}),e.jsx(S,{size:17})]},m)),[0,1].map(d=>e.jsxs("div",{className:"pe-line",children:[e.jsxs("div",{className:"pe-label",children:["图 ",d+1,e.jsx("code",{children:h[d].join(" ")}),e.jsx(y,{size:17})]}),i.slice(d*2,d*2+2).map(m=>e.jsxs("div",{className:"pe"+(m.active?" on":m.done?" done":""),children:[e.jsx("small",{children:m.active?"第 "+(m.index+1)+" 项":m.done?"已算完":"等数据"}),e.jsx("code",{children:m.active?m.a+" × "+(m.w<0?"("+m.w+")":m.w):"—"}),e.jsxs("b",{children:["累计 ",m.sum]})]},m.j))]},d))]}),e.jsxs("div",{className:"note pe-status",children:[e.jsxs("b",{children:["本拍工作 ",b," / 4 格 · 已做 ",i.reduce((d,m)=>d+m.used,0)," / 16 次乘加"]}),e.jsx("p",{children:a.tick?o?`四个结果都出来了。图 1 得 ${i[0].sum}、${i[1].sum} 分，图 2 得 ${i[2].sum}、${i[3].sum} 分。`:i[3].active?`右下角刚算出 ${i[3].previous} + ${i[3].a} × (${i[3].w}) = ${i[3].sum}。`:"左上角已经开始了，右下角还在等。":"先盯住右下角。两种接法中，它最早在哪一拍拿到数据？"})]}),e.jsx(G,{state:a}),e.jsx("div",{className:"flow-record",children:["broadcast","systolic"].map(d=>e.jsxs("span",{children:[d==="broadcast"?"广播":"接力","　",n(d)?N(d)+" 拍":"待观察"]},d))}),e.jsx(_,{ok:n("systolic")&&n("broadcast"),onReady:l,yes:"四个答案相同。接力方式的右下角要等两拍，它从第 3 拍算到第 6 拍。多出来的时间花在传递数据。相邻连接也能减少一条线需要直接送达的地方。",no:o?"记下四个数，再切换上方的接法，从头走完同一组输入。":"切换样例会清空对比。先走完当前接法，再换一种。"}),e.jsx(he,{sample:s},s)]})}function ye({onReady:l}){const[t,p]=j.useState(2),[s,c]=j.useState(8),[r,x]=j.useState(8),[a,h]=j.useState(4),[i,o]=j.useState(!1),n=U(t,s,r,a),u=Math.max(n.stream,n.buffered),b=t===4&&s===8&&r===8&&a===4,d=g=>({width:100*g/u+"%"}),m=n.stream-n.buffered;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"explore-options",children:[e.jsxs("div",{children:[e.jsx("b",{children:"并行通道"}),e.jsx(v,{label:"并行通道",value:t,set:p,items:de.map(g=>({key:g,text:g+" 条"}))})]}),e.jsxs("div",{children:[e.jsx("b",{children:"单个权重"}),e.jsx(v,{label:"权重位宽",value:s,set:c,items:Y.map(g=>({key:g,text:"INT"+g}))})]}),e.jsxs("div",{children:[e.jsx("b",{children:"外部每拍"}),e.jsx(v,{label:"每拍外部带宽",value:r,set:x,items:oe.map(g=>({key:g,text:g+" 位"}))})]}),e.jsxs("div",{children:[e.jsx("b",{children:"连续处理"}),e.jsx(v,{label:"图片数",value:a,set:h,items:[1,2,4,8].map(g=>({key:g,text:g+" 张"}))})]})]}),e.jsxs("div",{className:"memory-explain",children:[e.jsxs("h3",{children:["算一次，需要 ",n.demand," 位权重"]}),e.jsx("div",{className:"weight-port",style:{gridTemplateColumns:"repeat("+n.demand/s+",minmax(0,1fr))"},children:Array.from({length:t},(g,f)=>e.jsxs("span",{children:[s," 位"]},f))}),e.jsx("div",{className:"weight-bus",style:{gridTemplateColumns:"repeat("+n.group+",minmax(0,1fr))"},children:Array.from({length:n.group},(g,f)=>e.jsx("span",{children:f+1},f))}),e.jsxs("p",{children:["每条通道要一个权重，",t," × ",s," = ",n.demand," 位。外部每拍送 ",r," 位，凑齐这一组要"," ",e.jsxs("b",{children:[n.group," 拍"]}),"。"]})]}),e.jsxs("div",{className:"memory-charts",children:[e.jsxs("div",{children:[e.jsxs("b",{children:["随用随取　",n.stream," 拍"]}),e.jsxs("span",{children:["等数据 ",n.wait," + 计算 ",n.compute]})]}),e.jsxs("div",{className:"time-rail",children:[e.jsx("i",{style:d(n.wait)}),e.jsx("b",{style:d(n.compute)})]}),e.jsxs("div",{children:[e.jsxs("b",{children:["先存再用　",n.buffered," 拍"]}),e.jsxs("span",{children:["预装 ",n.preload," + 计算 ",n.compute]})]}),e.jsxs("div",{className:"time-rail",children:[e.jsx("i",{style:d(n.preload)}),e.jsx("b",{style:d(n.compute)})]})]}),e.jsxs("p",{children:["橙色是额外搬运时间，绿色是计算。",m===0?"两种方案刚好一样长。":m>0?"先存再用省 "+m+" 拍。":"随用随取快 "+-m+" 拍。","先存再用还需要为权重留出 ",n.storage," 位片上存储。"]}),e.jsxs("details",{children:[e.jsx("summary",{children:"这些拍数怎么算？"}),e.jsxs("p",{children:["每张图做 64 次乘加，",t," 条通道并行，",a," 张需要 ",n.compute," ","个计算拍。随用随取每组需要 ",n.group," 拍，最后一拍到齐就算，不提前取下一组。所以总数是"," ",n.group," × ",n.compute,"。"]}),e.jsxs("p",{children:["先存再用把 64 个权重一次搬进芯片，先花 ",n.storage," ÷ ",r," = ",n.preload," ","拍。假设本地存储每拍都能供应全部通道，预装和运算不重叠。连续处理同一套权重时只需要预装一次。"]})]}),e.jsx(v,{label:"选择权重来源",value:i,set:o,items:[{key:!1,text:"随用随取"},{key:!0,text:"先存再用"}]}),e.jsx(_,{ok:b&&i,onReady:l,yes:"先花 64 拍装好权重，四张图各算 16 拍，总共 128 拍。把图片数改为 1，看看这笔预装成本还划算吗？",no:b?"当前做法需要 256 拍。重复使用的权重可以放在哪里？":"先对齐委托。四条通道，每个权重 8 位，外部每拍送 8 位，连续处理 4 张图。"}),e.jsx(je,{lanes:t,bits:s,port:r,images:a,cache:i},[t,s,r,a,i].join("-"))]})}const we=[be,ge,ve,ye];function Ne({id:l,s:t,complete:p}){const s=l-1,c=E[s],r=we[s];return e.jsx("div",{className:"page-bg",children:e.jsxs("div",{className:"wrap explore-page "+I[s].color,children:[e.jsxs("div",{className:"row between",children:[e.jsxs("a",{href:Q(c.lesson),className:"text-link",children:[e.jsx(Z,{size:17}),"回到第 ",T(c.lesson)," 课"]}),e.jsxs("a",{href:"#/progress",className:"text-link",children:["拓展实验 ",t.explored.length," / 4",e.jsx(y,{size:16})]})]}),e.jsx("nav",{"aria-label":"拓展实验",children:E.map((x,a)=>e.jsxs("a",{className:I[a].color,"aria-current":l===a+1?"page":void 0,href:R(a+1),children:[t.explored.includes(a+1)?e.jsx(X,{size:17}):e.jsx("span",{children:T(a+1)}),x.short]},a))}),e.jsxs("div",{className:"row explore-title",children:[e.jsx(ee,{idx:s}),"选学 · 拓展实验",t.explored.includes(l)&&e.jsxs("b",{children:[e.jsx(se,{size:16})," 已完成"]})]}),e.jsx("h1",{children:c.title}),e.jsx("p",{children:c.intro}),e.jsxs("section",{className:"panel explore-play",children:[e.jsxs("h2",{children:[e.jsx(ae,{}),c.task]}),e.jsx(r,{onReady:p})]}),e.jsxs("div",{className:"explore-scope",children:[e.jsx(te,{size:20}),c.scope]}),e.jsxs("div",{className:"row between explore-end",children:[e.jsxs("a",{className:"text-link",href:ie(l),children:["课后项目 · ",re[s].title,e.jsx(y,{size:16})]}),l<4?e.jsxs("a",{href:R(l+1),className:"text-link",children:["下一个拓展",e.jsx(y,{size:16})]}):e.jsxs("a",{href:"#/studio",className:"text-link",children:["打开芯片工坊",e.jsx(y,{size:16})]})]})]})})}export{Ne as default};
