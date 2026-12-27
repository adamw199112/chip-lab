import{c as Y,a as O,r as N,h as I,p as J,b as h,j as e,A as D,C as K,P as b,d as U,e as v,R as Z,B as S,M as C,n as q,f as _,s as W,g as j,E as Q,i as X,S as E,t as z,L as ee,k as se,m as F,D as te,l as P,V as ne,v as G,o as ae,q as le,u as ie,w as re,x as ce,y as de,z as oe}from"./index-BXv8R8bG.js";import{B as pe,s as ue,r as fe}from"./projects-DTl9VXjM.js";const B={name:"file-check-corner",size:24,node:[["path",{d:"M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6",key:"g5mvt7"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"m14 20 2 2 4-4",key:"15kota"}]],aliases:["file-check-2"]};B.node;const me=Y(B),xe=`RTL = ../npu_core.sv ../mini_npu.sv npu_selftest.sv
.PHONY: test fault synth mapped

test:
	iverilog -g2012 -s tb_selftest -o selftest.vvp $(RTL) tb_selftest.sv
	vvp selftest.vvp

fault:
	iverilog -g2012 -DTEST_BAD_TIE -s tb_selftest -o fault.vvp $(RTL) tb_selftest.sv
	vvp fault.vvp

synth:
	yosys -p 'read_verilog -sv $(RTL); synth_ice40 -top npu_selftest -json selftest.json; check -assert; stat; write_verilog -noattr mapped.v'

mapped: synth
	iverilog -g2012 -s tb_selftest -o mapped.vvp "$(ICE40_CELLS)" mapped.v tb_selftest.sv
	vvp mapped.vvp
`;function M(s,i){const l=[i,...s.templates,0,65535],n=O(s.lanes),t=l.map(a=>N(a,s)),f=t.map(({scores:a,winner:p,tie:d},o)=>`      3'd${o}: begin
        pixels = 16'h${I(l[o])};
        expected = {1'b${+d}, 2'd${p}, ${J(a,32)}};
      end`).join(`
`),r=`\`timescale 1ns/1ps
\`default_nettype none
// Button/reset input is active low. Assert at startup with the clock running.
module npu_selftest(
  input wire clk, rst_n,
  output wire led_pass, led_fail
);
  // Asynchronous assertion, two-stage synchronous release. The NPU and
  // controller sample the resulting reset synchronously on their clock.
  reg [1:0] reset_sync;
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) reset_sync <= 2'b00;
    else reset_sync <= {reset_sync[0], 1'b1};
  end
  wire run_n = reset_sync[1];
  localparam integer LATENCY = ${n};
  localparam [1:0] SEND = 0, CHECK = 1, PASS = 2, FAIL = 3;
  reg [1:0] state;
  reg [2:0] index;
  reg [6:0] elapsed;
  reg [15:0] pixels;
  reg [130:0] expected;
  wire [127:0] scores;
  wire [1:0] winner;
  wire busy, done, tie;
  wire start = run_n && state == SEND;
  assign led_pass = run_n && state == PASS;
  assign led_fail = run_n && state == FAIL;

  mini_npu dut(
    .clk(clk), .rst_n(run_n), .start(start), .pixels(pixels),
    .busy(busy), .done(done), .scores(scores), .winner(winner), .tie(tie)
  );

  // Drawing, four templates, all dark, all lit. Expected values come from
  // the software Hamming-distance model. Score 0 is in the lowest 32 bits.
  always @* begin
    case (index)
${f}
      default: begin pixels = 0; expected = 0; end
    endcase
  end

  always @(posedge clk) begin
    if (!run_n) begin
      state <= SEND;
      index <= 0;
      elapsed <= 0;
    end else begin
      case (state)
        SEND: begin
          elapsed <= 0;
          if (!busy && !done) state <= CHECK;
          else state <= FAIL;
        end
        CHECK: begin
          // Sample the previous edge. A missing done cannot hang the tester.
          if (elapsed < LATENCY) begin
            if (busy && !done) elapsed <= elapsed + 1'b1;
            else state <= FAIL;
          end else if (done && !busy && {tie, winner, scores} == expected) begin
            if (index == 3'd${l.length-1}) state <= PASS;
            else begin
              index <= index + 1'b1;
              state <= SEND;
            end
          end else state <= FAIL;
        end
        PASS: state <= PASS;
        default: state <= FAIL;
      endcase
    end
  end
endmodule
\`default_nettype wire
`,m=`\`timescale 1ns/1ps
\`default_nettype none
module tb_selftest;
  reg clk = 0, rst_n = 0;
  wire led_pass, led_fail;
  npu_selftest board(.clk(clk), .rst_n(rst_n), .led_pass(led_pass), .led_fail(led_fail));
  always #5 clk = !clk;
  // Two reset stages, then one launch, LATENCY compute edges and one check.
  localparam integer PER_IMAGE = ${n} + 2;
\`ifdef TEST_BAD_TIE
  localparam integer EDGES = 2 + PER_IMAGE;
  localparam [1:0] LIGHTS = 2'b01;
\`else
  localparam integer EDGES = 2 + ${l.length} * PER_IMAGE;
  localparam [1:0] LIGHTS = 2'b10;
\`endif

  task reset_board;
    begin
      rst_n = 0;
      repeat (4) @(negedge clk);
      if ({led_pass, led_fail} !== 2'b00) $fatal(1, "RESET");
      rst_n = 1;
    end
  endtask

  integer i;
  reg [1:0] observed;
  initial begin
    reset_board();
    repeat (6) @(negedge clk);
    reset_board(); // interrupt the first computation and restart from case 0
\`ifdef TEST_BAD_TIE
    // Simulation only: invert the expected tie bit for the first drawing.
    force board.tie = 1'b${+!t[0].tie};
\`endif
    for (i = 1; i < EDGES; i = i + 1) begin
      @(negedge clk);
      if ({led_pass, led_fail} !== 2'b00) $fatal(1, "EARLY LED edge=%0d", i);
    end
    repeat (5) begin
      @(negedge clk);
      if ({led_pass, led_fail} !== LIGHTS) $fatal(1, "LED pass=%b fail=%b", led_pass, led_fail);
    end
    observed = {led_pass, led_fail};
    reset_board();
    $display("PASS selftest edges=%0d led_pass=%b led_fail=%b", EDGES, observed[1], observed[0]);
    $finish;
  end
  initial begin
    #100000;
    $fatal(1, "TIMEOUT");
  end
endmodule
\`default_nettype wire
`,c=`# 把我的 NPU 接到两盏灯

这里提供自检逻辑、仿真和 FPGA 综合示例。没有实板测试结果，也没有绑定开发板、引脚或时钟频率。

自检器自动送入 7 次输入。它会等到正确的一拍，再核对四个分数、最高分编号和并列标志。结果来自单独的软件模型。即使两个模板并列，只要电路按约定报告并列，这项自检仍可通过。识别准确率请看工程根目录的报告。

| 输入 | 像素编码 | 甲、乙、丙、丁的分数 | 编号 | 并列 |
| --- | --- | --- | --- | --- |
${t.map((a,p)=>`| ${["我的画布","模板甲","模板乙","模板丙","模板丁","全暗","全亮"][p]} | 0x${I(l[p])} | ${a.scores.join("、")} | ${a.winner} | ${a.tie?"是":"否"} |`).join(`
`)}

编号从 0 开始，并列时保留最小编号。当前芯片为 INT${s.bits}、${s.lanes} 条通道，每张计算 ${n} 拍。另需 1 拍启动和 1 拍检查。复位释放后先等两拍同步，完整自检共 ${2+l.length*(n+2)} 个上升沿。若完成信号缺失、早到或读数不符，自检将停在失败状态。

## 先在电脑上试灯

保留目录结构，安装 Icarus Verilog 和 Make。从工程根目录打开终端，逐行运行。

    cd fpga
    make test
    make fault

make test 应显示 led_pass=1 led_fail=0。make fault 在仿真中故意反转第一张图的并列标志，应显示 led_pass=0 led_fail=1。两次都应出现 PASS selftest，表示灯按预期响应。测试台还会在计算中途复位并检查灯能否保持。故障注入只存在于测试台。

## 尝试 FPGA 综合

安装带 iCE40 支持的 Yosys 和 ABC，仍在 fpga 目录运行。

    make synth

这一步生成 iCE40 映射结果 selftest.json 和 mapped.v。若要用 Icarus 复查映射后的逻辑，把下面路径换成 Yosys 安装目录中真实的文件路径。

    make mapped ICE40_CELLS=/path/to/yosys/ice40/cells_sim.v

该仿真没有时延回标。综合不包含布局布线、时序检查和可烧录的比特流。换用其他系列时，请用对应工具重新综合下面的三个源文件。

## 接入自己的开发板

1. 以 npu_selftest 为顶层，加入 ../npu_core.sv、../mini_npu.sv 和 npu_selftest.sv。tb_selftest.sv 只用于电脑仿真。
2. 查阅板卡原理图和厂商约束模板，指定实际器件、时钟周期、四个端口的引脚和电平标准。clk 接板载时钟，rst_n 是低电平有效复位，led_pass 和 led_fail 都按高电平点亮。若板上按键或灯的极性相反，在板级外壳中取反。
3. 完成布局布线，检查引脚与时序约束，通过后再生成板卡专用比特流并下载。仿真时钟周期只用于测试。
4. 时钟稳定后按下复位，保持至少 4 个上升沿再松开。复位或运行时两灯全灭。通过灯或失败灯会常亮，直到下次复位。若始终全灭，先检查时钟、复位和灯的极性。
5. 换了模板、位宽、通道或画布后要重新导出整份工程，让自检器中的预期值与电路一致。
`;return{"fpga/npu_selftest.sv":r,"fpga/tb_selftest.sv":m,"fpga/Makefile":xe,"fpga/README.md":c}}const he=["核对预算","画四枚印章","排查故障","验证与交付"];function y({design:s,selected:i,pick:l}){return e.jsx("div",{className:"stamp-set",children:s.templates.map((n,t)=>{const f=e.jsxs(e.Fragment,{children:[e.jsx(b,{value:n,small:!0,label:j[t]+"图案"}),j[t]]});return l?e.jsx("button",{"aria-label":"绘制印章"+j[t],"aria-pressed":i===t,onClick:()=>l(t),children:f},t):e.jsx("div",{children:f},t)})})}function ge({work:s}){return e.jsxs("div",{className:"def-work",children:[e.jsx(y,{design:s.design}),e.jsx("strong",{children:"4 路乘加 · INT4 · 16 拍"}),e.jsx("p",{children:s.reason})]})}function je({close:s}){const[i,l]=h.useState(),[n,t]=h.useState(""),[f,r]=h.useState(!1),[m,c]=h.useState(!1);async function a(d){r(!0),l(void 0),c(!1),t("");try{const o=fe(await oe(d));if(o.mode!=="custom"||!_(o.config).ok)throw new Error("工程不符合本次自绘印章任务的预算、输出或识别要求。");l(o)}catch(o){t(o instanceof Error?o.message:"读取失败，请检查工程文件。")}finally{r(!1)}}async function p(){if(i){r(!0),t(""),c(!1);try{const{config:d,drawing:o}=i;await G(d,o,{kind:"custom",samples:_(d).samples}),c(!0),t("复验通过！识别 68 / 68 张，硬件检查 71 / 71 次。")}catch(d){t(d instanceof Error?d.message:"仿真未完成，请重试。")}finally{r(!1)}}}return e.jsxs(C,{title:"复验工程",close:s,children:[e.jsx("p",{children:"解压独立毕业工程，选取 design.json。这里会重新计算分数、生成电路并运行仿真，保留你的草稿和独立设计记录。"}),e.jsx("input",{className:"file-field",type:"file",accept:".json",disabled:f,"aria-label":"选择复验文件",onChange:d=>{const o=d.target.files?.[0];o&&a(o),d.target.value=""}}),i&&e.jsxs(e.Fragment,{children:[e.jsx(y,{design:i.config}),e.jsxs("p",{children:["预算通过 · 4 条通道，每条 4 位，负分归零。工程画布的参考分数为"," ",N(i.drawing,i.config).scores.join("、"),"。"]})]}),n&&e.jsx("p",{className:m?"note":"note warn",role:"status",children:n}),e.jsxs("div",{className:"modal-actions",children:[e.jsx("button",{className:"btn outline",onClick:s,children:"返回"}),e.jsx("button",{className:"btn primary",disabled:!i||f,onClick:p,children:f?"正在复验…":"重新验证电路"})]})]})}function be({state:s,change:i,next:l}){const n=s.draft.design,[t,f]=h.useState(0),r=W(n.templates),m=n.templates.filter(Boolean).length,c=_(n),a=c.failed[0],p=d=>{const o={...n,templates:n.templates.map((x,u)=>t===u?d:x)};i({...s,draft:{...s.draft,design:o},diagnosed:!1})};return e.jsxs("section",{className:"panel",children:[e.jsx("h2",{children:"让四枚印章都经得起一个错点"}),e.jsx("p",{children:"每枚至少点亮一格。可以画四个字母，或四个方向的箭头。允许单个格子被擦掉或弄脏。"}),e.jsx(y,{design:n,selected:t,pick:f}),e.jsxs("div",{className:"def-editor",children:[e.jsx(b,{label:"编辑印章"+j[t],value:n.templates[t],onChange:p}),e.jsxs("div",{children:[e.jsxs("h3",{children:["正在画「",j[t],"」"]}),e.jsxs("p",{children:["已画 ",m," / 4 枚。点击或划过方格上色，再点一次擦除。"]}),e.jsxs("button",{className:"text-link",onClick:()=>p(0),children:[e.jsx(Q,{size:17}),"清空这枚"]})]})]}),m===4&&e.jsxs("div",{className:c.ok?"note":"note warn",role:"status",children:[e.jsxs("strong",{children:["识别 ",c.passed," / 68 张"]}),e.jsxs("p",{children:["最像的两枚是",j[r.first],"和",j[r.second],"，相差"," ",r.count," 格。",c.ok?"原图和每一种单格变化都能认对。":"试着让任意两枚至少相差三格。"]}),a&&e.jsxs("div",{className:"row",children:[e.jsx(b,{small:!0,label:"首张未认对的图",value:a.input}),e.jsxs("span",{children:["这张应该是",j[a.label],"，四类分数为"," ",N(a.input,n).scores.join("、"),"。"]})]})]}),e.jsxs("button",{className:"btn primary",disabled:!c.ok,onClick:l,children:["测试一台故障机",e.jsx(v,{})]})]})}function ve({state:s,change:i,next:l}){const n=s.draft.design,[t,f]=h.useState(null),[r,m]=h.useState(null),c=X(n),a=N(n.templates[0],n),[p,d]=h.useState(!1),o=t===1&&r===0;return e.jsxs("section",{className:"panel",children:[e.jsx("h2",{children:"模板装错了，电路会发现吗？"}),e.jsx("p",{children:"往测试机里装模板时，把乙装成了甲。你的原稿已经留好。现在送入甲的原图，先猜结果。"}),e.jsxs("div",{className:"def-fault",children:[e.jsx(b,{small:!0,label:"甲的原图",value:n.templates[0]}),e.jsx(v,{size:17}),e.jsx(y,{design:{...n,templates:n.templates.map((x,u)=>u===1?n.templates[0]:x)}})]}),e.jsx(E,{label:"预测故障结果",items:["只有甲最高","甲和乙并列","只有乙最高"].map((x,u)=>({text:x,key:u})),value:t,set:x=>{f(x),d(!1),m(null)}}),e.jsx("button",{className:"btn outline",disabled:t===null,onClick:()=>d(!0),children:"运行故障模型"}),p&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:t===1?"note":"note warn",role:"status",children:["四类得分为 ",c.scores.join("、"),"。两张模板完全相同，都会拿满分。",t!==1&&"根据分数再选一次。"]}),t===1&&e.jsxs(e.Fragment,{children:[e.jsx("h3",{children:"如果电路算出了完全相同的分数，为什么仍然认不准？"}),e.jsx(E,{label:"判断故障原因",value:r,set:m,items:["模板重复，算对也会分不清","时钟太慢","通道数不足"].map((x,u)=>({key:u,text:x}))}),r!==null&&!o&&e.jsx("p",{role:"status",className:"note warn",children:"多加通道或提高时钟，都不会改变两张模板的内容。"}),o&&e.jsxs("p",{className:"note",children:["换回你画的乙，甲原图的四类分数就会变成 ",a.scores.join("、"),"，只剩甲最高。"]}),e.jsxs("button",{className:"btn primary",disabled:!o,onClick:()=>{i({...s,diagnosed:!0}),l()},children:["换回原稿，进入验证",e.jsx(v,{})]})]})]})]})}function _e({state:s,change:i}){const l=s.draft,n=l.design,t=z(n),[f,r]=h.useState(!1),[m,c]=h.useState(null),[a,p]=h.useState(),[d,o]=h.useState(""),[x,u]=h.useState(!1),[A,w]=h.useState(!1),T=_(n),$={kind:"custom",samples:T.samples},k=N(t,n),L=T.ok&&s.budget&&s.diagnosed;async function H(){if(!(!L||f)){r(!0),o(""),p(void 0),w(!1);try{p(await G(n,t,$))}catch(g){o(g instanceof Error?g.message:"仿真未完成，请重试。")}finally{r(!1)}}}function V(){if(!(!a||!L||m!==k.scores[0]||!P(l.reason)))try{const g=ue({...ae(),config:n,drawing:t,mode:"custom"},a,{...M(n,t),"答辩记录.txt":"\uFEFF"+le(l)});ie("my-npu-design.zip",g,"application/zip"),i({...s,delivered:l}),w(!0)}catch{o("打包未完成，请重新导出。")}}return e.jsxs("section",{className:"panel",children:[e.jsx("h2",{children:"换一张图，考考自己的芯片"}),e.jsxs("div",{className:"def-probe",children:[e.jsx(b,{value:t,label:"翻转一个格子的甲",active:0}),e.jsxs("div",{children:[e.jsx("p",{children:"甲的左上角被翻转了。满分 8 分，你预计甲还能得几分？"}),e.jsx(E,{label:"预测甲的分数",value:m,set:c,items:[6,7,8].map(g=>({key:g,text:g+" 分"}))})]})]}),m!==null&&m!==k.scores[0]&&e.jsx("p",{className:"note warn",role:"status",children:"每个和原图不同的格子扣 1 分，再算一次。"}),m===k.scores[0]&&e.jsxs(e.Fragment,{children:[e.jsxs("p",{className:"note",children:["猜对了！甲乙丙丁分别得到 ",k.scores.join("、")," ","分。下一步让浏览器编译你设计的电路，检查结果是否相符。"]}),e.jsxs("button",{disabled:f,className:"btn primary",onClick:H,children:[f?e.jsx(ee,{className:"spin"}):e.jsx(se,{}),f?"正在编译与仿真…":a?"重新仿真":"验证我的设计"]})]}),d&&e.jsx("p",{role:"alert",className:"note warn",children:d}),a&&m===k.scores[0]&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"def-check",role:"status",children:[e.jsxs("b",{children:[e.jsx(S,{})," 识别 68 / 68 张"]}),e.jsxs("b",{children:[e.jsx(S,{})," 硬件 71 / 71 次"]}),e.jsxs("button",{className:"text-link",onClick:()=>u(!0),children:["查看波形",e.jsx(v,{size:16})]})]}),e.jsx("p",{children:"认图检查原图和每张图的 16 个单格变化。电路还会验证这次的画布、全暗和全亮。通过只说明这批样本满足要求。"}),e.jsxs("label",{className:"def-reason",children:["你的设计说明",e.jsx("textarea",{maxLength:F,placeholder:"我选这个通道数和位宽，是因为……如果两个印章太像，我会……",value:l.reason,onChange:g=>{w(!1),i({...s,draft:{...l,reason:g.target.value}})}}),e.jsxs("small",{children:["至少 8 个非空白字符，供同伴阅读。",l.reason.length," / ",F]})]}),e.jsxs("button",{className:"btn primary",disabled:!P(l.reason),onClick:V,children:[e.jsx(te,{}),A?"再次下载工程":"导出毕业工程"]}),A&&e.jsxs("div",{className:"note",role:"status",children:[e.jsx("b",{children:"独立设计已记录，工程已打包。"}),e.jsx("p",{children:"解压 ZIP，查看「答辩记录.txt」和 report.html。请同伴在本页选择「复验工程」，用 design.json 再跑一次。"}),e.jsxs("a",{className:"text-link",href:"#/progress",children:["查看我的作品",e.jsx(v,{size:16})]})]}),x&&e.jsx(C,{title:"毕业设计仿真报告",wide:!0,close:()=>u(!1),children:e.jsx(ne,{input:t,design:n,set:$,report:a})})]})]})}function R(s){return s.budget?_(s.draft.design).ok?s.diagnosed?3:2:1:0}function we({state:s,change:i}){const l=s.draft.design,[n,t]=h.useState(()=>R(s)),[f,r]=h.useState(null),m=R(s),c=Math.min(m,n),a=x=>{t(x);const u=document.getElementById("def-steps");u?.focus({preventScroll:!0}),u?.scrollIntoView({block:"start"})},p=s.delivered,d=p!==null&&JSON.stringify(p)===JSON.stringify(s.draft),o=JSON.stringify(l);return e.jsxs("div",{className:"page-bg",children:[e.jsxs("div",{className:"wrap def-page",children:[e.jsxs("div",{className:"row between def-nav",children:[e.jsxs("a",{className:"text-link",href:"#/chip",children:[e.jsx(D,{size:17}),"我的芯片"]}),e.jsxs("button",{className:"btn small outline",onClick:()=>r("check"),children:[e.jsx(me,{}),"复验工程"]})]}),e.jsxs("header",{className:"def-hero",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"row",children:[e.jsx(K,{size:19}),"独立毕业设计"]}),e.jsx("h1",{children:"为印章店造一颗分拣芯片"}),e.jsx("p",{children:"设计四枚印章，让芯片在一个格子出错时仍能认出它们。你要算预算、找故障，再交给同伴复验。"})]}),e.jsx("div",{className:"def-art","aria-hidden":"true",children:[38451,26214,23130,4080].map((x,u)=>e.jsx(b,{value:l.templates[u]||x,small:!0},u))})]}),e.jsxs("div",{className:"def-layout",children:[e.jsxs("div",{className:"def-side",children:[e.jsx("nav",{id:"def-steps",tabIndex:-1,"aria-label":"毕业设计步骤",children:he.map((x,u)=>e.jsxs("button",{disabled:u>m,"aria-current":c===u?"step":void 0,onClick:()=>a(u),children:[e.jsx("span",{children:u<m||u===3&&d?e.jsx(U,{size:17}):u+1}),x]},u))}),e.jsxs("div",{className:"def-help",children:[e.jsx("b",{children:"独立作品区"}),e.jsx("p",{children:"草稿自动保存，与工坊和项目 04 分开。重新打开时，需要再跑一次仿真才能导出。"}),e.jsxs("a",{href:"#/project/4",className:"text-link",children:["去项目 04 练习",e.jsx(v,{size:15})]})]})]}),e.jsxs("div",{className:"maker-work def-body",children:[c===0&&e.jsx(pe,{title:"64 次乘加，怎样按时算完？",mode:"custom",design:l,change:x=>i({...s,draft:{...s.draft,design:x},budget:!1,diagnosed:!1}),passed:!1,check:x=>{x&&(i({...s,budget:!0}),a(1))}},o),c===1&&e.jsx(be,{state:s,change:i,next:()=>a(2)}),c===2&&e.jsx(ve,{state:s,change:i,next:()=>a(3)},o),c===3&&e.jsx(_e,{state:s,change:i},o),e.jsxs("div",{className:"row between",children:[c>0?e.jsxs("button",{className:"text-link",onClick:()=>a(c-1),children:[e.jsx(D,{size:16}),"上一步"]}):e.jsx("span",{}),e.jsxs("button",{className:"text-link",onClick:()=>r("clear"),children:[e.jsx(Z,{size:15}),"重做草稿"]})]}),p&&e.jsxs("section",{className:"panel",children:[e.jsxs("h2",{children:[e.jsx(S,{size:22})," 上次交付的作品"]}),e.jsx(ge,{work:p}),e.jsx(ke,{design:p.design},JSON.stringify(p.design)),!d&&e.jsx("button",{className:"btn small outline",onClick:()=>r("clear"),children:"恢复作品到草稿"})]})]})]})]}),f==="check"&&e.jsx(je,{close:()=>r(null)}),f==="clear"&&e.jsxs(C,{title:"替换当前草稿？",close:()=>r(null),children:[e.jsxs("p",{children:["这会替换当前草稿的参数、图案和说明。",p&&"上次交付的作品仍会保留。"]}),e.jsxs("div",{className:"modal-actions",children:[e.jsx("button",{className:"btn small ghost",onClick:()=>r(null),children:"取消"}),p&&e.jsx("button",{className:"btn small outline",onClick:()=>{i({draft:p,delivered:p,budget:!0,diagnosed:!0}),r(null),a(3)},children:"恢复上次作品"}),e.jsx("button",{className:"btn small primary",onClick:()=>{i({...q(),delivered:p}),r(null),a(0)},children:"从空白开始"})]})]})]})}function ke({design:s}){const[i,l]=h.useState(!1),[n,t]=h.useState(""),[f,r]=h.useState(null);async function m(c){l(!0),t(""),r(null);try{const a=M(s,z(s)),d=(await re({"npu_core.sv":de(s),"mini_npu.sv":ce(s,{kind:"custom",samples:_(s).samples}),"npu_selftest.sv":a["fpga/npu_selftest.sv"],"tb_selftest.sv":(c?"`define TEST_BAD_TIE\n":"")+a["fpga/tb_selftest.sv"]},"tb_selftest")).match(/PASS selftest edges=(\d+) led_pass=([01]) led_fail=([01])/);if(!d||d[2]!==String(+!c)||d[3]!==String(+c))throw new Error("没有读到预期的自检灯信号。请重试。");r(c?"fail":"pass"),t("复位释放后经过 "+d[1]+" 个上升沿，"+(c?"故障灯亮。第一张图的并列标志被反转，自检电路发现了错误。":"通过灯亮。四张模板、当前画布、全暗和全亮都已核对。"))}catch(a){t(a instanceof Error?a.message:"自检仿真未完成。")}finally{l(!1)}}return e.jsxs("div",{className:"def-led",children:[e.jsx("h3",{children:"选学 · FPGA 自检灯预演"}),e.jsx("p",{children:"FPGA 是能反复配置电路的芯片。先用浏览器仿真自检电路，再试着反转并列信号，看看哪盏灯亮起。"}),e.jsxs("div",{className:"def-lights","aria-hidden":"true",children:[e.jsx("span",{className:f==="pass"?"on":"",children:"通过灯"}),e.jsx("span",{className:f==="fail"?"on":"",children:"故障灯"})]}),e.jsxs("div",{className:"row",children:[e.jsx("button",{className:"btn small outline",onClick:()=>m(!1),disabled:i,children:"正常自检"}),e.jsx("button",{className:"btn small outline",onClick:()=>m(!0),disabled:i,children:"注入故障"})]}),e.jsx("p",{role:"status",children:i?"正在仿真自检电路…":n}),e.jsx("small",{children:"工程里的 fpga 文件夹提供源码和接板说明。实际运行还要为开发板指定时钟和引脚。"})]})}export{we as default};
