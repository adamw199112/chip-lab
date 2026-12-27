import{bS as m,bT as _,ak as S,al as T,p as g}from"./index-BXv8R8bG.js";import{g as v}from"./report-hePqH47Z.js";function E(e){return`\`timescale 1ns/1ps
\`default_nettype none
// A fixed grayscale program, two four-thread warps. Thread 0 is the low byte.
// At every compute edge, warp_id, phase, group_base, both masks and writes
// describe the step just executed. Read the complete result when done is high.
module gpu_core(
  input wire clk, rst_n, start,
  input wire [3:0] length,    // 0..8
  input wire [7:0] threshold, delta,
  input wire [63:0] pixels, old_pixels,
  output reg busy, done,
  output reg [63:0] result,
  output reg warp_id,
  output reg [1:0] phase, group_base,
  output reg [3:0] bright_mask, dark_mask,
  output reg [7:0] writes
);
  localparam integer LANES = ${e};
  localparam [1:0] MASK = 0, BRIGHT = 1, DARK = 2;
  reg [63:0] pixels_q;
  reg [7:0] threshold_q, delta_q;
  reg [3:0] length_q;
  reg warp;
  reg [1:0] state, base;

  // 1. Four parallel comparisons build the two disjoint branch masks.
  wire [31:0] quad = warp ? pixels_q[63:32] : pixels_q[31:0];
  wire [3:0] lighter, darker;
  genvar i, p;
  generate for (i=0; i<4; i=i+1) begin: branch
    wire valid = (warp*4 + i < length_q);
    wire below = quad[i*8 +: 8] < threshold_q;
    assign lighter[i] = valid && below;
    assign darker[i] = valid && !below;
  end endgenerate

  // 2. A nonempty path visits every group, even if no thread in one group writes.
  wire [2:0] first = {warp, base};
  wire [3:0] active = state == BRIGHT ? bright_mask : dark_mask;
  wire [7:0] selected = warp ? {active,4'b0} : {4'b0,active};
  wire [7:0] group_bits = (8'hff >> (8-LANES)) << first;
  wire [7:0] enable = selected & group_bits;
  wire [63:0] window_data = pixels_q >> {first,3'b0};
  wire [LANES*8-1:0] lane_result;
  generate for (p=0; p<LANES; p=p+1) begin: lane
    wire [7:0] x = window_data[p*8 +: 8];
    wire [8:0] sum = {1'b0,x} + {1'b0,delta_q};
    wire [7:0] add_sat = sum[8] ? 8'hff : sum[7:0];
    wire [7:0] sub_sat = x < delta_q ? 8'd0 : x - delta_q;
    assign lane_result[p*8 +: 8] = state == BRIGHT ? add_sat : sub_sat;
  end endgenerate
  wire [63:0] aligned = lane_result << {first,3'b0};

  // 3. Snapshot at T0. A start sampled while busy, even at the final edge,
  // is ignored. Only enabled bytes overwrite the previous output image.
  integer j;
  always @(posedge clk) begin
    if (!rst_n) begin
      busy <= 0;
      done <= 0;
      result <= 0;
      writes <= 0;
      pixels_q <= 0;
      threshold_q <= 0;
      delta_q <= 0;
      length_q <= 0;
      warp <= 0;
      state <= MASK;
      base <= 0;
      warp_id <= 0;
      phase <= MASK;
      group_base <= 0;
      bright_mask <= 0;
      dark_mask <= 0;
    end else begin
      done <= 0;
      writes <= 0;
      if (!busy) begin
        if (start) begin
          busy <= 1;
          pixels_q <= pixels;
          threshold_q <= threshold;
          delta_q <= delta;
          length_q <= length;
          result <= old_pixels;
          warp <= 0;
          state <= MASK;
          base <= 0;
          warp_id <= 0;
          phase <= MASK;
          group_base <= 0;
          bright_mask <= 0;
          dark_mask <= 0;
        end
      end else begin
        warp_id <= warp;
        phase <= state;
        group_base <= base;
        if (state == MASK) begin
          bright_mask <= lighter;
          dark_mask <= darker;
          if (lighter != 0) state <= BRIGHT;
          else if (darker != 0) state <= DARK;
        end else begin
          writes <= enable;
          for (j=0; j<8; j=j+1)
            if (enable[j]) result[j*8 +: 8] <= aligned[j*8 +: 8];
          if (base + LANES < 4) base <= base + LANES;
          else if (state == BRIGHT && dark_mask != 0) begin
            base <= 0;
            state <= DARK;
          end
        end
        // 4. The next warp starts with its own mask edge, with no bubble.
        if ((state == MASK && lighter == 0 && darker == 0) ||
            (state != MASK && base + LANES >= 4 && (state == DARK || dark_mask == 0))) begin
          base <= 0;
          state <= MASK;
          if (!warp) warp <= 1;
          else begin
            busy <= 0;
            done <= 1;
          end
        end
      end
    end
  end
endmodule
\`default_nettype wire
`}function u(e){return e.pixels.map((s,t)=>t>=e.length?e.old[t]:s<e.threshold?Math.min(255,s+e.delta):Math.max(0,s-e.delta))}function h(e,s){let t=0,n=0;for(let r=0;r<4;r++){const a=4*s+r;a>=e.length||(e.pixels[a]<e.threshold?t|=1<<r:n|=1<<r)}return{bright:t,dark:n}}function d(e){let s=2;for(const t of[0,1]){const{bright:n,dark:r}=h(e,t);n&&(s+=4/e.lanes),r&&(s+=4/e.lanes)}return s}function $(e){const s=[...e.old],t=u(e),n=[];for(const r of[0,1]){let a=function(l,p,o){n.push({tick:n.length+1,warp:r,phase:l,base:p,...i,writes:o,output:[...s]})};const i=h(e,r);a("mask",0,0);for(const l of["bright","dark"])if(i[l])for(let p=0;p<4;p+=e.lanes){let o=0;for(let c=p;c<p+e.lanes;c++)if(i[l]&1<<c){const k=r*4+c;s[k]=t[k],o|=1<<k}a(l,p,o)}}return n}const w=516,f=(e,s)=>e.toString(16).padStart(s,"0"),b=e=>g(e,8).split("'h")[1].replaceAll("_",""),j=["mask","bright","dark"];function y(e){const s=[21,32,43,54,65,76,87,98],t=[e],n=[0,127,2,90,111,6,73,120],r=[128,255,254,200,130,199,240,141];for(let a=0;a<=8;a++)for(let i=0;i<2**a;i++){const l=n.map((p,o)=>i&1<<o?p:r[o]);t.push({lanes:e.lanes,length:a,threshold:128,delta:200,pixels:l,old:s})}for(const[a,i]of[[0,255],[255,255],[128,0],[1,1]])t.push({lanes:e.lanes,length:8,threshold:a,delta:i,pixels:[0,1,127,128,254,255,10,199],old:s});return t}function q(e){const s=y(e).map(t=>{const n=h(t,0),r=h(t,1);return`    check_case(4'd${t.length}, 8'd${t.threshold}, 8'd${t.delta}, ${g(t.pixels,8)}, ${g(t.old,8)}, ${g([n.bright,r.bright],4)}, ${g([n.dark,r.dark],4)}, ${d(t)}, ${g(u(t),8)});`});return`\`timescale 1ns/1ps
\`default_nettype none
module tb;
  localparam integer LANES=${e.lanes};
  reg clk=0, rst_n=0, start=0;
  reg [3:0] length=0;
  reg [7:0] threshold=0, delta=0;
  reg [63:0] pixels=0, old_pixels=0;
  wire busy, done, warp_id;
  wire [63:0] result;
  wire [1:0] phase, group_base;
  wire [3:0] bright_mask, dark_mask;
  wire [7:0] writes;
  gpu_core dut(.clk(clk),.rst_n(rst_n),.start(start),.length(length),
    .threshold(threshold),.delta(delta),.pixels(pixels),.old_pixels(old_pixels),
    .busy(busy),.done(done),.result(result),.warp_id(warp_id),.phase(phase),
    .group_base(group_base),.bright_mask(bright_mask),.dark_mask(dark_mask),.writes(writes));
  always #5 clk=!clk;
  integer n=0;

  task check_case;
    input [3:0] len;
    input [7:0] level, amount;
    input [63:0] image, prior;
    input [7:0] up, down;
    input integer latency;
    input [63:0] expected;
    integer w, path, first, j, tid, tick;
    reg [3:0] bright, dark, chosen;
    reg [7:0] want_writes;
    reg [63:0] partial;
    begin
      length=len; threshold=level; delta=amount;
      pixels=image; old_pixels=prior; start=1;
      @(negedge clk);
      if({busy,done} !== 2'b10 || result !== prior ||
         {warp_id,phase,group_base,bright_mask,dark_mask,writes} !== 0)
        $fatal(1,"START %0d",n);
      if(n==0) $display("GPU %0d %0d %0d %0d %h %h",LANES,len,level,amount,image,prior);
      // Keep the first waveform readable. Change every input for later
      // cases to verify the T0 snapshot, independently of the start pulse.
      if(n!=0) begin
        length=8-len; threshold=~level; delta=~amount; pixels=~image; old_pixels=~prior;
      end
      tick=0;
      partial=prior;
      for(w=0;w<2;w=w+1) begin
        bright=up[w*4 +: 4];
        dark=down[w*4 +: 4];
        // path 0: compute masks once; paths 1/2: sweep the entire nonempty path.
        for(path=0;path<3;path=path+1) begin
          chosen=path==0 ? 0 : path==1 ? bright : dark;
          if(path==0 || chosen!=0) begin
            for(first=0;first<(path==0 ? 1 : 4);first=first+LANES) begin
              tick=tick+1;
              start=(n%3==1 && tick==1) || (n%3==2 && tick==latency);
              want_writes=0;
              for(j=0;j<LANES;j=j+1) begin
                tid=w*4+first+j;
                if(chosen[first+j]) begin
                  want_writes[tid]=1;
                  partial[tid*8 +: 8]=expected[tid*8 +: 8];
                end
              end
              @(negedge clk);
              if(busy !== (tick<latency) || done !== (tick==latency))
                $fatal(1,"TIMING %0d T%0d",n,tick);
              if(warp_id !== w[0] || phase !== path[1:0] || group_base !== first[1:0] ||
                 bright_mask !== bright || dark_mask !== dark || writes !== want_writes)
                $fatal(1,"SCHEDULE %0d T%0d",n,tick);
              if(result !== partial) $fatal(1,"VALUE %0d T%0d got=%h want=%h",n,tick,result,partial);
              if(n==0) $display("TRACE %0d %b %0d %0d %h %h %h %h",
                tick,warp_id,phase,group_base,bright_mask,dark_mask,writes,result);
            end
          end
        end
      end
      if(tick!=latency || result !== expected) $fatal(1,"FINAL %0d",n);
      $display("CHECK %0d %0d %h",n,tick,result);
      start=0;
      // Alternate back-to-back dispatch with a check that the output is held.
      if(n%2==1 || n==${s.length-1}) begin
        @(negedge clk);
        if({busy,done,writes} !== 0 || result !== expected) $fatal(1,"HOLD %0d",n);
      end
      n=n+1;
    end
  endtask
  initial begin
    if($test$plusargs("waves")) begin $dumpfile("gpu.vcd"); $dumpvars(0,tb); end
    repeat(2) @(negedge clk);
    if({busy,done,writes,result} !== 0) $fatal(1,"RESET");
    rst_n=1; start=1; length=8; old_pixels=~64'b0;
    @(negedge clk);
    if(busy !== 1) $fatal(1,"ABORT_START");
    start=0;
    @(negedge clk);
    rst_n=0;
    @(negedge clk);
    if({busy,done,writes,result} !== 0) $fatal(1,"ABORT");
    rst_n=1;
    // length, threshold, delta, pixels, old, bright, dark, cycles, expected
${s.join(`
`)}
    $display("PASS %0d cases, ${d(e)} compute cycles",n);
    $finish;
  end
  initial begin
    #300000;
    $fatal(1,"TIMEOUT");
  end
endmodule
\`default_nettype wire
`}function x(e){const s=m({format:_,design:e});return{"gpu_core.sv":E(s.lanes),"tb.sv":q(s)}}function A(e,s){const t=s.split(/\r?\n/).filter(a=>/^(GPU|TRACE|CHECK|PASS|FATAL)\b/.test(a)),n=[`GPU ${e.lanes} ${e.length} ${e.threshold} ${e.delta} ${b(e.pixels)} ${b(e.old)}`,...$(e).map(a=>`TRACE ${a.tick} ${a.warp} ${j.indexOf(a.phase)} ${a.base} ${f(a.bright,1)} ${f(a.dark,1)} ${f(a.writes,2)} ${b(a.output)}`),...y(e).map((a,i)=>`CHECK ${i} ${d(a)} ${b(u(a))}`),`PASS ${w} cases, ${d(e)} compute cycles`];if(t.length!==n.length)throw new Error("GPU 仿真日志不完整，请重新验证。");const r=n.findIndex((a,i)=>a!==t[i]);if(r!==-1)throw new Error(`GPU 第 ${r+1} 条记录与当前设计不符，请重新验证。`)}const R=`.PHONY: test waves synth gate

test:
	iverilog -g2012 -s tb -o gpu.vvp gpu_core.sv tb.sv
	vvp gpu.vvp

waves:
	iverilog -g2012 -s tb -o gpu.vvp gpu_core.sv tb.sv
	vvp gpu.vvp +waves

synth:
	yosys -p 'read_verilog -sv gpu_core.sv; synth -top gpu_core; check -assert; stat; write_verilog -noattr gpu.netlist.v'

gate: synth
	iverilog -g2012 -s tb -o gate.vvp gpu.netlist.v tb.sv
	vvp gate.vvp
`;function K(e){const s=u(e).map((n,r)=>`| ${r} | ${e.pixels[r]} | ${e.old[r]} | ${r>=e.length?"保留旧值":e.pixels[r]<e.threshold?"提亮":"压暗"} | ${n} |`),t=(d(e)-2)*e.lanes/4;return`# 我的灰度图 SIMT 执行单元

8 个线程各负责一个像素。线程 0 到 3 组成第一个 warp，4 到 7 组成第二个。这里的 warp 是一起执行同一段程序的线程组。本教学电路固定执行下列程序，线程组大小、执行顺序和时钟开销均为本实验的设计约定。未实现通用 GPU 指令集、显存或图形流水线。

    线程编号 >= ${e.length}  → 保留旧值
    否则，像素 < ${e.threshold}  → 加 ${e.delta}，最大为 255
    否则               → 减 ${e.delta}，最小为 0

| 线程编号 | 输入 | 旧画布 | 路径 | 输出 |
| --- | --- | --- | --- | --- |
${s.join(`
`)}

双击 report.html，在浏览器中离线查看输入、逐拍写回和验证范围，也可以打印成 A4 复盘页。

## 为什么是 ${d(e)} 拍

每个 warp 先用一拍比较四个像素，生成两组 4 位掩码。先处理提亮路径，再处理压暗路径。整条路径无人执行时跳过，否则 ${e.lanes} 条物理通道需要 ${4/e.lanes} 拍扫完四个位置。即使某一拍没有像素要写入，也会经过这一拍。两组线程共 ${t} 条非空路径，用时 2 + ${t} × ${4/e.lanes} = ${d(e)} 拍。有效长度为零时仍有两拍比较。

打开 trace.csv 可以逐拍看变化。warp_id 从 0 开始，phase 的 mask、bright、dark 依次代表比较、提亮和压暗。group_base 是每组内的起始位置。bright_mask 和 dark_mask 的低 4 位对应组内四个线程，writes 的低 8 位对应整张图。掩码从右边的第 0 位读起。p0 到 p7 是当前输出快照。

## 在电脑上复查

保存包内文件的相对位置，安装 Icarus Verilog、Make 和 Yosys。在此目录打开终端，任选一条命令。

- **make test** 编译 gpu_core.sv，运行测试台 tb.sv。应显示 PASS ${w} cases, ${d(e)} compute cycles。拍数指第一个样例。
- **make waves** 生成 gpu.vcd，用 GTKWave 打开。
- **make synth** 生成通用逻辑网表 gpu.netlist.v。
- **make gate** 运行同一测试台复查综合后的网表，无物理时延回标。

读波形时，先找到 rst_n 第二次从 0 变成 1 的位置。前面是故意打断计算的复位检查。之后第一个上升沿是你这组像素的 T0，下一拍就是 trace.csv 中的 T1。后续样例会故意改变输入、忙时再发 start，核对电路是否只处理 T0 锁存的像素。

simulation.log 记录当前仿真。TRACE 逐拍给出拍号、warp_id、phase（0 比较、1 提亮、2 压暗）、group_base、两个分支掩码、写入掩码和结果。CHECK 给出样例号、拍数和结果。日志中掩码和结果按十六进制显示。第一个样例是你的输入，接着检查长度从 0 到 8 时所有 511 种有效线程分支排列，再测 4 组阈值和调整量边界。覆盖这些分支排列并不代表穷举所有灰度值。把 design.json 导回网站可重新验证。

## 接口约定

- 顶层 gpu_core 使用 clk 上升沿。低有效同步复位 rst_n 可打断计算。
- busy 为 0 时把 start 拉高一个上升沿。T0 锁存输入，T1 开始比较。length 是 0 到 8 的有效长度，threshold 和 delta 是 8 位无符号整数。pixels 与 old_pixels 每个像素 8 位，线程 0 在最低字节。
- busy 为 1 时忽略其他请求。done 为 1 的那一拍 result 有效，紧接着的下一拍可以再次启动。输出保持到下次启动或复位。
- warp_id、phase、group_base、bright_mask、dark_mask 和 writes 为观察端口，记录刚刚执行的那一拍。它们只在计算拍中用于读图。
`}function L(e,s){const t=m({format:_,design:e});A(t,s);const n=$(t),r=["tick,warp_id,phase,group_base,bright_mask,dark_mask,writes,p0,p1,p2,p3,p4,p5,p6,p7",...n.map(i=>[i.tick,i.warp,i.phase,i.base,"0b"+i.bright.toString(2).padStart(4,"0"),"0b"+i.dark.toString(2).padStart(4,"0"),"0b"+i.writes.toString(2).padStart(8,"0"),...i.output].join(","))].join(`
`)+`
`,a={...x(t),Makefile:R,"design.json":JSON.stringify({format:_,design:t},null,2)+`
`,"simulation.log":s,"trace.csv":r,"report.html":v(t,n,w),"README.md":K(t)};return S(Object.fromEntries(Object.entries(a).map(([i,l])=>[i,T(l)])))}const N=Object.freeze(Object.defineProperty({__proto__:null,caseCount:w,checkLog:A,cycles:d,evaluate:u,files:x,format:_,masks:h,projectZip:L,readCase:m,trace:$},Symbol.toStringTag,{value:"Module"}));export{N as a,d as c,u as e,h as m,$ as t};
