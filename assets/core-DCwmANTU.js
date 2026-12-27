import{bP as $,bQ as m,ak as L,al as x,p as _}from"./index-BXv8R8bG.js";import{r as V}from"./report-hePqH47Z.js";function R(e){return`\`timescale 1ns/1ps
\`default_nettype none
// Teaching execution slice, not a processor or a full implementation of V.
// VLEN=128, LMUL=1, vstart=0, tu, mu. Operands come from an external register file.
// The supported instruction form is v{add,sub}.vv v4, v2, v3 [, v0.t].
module rvv_core(
  input wire clk, rst_n, start,
  input wire [31:0] instr,
  input wire [2:0] vsew,       // vtype.vsew: 000=e8, 001=e16, 010=e32
  input wire [4:0] vl,
  input wire [15:0] v0,
  input wire [127:0] vs2, vs1, old_vd,
  output reg busy, done, error,
  output reg [127:0] vd
);
  localparam integer LANES = ${e};

  // 1. Decode OPIVV. This adapter only has ports for v2/v3/v4.
  wire [5:0] funct6 = instr[31:26];
  wire valid_op = (funct6 == 6'b000000 || funct6 == 6'b000010) &&
                  instr[14:12] == 3'b000 && instr[6:0] == 7'h57;
  wire valid_ports = instr[24:20] == 5'd2 && instr[19:15] == 5'd3 &&
                     instr[11:7] == 5'd4;
  wire valid_length = (vsew == 0 && vl <= 16) ||
                      (vsew == 1 && vl <= 8) || (vsew == 2 && vl <= 4);

  reg [127:0] a_q, b_q;
  reg [15:0] mask_q;
  reg [4:0] len_q, base;
  reg [2:0] width_q;
  reg sub_q, vm_q, bad_q;

  // 2. Each lane has one adder. Subtraction uses x + (~y) + 1.
  // The low SEW bits are kept, so no carry crosses element boundaries.
  wire [LANES*8-1:0] data8, en8;
  wire [LANES*16-1:0] data16, en16;
  wire [LANES*32-1:0] data32, en32;
  genvar p;
  generate for (p=0; p<LANES; p=p+1) begin: lane
    wire active = (base + p < len_q) && (vm_q || mask_q[p]);
    wire [31:0] x = width_q == 0 ? {24'b0, a_q[p*8 +: 8]} :
                    width_q == 1 ? {16'b0, a_q[p*16 +: 16]} : a_q[p*32 +: 32];
    wire [31:0] y = width_q == 0 ? {24'b0, b_q[p*8 +: 8]} :
                    width_q == 1 ? {16'b0, b_q[p*16 +: 16]} : b_q[p*32 +: 32];
    wire [31:0] result = x + (y ^ {32{sub_q}}) + sub_q;
    assign data8[p*8 +: 8] = result[7:0];
    assign data16[p*16 +: 16] = result[15:0];
    assign data32[p*32 +: 32] = result;
    assign en8[p*8 +: 8] = {8{active}};
    assign en16[p*16 +: 16] = {16{active}};
    assign en32[p*32 +: 32] = {32{active}};
  end endgenerate

  // 3. Write only the active elements in this group. All others keep old vd.
  wire [7:0] offset = {3'b000,base} << (3 + width_q);
  wire [127:0] data = width_q == 0 ? data8 : width_q == 1 ? data16 : data32;
  wire [127:0] enables = width_q == 0 ? en8 : width_q == 1 ? en16 : en32;
  wire [127:0] writes = enables << offset;

  // 4. Capture one request at T0. Busy ignores start, including on the
  // last compute edge. The following edge can accept another request.
  always @(posedge clk) begin
    if (!rst_n) begin
      busy <= 0;
      done <= 0;
      error <= 0;
      vd <= 0;
      base <= 0;
      a_q <= 0;
      b_q <= 0;
      mask_q <= 0;
      len_q <= 0;
      width_q <= 0;
      vm_q <= 0;
      sub_q <= 0;
      bad_q <= 0;
    end else begin
      done <= 0;
      error <= 0;
      if (!busy) begin
        if (start) begin
          busy <= 1;
          base <= 0;
          a_q <= vs2;
          b_q <= vs1;
          mask_q <= v0;
          len_q <= vl;
          width_q <= vsew;
          vm_q <= instr[25];
          sub_q <= (funct6 == 6'b000010);
          bad_q <= !(valid_op && valid_ports && valid_length);
          vd <= old_vd;
        end
      end else if (bad_q || len_q == 0) begin
        // Our local protocol: report invalid inputs in one cycle, never write.
        busy <= 0;
        done <= 1;
        error <= bad_q;
      end else begin
        vd <= (vd & ~writes) | ((data << offset) & writes);
        if (base + LANES >= len_q) begin
          busy <= 0;
          done <= 1;
        end else begin
          base <= base + LANES;
          mask_q <= mask_q >> LANES;
          a_q <= a_q >> (LANES * (8 << width_q));
          b_q <= b_q >> (LANES * (8 << width_q));
        end
      end
    end
  end
endmodule
\`default_nettype wire
`}function w(e){const n=e.op==="sub"?2:0,t=e.masked?0:1;return n<<26|t<<25|2<<20|98304|512|87}function v(e){return Math.max(1,Math.ceil(e.vl/e.lanes))}function k(e){const n=2**e.sew;return e.old.map((t,r)=>r>=e.vl||e.masked&&!(e.mask&1<<r)?t:((e.op==="add"?e.a[r]+e.b[r]:e.a[r]-e.b[r])+n)%n)}function q(e){const n=k(e),t=v(e);return Array.from({length:t},(r,a)=>{const o=a*e.lanes,s=Math.min(o+e.lanes,e.vl);let i=0;for(let l=o;l<s;l++)(!e.masked||e.mask&1<<l)&&(i|=1<<l);const d=a+1;return{tick:d,busy:d<t,done:d===t,writeMask:i,output:n.map((l,c)=>c<s?l:e.old[c])}})}const y=[8,16,32],C=8,f=1+y.reduce((e,n)=>e+(128/n+1)*4,0)+C,g=(e,n=8)=>e.toString(16).padStart(n,"0"),b=(e,n)=>_(e,n).split("'h")[1].replaceAll("_","");function S(e){const n=[e];for(const s of y){const i=128/s,d=2**s-1,l=(c,h)=>Array.from({length:i},(u,p)=>c[p]??(p+1)*h%(d+1));for(const c of["add","sub"])for(const h of[!1,!0])for(let u=0;u<=i;u++){const p=[21845,65535,0,43690,37740][u%5];n.push({sew:s,op:c,masked:h,vl:u,lanes:e.lanes,mask:h?c==="add"?p:p^65535:0,a:l([d,0,d-1,2**(s-1)],35243),b:l([1,1,d,2**(s-1)],42861),old:Array.from({length:i},(P,T)=>d-35-T)})}}const t=n.map(s=>({test:s,instr:w(s),vsew:y.indexOf(s.sew),vl:s.vl,latency:v(s),error:0,result:k(s)})),r=t.at(-1),a=[...[0,12,26,20,15,7].map(s=>({instr:r.instr^1<<s})),{vsew:3},{vl:5}],o=t.splice(-2);return t.concat(a.map(s=>({...r,...s,latency:1,error:1,result:r.test.old})),o)}function N(e){const n=S(e).map(({test:t,instr:r,vsew:a,vl:o,latency:s,error:i,result:d})=>`    check_case(32'h${g(r)}, 3'd${a}, 5'd${o}, 16'h${g(t.mask,4)}, ${_(t.a,t.sew)}, ${_(t.b,t.sew)}, ${_(t.old,t.sew)}, ${s}, 1'b${i}, ${_(d,t.sew)});`);return`\`timescale 1ns/1ps
\`default_nettype none
module tb;
  localparam integer LANES = ${e.lanes};
  reg clk=0, rst_n=0, start=0;
  reg [31:0] instr=0;
  reg [2:0] vsew=0;
  reg [4:0] vl=0;
  reg [15:0] v0=0;
  reg [127:0] vs2=0, vs1=0, old_vd=0;
  wire busy, done, error;
  wire [127:0] vd;
  rvv_core dut(.clk(clk), .rst_n(rst_n), .start(start), .instr(instr),
    .vsew(vsew), .vl(vl), .v0(v0), .vs2(vs2), .vs1(vs1), .old_vd(old_vd),
    .busy(busy), .done(done), .error(error), .vd(vd));
  always #5 clk=!clk;
  integer n=0;
  task check_case;
    input [31:0] cmd;
    input [2:0] width_code;
    input [4:0] len;
    input [15:0] mask;
    input [127:0] a,b,prior;
    input integer latency;
    input bad;
    input [127:0] expected;
    integer tick, processed_bits;
    reg [127:0] prefix, partial;
    begin
      instr=cmd; vsew=width_code; vl=len; v0=mask;
      vs2=a; vs1=b; old_vd=prior; start=1;
      @(negedge clk);
      if ({busy,done,error} !== 3'b100 || vd !== prior) $fatal(1,"START %0d",n);
      if (n==0) $display("RVV %h %0d %0d ${e.lanes} %h %h %h %h",instr,vsew,vl,v0,vs2,vs1,old_vd);
      // Leave the first waveform easy to read. Stress snapshot isolation on
      // later requests, with extra starts on the first or final busy edge.
      if(n!=0) begin
        instr=~cmd; vsew=7; vl=31; v0=~mask;
        vs2=~a; vs1=~b; old_vd=~prior;
      end
      for(tick=1;tick<=latency;tick=tick+1) begin
        start=(n%3==1 && tick==1) || (n%3==2 && tick==latency);
        @(negedge clk);
        if(busy !== (tick<latency) || done !== (tick==latency) ||
           error !== (bad && tick==latency)) $fatal(1,"TIMING %0d T%0d",n,tick);
        // A future group must still show old vd, even when a later write
        // would have hidden the mistake before the final result check.
        if (tick<latency) begin
          processed_bits=tick*LANES*(8 << width_code);
          prefix={128{1'b1}} >> (128-processed_bits);
          partial=(expected & prefix) | (prior & ~prefix);
          if(vd !== partial) $fatal(1,"PARTIAL %0d T%0d got=%h want=%h",n,tick,vd,partial);
        end
        if(n==0) $display("TRACE %0d %b %b %h",tick,busy,done,vd);
      end
      if(vd !== expected) $fatal(1,"VALUE %0d got=%h want=%h",n,vd,expected);
      $display("CHECK %0d %0d %b %h",n,latency,error,vd);
      start=0;
      // Consecutive requests alternate with a cycle checking output hold.
      if(n%2==1 || n==${n.length-1}) begin
        @(negedge clk);
        if({busy,done,error} !== 3'b000 || vd !== expected) $fatal(1,"HOLD %0d",n);
      end
      n=n+1;
    end
  endtask
  initial begin
    if ($test$plusargs("waves")) begin
      $dumpfile("rvv.vcd");
      $dumpvars(0,tb);
    end
    repeat(2) @(negedge clk);
    if({busy,done,error,vd} !== 0) $fatal(1,"RESET");
    // Start, abort by synchronous reset, then begin the checked cases.
    rst_n=1; start=1; instr=32'h02218257; vl=16; old_vd=~128'b0;
    @(negedge clk);
    if(busy !== 1) $fatal(1,"ABORT_START");
    rst_n=0; start=0;
    @(negedge clk);
    if({busy,done,error,vd} !== 0) $fatal(1,"ABORT");
    rst_n=1;
    // cmd, vsew, vl, mask, v2, v3, old v4, latency, error, expected v4
${n.join(`
`)}
    $display("PASS %0d cases, ${v(e)} compute cycles",n);
    $finish;
  end
  initial begin
    #100000;
    $fatal(1,"TIMEOUT");
  end
endmodule
\`default_nettype wire
`}function A(e){const n=$({format:m,design:e});return{"rvv_core.sv":R(n.lanes),"tb.sv":N(n)}}function E(e,n){const t=n.split(/\r?\n/).filter(o=>/^(RVV|TRACE|CHECK|PASS|FATAL)\b/.test(o)),r=[`RVV ${g(w(e))} ${y.indexOf(e.sew)} ${e.vl} ${e.lanes} ${g(e.mask,4)} ${b(e.a,e.sew)} ${b(e.b,e.sew)} ${b(e.old,e.sew)}`];for(const o of q(e))r.push(`TRACE ${o.tick} ${+o.busy} ${+o.done} ${b(o.output,e.sew)}`);for(const[o,s]of S(e).entries())r.push(`CHECK ${o} ${s.latency} ${s.error} ${b(s.result,s.test.sew)}`);if(r.push(`PASS ${f} cases, ${v(e)} compute cycles`),r.length!==t.length)throw new Error("RVV 仿真日志不完整，请重新验证。");const a=r.findIndex((o,s)=>o!==t[s]);if(a!==-1)throw new Error(`RVV 第 ${a+1} 条仿真记录与当前设计不一致，请重新验证。`)}const O=`.PHONY: test waves synth gate

test:
	iverilog -g2012 -s tb -o rvv.vvp rvv_core.sv tb.sv
	vvp rvv.vvp

waves:
	iverilog -g2012 -s tb -o rvv.vvp rvv_core.sv tb.sv
	vvp rvv.vvp +waves

synth:
	yosys -p 'read_verilog -sv rvv_core.sv; synth -top rvv_core; check -assert; stat; write_verilog -noattr rvv.netlist.v'

gate: synth
	iverilog -g2012 -s tb -o gate.vvp rvv.netlist.v tb.sv
	vvp gate.vvp
`;function M(e){const n=128/e.sew,t=k(e).map((r,a)=>{const o=a>=e.vl?"尾部保留":e.masked&&!(e.mask&1<<a)?"掩码保留":e.op==="sub"?"相减":"相加";return`| ${a} | ${a<e.vl?"T"+(Math.floor(a/e.lanes)+1):"—"} | ${e.a[a]} | ${e.b[a]} | ${e.old[a]} | ${e.mask>>>a&1} | ${o} | ${r} |`});return`# 我的 RVV 向量加减执行单元

    v${e.op}.vv v4, v2, v3${e.masked?", v0.t":""}

本次指令为 0x${g(w(e))}，SEW = ${e.sew}，vl = ${e.vl}，VLMAX = ${n}。每拍最多处理 ${e.lanes} 个位置，T0 锁存，T${v(e)} 完成。位宽、长度和通道数不在这条算术指令里。

双击 report.html，在浏览器中离线查看输入、逐拍写回和验证范围，也可以打印成 A4 复盘页。

## 读懂我的结果

| 元素 | 处理拍 | v2 | v3 | 原 v4 | v0 位 | 操作 | 新 v4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
${t.join(`
`)}

表里都是无符号十进制数。第 0 个元素放在总线最低位，日志中十六进制串的最右边。每个元素独立保留计算结果的低 ${e.sew} 位。例如在 8 位下，255 + 1 得到 0，0 − 1 得到 255。减法顺序是 v2 减 v3。vl 为 0 时全部保留，控制器仍用一拍回复。

打开 trace.csv，每行对应一个计算拍。busy 表示忙碌，done 为 1 时结果有效。write_mask 根据本拍的位置、vl 和 v0 推算，最右一位对应元素 0。即使算出的值恰好与旧值相同，允许写入的位置仍标 1。v4_0 到 v4_${n-1} 是与仿真逐拍核对过的寄存器快照。

## 自己复验

把 design.json 导回网站可以还原设计，需重新仿真。simulation.log 是本次仿真记录。TRACE 依次记录拍号、busy、done 和当拍的 v4；CHECK 依次记录样例号、计算拍数、error 和最终 v4。测试台 tb.sv 预存软件参考答案。首例检查你的输入，之后覆盖 124 种 SEW、vl、运算和掩码开关组合，另有 8 组不支持的请求。共 ${f} 例，不穷举所有元素取值。

安装 Icarus Verilog、Make 和 Yosys，在解压目录中任选一条命令。

- **make test** 运行 RTL 仿真，结尾应出现 PASS ${f} cases, ${v(e)} compute cycles。拍数指首例。
- **make waves** 生成 rvv.vcd，用 GTKWave 查看 start、busy、done、error 和 vd。
- **make synth** 把 rvv_core.sv 综合成通用逻辑网表 rvv.netlist.v。
- **make gate** 重新综合后，用相同的测试台复查网表。此处没有物理时延和板卡测试。

读波形时，先找到 rst_n 第二次从 0 变成 1 的位置。前面是故意打断计算的复位检查。之后第一个上升沿是你这组数据的 T0，下一拍就是表中的 T1。后续样例会故意改变输入、忙时再发 start，并在报错后立即发出合法指令，检查锁存、拒收和恢复。

## 电路接口与范围

- 顶层 rvv_core 的 clk 为上升沿时钟，rst_n 为低有效同步复位。busy 为 0 时给 start 一个上升沿，同时送入 instr、vsew、vl、v0、vs2、vs1 和 old_vd。忙时请求被忽略，完成后的下一拍可再启动。
- instr 是 32 位 OP-V 指令。位 31:26 为 funct6，000000 表示加、000010 表示减。第 25 位 vm 为 1 时忽略掩码，为 0 时按 v0.t 选择。位 24:20、19:15 和 11:7 对应 v2、v3 和 v4。位 14:12 为 000，低 7 位为 0x57。
- VLEN 固定为 128 位，LMUL=1、vstart=0。独立输入 vsew 取 000、001、010，分别代表 8、16、32 位。vl 取 0 至 128/SEW。v0 只需最低 16 位，位 i 控制元素 i。尾部和掩码关闭的位置保留原值（tu、mu）。
- 本设计固定 ${e.lanes} 条物理通道，按组推进。仅 done 为 1 且 error 为 0 时提交完整的 vd。done 仅高一拍。操作码、funct3、funct6、三个寄存器号、位宽或长度超出本模块范围时，一拍后 done 与 error 同时拉高，vd 保持传入的旧值。此错误接口、延迟和寄存器号限制都是教学设计约定。
- 这里只实现两条指令的一部分配置。通过端口直接提供寄存器数据，未包含取指、寄存器文件、配置指令、访存、异常处理或完整的 RVV 实现。

可对照 [RISC-V 向量扩展 1.0 规范](https://docs.riscv.org/reference/isa/v20260120/unpriv/v-st-ext.html) 和 [官方指令编码表](https://github.com/riscv/riscv-opcodes/blob/master/extensions/rv_v#L235-L237)。
`}function j(e,n){const t=$({format:m,design:e});E(t,n);const r=q(t),a=[["tick","busy","done","write_mask",...t.old.map((s,i)=>`v4_${i}`)].join(","),...r.map(({tick:s,busy:i,done:d,writeMask:l,output:c})=>[s,+i,+d,"0b"+l.toString(2).padStart(c.length,"0"),...c].join(","))].join(`
`)+`
`,o={...A(t),"design.json":JSON.stringify({format:m,design:t},null,2)+`
`,"README.md":M(t),"simulation.log":n,"trace.csv":a,"report.html":V(t,r,f,w(t)),Makefile:O};return L(Object.fromEntries(Object.entries(o).map(([s,i])=>[s,x(i)])))}const W=Object.freeze(Object.defineProperty({__proto__:null,caseCount:f,checkLog:E,cycles:v,encode:w,evaluate:k,files:A,format:m,projectZip:j,readCase:$,trace:q},Symbol.toStringTag,{value:"Module"}));export{v as a,w as b,W as c,k as e,q as t};
