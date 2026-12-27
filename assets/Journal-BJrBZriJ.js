import{c as z,F as C,G as R,H as I,I as A,j as n,A as H,e as y,J as v,K as b,d as M,N as f,O as E,Q as N,T as F,U as P,W as k,D as U,X as _,b as p,Y as D,S as B,Z as q,_ as W,R as L,$ as w,P as X,a0 as J,a1 as O,M as G,a2 as V,a3 as Z,u as $}from"./index-BXv8R8bG.js";/* empty css                */const T={name:"scan-eye",size:24,node:[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2",key:"aa7l1z"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2",key:"4qcy5o"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2",key:"6vwrx8"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2",key:"ioqczr"}],["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["path",{d:"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0",key:"11ak4c"}]]};T.node;const K=z(T),Q=`# 四周动手挑战

先合上答案，试一次，再看解释。用纸笔记下自己第一次的猜测。猜错了尤其值得留下来，它会告诉你下一次要测什么。

前四题对应手册第 3、6、9、12 页。往下是第 4、7、10、13 页的项目核对表、核心装配的五个反例与拓展实验的解法。48 道换题练习的逐题推导在手册第 17 – 20 页。

## 第 1 周 · 给两盏灯写一本小字典

两盏灯从左到右表示 2 和 1。一位同学只能控制两盏灯，另一位只能看灯。请用它们表示「停、左转、右转、前进」。先画出所有可能的灯光组合，写出你们的约定。现在要求加上「后退」，还够用吗？

<details>
<summary>打开核对</summary>

可以约定 00 停、01 左转、10 右转、11 前进。两盏灯最多表示四种状态。要一次给出五种不同指令，至少要三盏灯。想一想，如果同意分两次发信号，答案会怎样变？

</details>

## 第 2 周 · 把小票藏起来

有三笔消费或退款，每笔的数量、单价依次为 (3, 2)、(2, −4)、(1, 5)。起始分是 1。把每拍的结果写在纸条上，只允许把最后一张纸条带到下一拍。走完后对总额使用 ReLU。接着尝试每一拍都把负数改成 0。

<details>
<summary>打开核对</summary>

原来的三张纸条是 7、−1、4，所以最后输出 4。中途就截断时会变成 7、0、5，退款被少扣了一部分。请在第 7、8 课指出寄存器和 ReLU 分别做哪件事。

</details>

## 第 3 周 · 让芯片说「暂时认不出」

使用标准模板并开启 ReLU。先载入叉号，擦去左上和右下两个角，再让图案只剩中间四格。每次操作前先猜最高分属于谁，操作后用逐拍回放找一项对结果有影响的乘法。

<details>
<summary>打开核对</summary>

完整叉号是 8 分。擦掉两个角后叉号得 6 分。只剩中间四格时，叉号、横线、竖线各得 4 分，方框为 0 分。即使编号输出 0，也必须检查并列信号。在中心四格以外再点亮一格，尝试让横线单独胜出。在第 15 课打开「加练」，看看能否找出四类都并列、却又有亮格的图。

</details>

## 第 4 周 · 接一张新的设计单

你只得到两条乘加通道的预算，必须在第 40 个计算拍结束之前交付。不允许输出负分。四张标准图和任意一个格子翻转后的图都要认对。

1. 在纸上安排谁先算哪张图、何时换组。选择一张自己画的图，算出某个模板的期望分数。
2. 暂时不要看提示。选出能达标且用硬件最少的方案，在工坊里实现。点「验证电路」，用「报告与波形」核对最后一拍。
3. 导出工程，打开 \`report.html\`，填上自己选择该方案的理由。用打印功能保存成 PDF，同时保留工程 ZIP。
4. 换一个人来复核。只给对方 \`design.json\` 和你预测的分数。对方在工坊导入，重新验证并对照结果。
5. 先保存原工程，然后把横线模板改成竖线。再跑一次验证，解释为什么硬件检查和识别成绩会给出不同的结论。

<details>
<summary>打开核对</summary>

64 次乘加分给两条通道要 32 拍。只有一条时要 64 拍，超过期限。可选工坊的均衡版、两条通道、打开 ReLU。默认模板下 INT4 与 INT8 都能容纳 0、1、−1，累加器都是 32 位，结果相同。

第 1 至 16 拍给叉号与方框打分，第 17 至 32 拍给横线与竖线打分。最后一拍 busy 变为 0、done 为 1。若两个模板完全相同，芯片可以严格按规则算对，却无法把这两类区分开。恢复模板，再跑一次复查。

</details>

## 阶段项目怎么核对

### 01　全加器

<details>
<summary>手册第 4 页 · 两种接法为什么都能通过</summary>

把 A、B、低位进位看成三颗可能出现的珠子。每两颗装成一袋。按手册从上到下，输入为 000、001、010、011、100、101、110、111，输出从左到右写「袋数、散珠数」。

| 输入 | 总数 | 向左进位 | 新个位 |
|---|---:|---:|---:|
| 000 | 0 | 0 | 0 |
| 001 | 1 | 0 | 1 |
| 010 | 1 | 0 | 1 |
| 011 | 2 | 1 | 0 |
| 100 | 1 | 0 | 1 |
| 101 | 2 | 1 | 0 |
| 110 | 2 | 1 | 0 |
| 111 | 3 | 1 | 1 |

第二组的个位用异或门，进位用与门。两路进位可以用或门合并。试着把合并门换成异或门，也能通过。第一组产生进位时，A 和 B 都等于 1，留下的个位一定是 0。第二组收到 0，即使低位进位是 1，也凑不出第二袋。两路进位永远不会同时为 1，所以这里两种合并门表现相同。

复核时查看 \`full_adder.zip\` 里的 \`simulation.log\`，挑一个出过错的输入，再用上面的珠子解释一遍。

</details>

### 02　有符号乘加器

<details>
<summary>手册第 7 页 · 为什么最后都得到 6</summary>

三次乘积是 12、6、−12。每次都在旧分上加本拍乘积。寄存器只保留指定位数，超出的高位会丢掉。

| 位宽 | 能存的整数 | 第一拍 | 第二拍 | 第三拍 |
|---|---|---:|---:|---:|
| 理想值 | 无限制 | 12 | 18 | 6 |
| 4 | −8 到 7 | −4 | 2 | 6 |
| 5 | −16 到 15 | 12 | −14 | 6 |
| 6 | −32 到 31 | 12 | 18 | 6 |
| 8 | −128 到 127 | 12 | 18 | 6 |

第二拍得到的 18 写作 10010。按五位补码读，最左边值 −16，所以读出 −16 + 2 = −14。第三拍再减 12 得 −26，截成五位又回到 6。只验最后一拍会放过前面的错误。

本组最省位的答案是 6 位。换一组输入试试。若三拍都是 7 × 7，总分 147，单靠 8 位也不够。检查导出的 \`tiny_mac.sv\`，看参数 \`WIDTH\` 和屏幕是否一致。

</details>

### 03　从样本学习印章

<details>
<summary>手册第 10 页 · 看懂一张被认错的 H 印章</summary>

| 印章 | 橙框位置 | 三张图的值 | 亮票数 | 模板值 | 权重 |
|---|---|---|---:|---:|---:|
| L | 第 1 行第 4 列 | 1、0、0 | 1 | 0 | −1 |
| H | 第 2 行第 1 列 | 0、1、1 | 2 | 1 | +1 |
| T | 第 1 行第 2 列 | 0、1、1 | 2 | 1 | +1 |
| X | 第 2 行第 2 列 | 1、1、0 | 2 | 1 | +1 |

点开第 5 张验证图，标签是 H。只抄首张时，按 L、H、T、X 依次得 3、4、0、6 分，X 胜出。改成投票后得 1、6、−2、4 分，H 胜出。12 张验证图从认对 9 张提高到认对 12 张。若三张训练图都在同一个位置沾上污点，投票也会学错。

验证图用来挑方法，另外留的 32 张图用来检查挑好的方法。测试图一旦用来反复调参，就需要另找一批新图评估。不能把这些合成图的成绩直接当作真实邮局的识别率。

</details>

### 04　独立设计分拣芯片

<details>
<summary>手册第 13 页 · 从预算推导两套选择</summary>

一次推理给 4 类各做 16 次乘加，总共 64 次。每条通道每拍做一次，同时读一个权重。下面的位数按乘加器实际需要的逻辑数据量计算。

| 任务 | 通道 | 位宽 | ReLU | 计算拍数 | 每拍权重 | 样本验收 | 电路仿真 |
|---|---:|---|---|---:|---:|---:|---:|
| 邮局 | 2 | INT4 | 关 | 64 ÷ 2 = 32 | 2 × 4 = 8 位 | 32 / 32 | 35 次 |
| 自绘 | 4 | INT4 | 开 | 64 ÷ 4 = 16 | 4 × 4 = 16 位 | 68 / 68 | 71 次 |

邮局使用「三张逐格投票」。一条通道超时，四条通道超过每拍 8 位的预算。两条通道使用 INT8 也会超出读取预算。自绘任务要求 16 拍，四条通道全部需要工作。额外三次硬件推理是手绘输入、全暗和全亮。

自绘时，可以把四枚印章分别画成只亮第一、第二、第三、第四整行。任意两幅相差 8 格。试试自己设计更像字母或店标的图案。两枚模板至少差 3 格时，即使把原图改错 1 格，它到原模板只差 1 格，到另一枚至少差 2 格。若只差 2 格，把其中一格变成对方的样子，就可能并列。若只差 1 格，改错这一格就能变成另一枚。

解压工程后，查看 \`samples.json\` 里表明真实类别的 \`label\`、输出编号 \`winner\` 和并列信号 \`tie\`。选中一张测试图，根据亮点与模板的不同格数再次手算。请同学在项目 04 导入 \`design.json\`，独立填写预算、检查并仿真。

</details>

## 核心装配 · 给故障样机做五次体检

从第 14 课或芯片工坊进入「核心装配」。点「试试故障样机」，只改一个地方就重新仿真一次。在手册第 16 页记录每次出现的第一个反例。下面的次序只适用于预设故障样机。

<details>
<summary>观察到的现象、对应接点和修复理由</summary>

| 仿真给出的线索 | 检查哪里 | 修改依据 |
|---|---|---|
| T16 期望忙碌为 1、完成为 0，读到的刚好相反 | 完成时刻 | 两条通道只完成了第一批。最后一批结束的 T32 才能交付 |
| 完整叉号的分数竟然是 −8 | 输入来源 | 测试台在 T0 之后翻转了外部输入。应当读 T0 保存的输入 |
| 叉号得 7 分，期望 8 分 | 最后一笔 | 第 16 个像素还应加 1。写出含本拍贡献并经过 ReLU 的值 |
| 全暗图的四个分数都是 0，编号也对，只有并列信号为 0 | 并列提醒 | 等于当前最高分时要标记并列。此后若有更高分再清掉旧标记 |
| 全亮图中方框得 8 分，期望 4 分 | 每行起点 | 方框有 12 亮、4 暗，乘积合计 8。起始分为 8 − 12 = −4，所以得 4 分 |

正确连接后，核对 71 次推理和 32 个计算拍，在弹窗查看高亮的五行代码。点击「重新装配」再关掉提示试一次。已获得的通过记录会保留。工程中的 \`design.json\` 在芯片工坊导入。

</details>

## 选学实验核对

<details>
<summary>进位、量化、脉动阵列与权重复用</summary>

1. 四位加法器可以试 1111 + 0001。四个位置都向左进位，答案是 10000。分四步播放便于观察因果关系，组合电路中没有四次时钟操作。
2. 量化用 INT4 和 0.25 的刻度。甲的 1.5、0.75、−0.5 存成 6、3、−2，乙的 1、1、−0.5 存成 4、4、−2。还原总分分别为 1.75、1.5。刻度改为 0.125 时，最大能还原的数只有 7 × 0.125 = 0.875。部分权重被截断，领先者改变。
3. 阵列选「正数输入」。两幅图分别得 6、2 分和 6、3 分。广播的四个单元在第 4 拍一起结束。接力时右下角要等两次邻居传递，到第 6 拍结束。这一批很短的输入展示了填充成本，不能据此推断大规模阵列吞吐量。
4. 四条 INT8 通道每拍需要 32 位权重，外部每拍只送 8 位。按需读取时，四张图共 4 × 16 × 4 = 256 拍。先存再用时，读入一套权重要 64 × 8 ÷ 8 = 64 拍，本地再计算 4 × 16 = 64 拍，合计 128 拍。这里假设预装与计算不重叠，本地读带宽充足，其他数据搬运不计。

</details>

## 额外挑战 · 从工程找到第一笔乘法

打开 \`mini_npu.sv\`，找到像素、四组权重和偏置。再打开 \`npu_core.sv\`，搜 \`next_sum\`。对照导出的 \`trace.csv\`，选中一行，说明输入、上次的和、本次乘积、新的和分别是什么。通道换组时，为什么要用新模板的起始分？

走进「版图观察室」找加法器。如果四通道比双通道跑得快，布线是不是也一定更长？用两组实际数字给出你的判断。

<details>
<summary>核对参考工程和版图读数</summary>

\`reference/\` 的输入是完整叉号，第一拍的像素为 1。通道 0 给叉号打分，旧分 0，权重 +1，新和 1。通道 1 给方框打分，起始分 −4，权重 +1，新和 −3。T17 时两条通道改算横线和竖线，要重新取各自的起始分。

固定样例中，双通道为 32 拍、总线长 36,518 微米。四通道为 16 拍、总线长 33,389 微米。这里通道更多、计算拍数更少、布线反而短了一些。比较时要固定模板、研究库和约束，同时区分计算拍数、布线长度和实际时间。

</details>

## 自评表

| 项目 | 及格证据 | 分值 |
|---|---|---:|
| 设计 | 自己排出通道分工，满足资源、计算拍数和激活约定 | 25 |
| 解释 | 能指着图说出缓存、乘加、激活和比较的作用 | 25 |
| 迁移 | 能构造一个会误判或并列的例子，解释原因并修正 | 25 |
| 复现 | 保存工程和设计报告，另一个人能用同一张图复现结果 | 25 |

能在不看提示时重新设计一次，比背出随堂题选项更能说明掌握程度。
`;function u(e){const[a,...r]=e.trim().split(`
`),s=r.join(`
`).trim().match(/^([\s\S]*?)<details>\s*<summary>([^<]+)<\/summary>([\s\S]+?)<\/details>$/);if(!s)throw Error("请检查手册的核对栏 · "+a);return{heading:a.trim(),prompt:s[1].trim(),summary:s[2].trim(),answer:s[3].trim()}}function Y(e){const a=e.replaceAll("\r","").split(/^## /m);if(a.length!==10)throw Error("手册应包含九个二级标题。");const r=a[5].split(/^### /m).slice(1).map(u),s=a.slice(1,5).map(u),t=u(a[7]).answer.split(/^\d+\. /m).slice(1).map(i=>i.trim()),c=a[9].slice(a[9].indexOf(`
`)).trim();if(r.length!==4||s.length!==4||t.length!==4||!c.startsWith("|"))throw Error("请检查四周手册的章节数量。");return{weeks:s,projects:r,labs:t,core:u(a[6]),layout:u(a[8]),rubric:c}}function nn(e){const a=e.trim().split(`
`).map(t=>t.split("|").slice(1,-1).map(c=>c.trim())),[r,,...s]=a;return{headers:r,body:s}}const m=Y(Q);function g({text:e}){const a=r=>r.split("`").map((s,t)=>t%2?n.jsx("code",{children:s},t):s);return n.jsx(n.Fragment,{children:e.split(/\n\s*\n/).filter(Boolean).map((r,s)=>{if(r.startsWith("|")){const{headers:t,body:c}=nn(r);return n.jsx("div",{className:"paper-table",role:"region","aria-label":"对照表，可左右滚动",tabIndex:0,children:n.jsxs("table",{children:[n.jsx("thead",{children:n.jsx("tr",{children:t.map((i,o)=>n.jsx("th",{scope:"col",children:i},o))})}),n.jsx("tbody",{children:c.map((i,o)=>n.jsx("tr",{children:i.map((x,h)=>h?n.jsx("td",{children:x},h):n.jsx("th",{scope:"row",children:x},h))},o))})]})},s)}return/^\d+\. /.test(r)?n.jsx("ol",{children:r.split(/^\d+\. /m).slice(1).map((t,c)=>n.jsx("li",{children:a(t.trim())},c))},s):n.jsx("p",{children:a(r)},s)})})}function sn(e){const a=m.weeks.map((r,s)=>[r.heading,r.prompt.replaceAll("`",""),"","我的预测",e[s].prediction.trim()||"（未填）","","实际观察与修改",e[s].observation.trim()||"（未填）"].join(`
`));$("造芯实验室-四周笔记.txt",`\uFEFF造芯实验室 · 四周挑战与笔记

`+a.join(`

————————

`)+`
`)}function en(){const[e,a]=p.useState(0);return n.jsxs("div",{className:"journal-pad signals-pad",children:[n.jsx("div",{className:"row",children:[2,1].map((r,s)=>{const t=!!(e&r);return n.jsxs("button",{"aria-pressed":t,onClick:()=>a(e^r),children:[n.jsx(D,{size:31}),s?"右灯":"左灯"," · ",t?1:0]},r)})}),n.jsxs("div",{role:"status",children:["发出的信号 ",n.jsx("b",{children:e.toString(2).padStart(2,"0")})]})]})}function an(){const[e,a]=p.useState(!1),[r,s]=p.useState(0);let t=1;const c=[[3,2],[2,-4],[1,5]].map(([i,o],x)=>{const h=t,j=h+i*o;return t=e||x===2?Math.max(0,j):j,{old:h,raw:j,x:i,w:o,balance:t}});return n.jsxs("div",{className:"journal-pad receipt-pad",children:[n.jsx("b",{children:"什么时候把负分归零？"}),n.jsx(B,{label:"清除负分的时间",value:e,set:i=>{a(i),s(0)},items:[{key:!1,text:"最后一次"},{key:!0,text:"每一拍"}]}),n.jsx("div",{className:"receipt-steps","aria-live":"polite",children:c.map(({x:i,w:o,old:x,raw:h,balance:j},l)=>n.jsxs("div",{className:l<r?"written":"",children:[n.jsxs("span",{children:["第 ",l+1," 拍"]}),n.jsx("span",{children:l<r?x+" "+q(i*o)+" = "+h:i+" × "+(o<0?"("+o+")":o)}),n.jsx("b",{children:l<r?"保存 "+j:"未计算"})]},l))}),n.jsxs("div",{className:"row",children:[n.jsxs("button",{className:"btn primary small",disabled:r===3,onClick:()=>s(r+1),children:[n.jsx(W,{}),"走一拍"]}),n.jsxs("button",{className:"text-link",onClick:()=>s(0),children:[n.jsx(L,{size:15}),"重算"]})]})]})}function rn(){const[e,a]=p.useState(w[0]),[r,s]=p.useState(!1);return n.jsxs("div",{className:"journal-pad",children:[n.jsxs("div",{className:"demo-grid",children:[n.jsxs("div",{className:"center-col",children:[n.jsx(X,{value:e,onChange:a}),n.jsxs("button",{className:"text-link",onClick:()=>a(w[0]),children:[n.jsx(L,{size:15}),"恢复叉号"]})]}),n.jsxs("div",{className:"journal-scores",children:[n.jsx(J,{input:e}),n.jsxs("button",{className:"btn outline small",onClick:()=>s(!0),children:[n.jsx(O,{}),"逐拍回放"]})]})]}),n.jsx("p",{children:"此处使用双通道标准模板，开启 ReLU。涂改不会影响芯片工坊的画布。"}),r&&n.jsx(G,{wide:!0,title:"这张画的逐拍回放",close:()=>s(!1),children:n.jsx(V,{input:e,design:Z()})})]})}function cn({id:e,journal:a,edit:r}){const s=e-1,t=m.weeks[s],c=a[s],i=m.projects[s],o=C[s],x=[en,an,rn][s],h=[["我会怎样分配这四种灯光？","想多发一种消息，我需要改什么？"],["我猜三拍分别会得到多少？","提前把负分清掉，哪一步开始不一样？"],["我猜会有哪几个图案并列？","得到的四个分数和并列信号是什么？"],["我需要几条通道？预计几拍？","哪次测试最有用？我会怎样改进设计？"]][s],j=[{title:"课后项目 · "+I[s].title,summary:i.summary,body:i.answer,href:R(e),link:"去做项目"},{title:"选学 · "+o.short,summary:o.task,body:m.labs[s],href:A(e),link:"去做实验"},...e===4?[{title:"核心装配 · 故障样机",summary:m.core.summary,body:m.core.prompt+`

`+m.core.answer,href:"#/core",link:"去装配"},{title:"从工程找到第一笔乘法",summary:m.layout.summary,body:m.layout.prompt+`

`+m.layout.answer,href:"#/layout",link:"看版图"},{title:"毕业作品自评表",summary:"能否独立设计、解释、修改和复现？",body:m.rubric,href:"#/studio",link:"去工坊"}]:[]];return n.jsx("div",{className:"page-bg",children:n.jsxs("div",{className:"wrap explore-page journal-page "+v[s].color,children:[n.jsxs("div",{className:"row between",children:[n.jsxs("a",{className:"text-link",href:"#/book",children:[n.jsx(H,{size:16}),"知识手册"]}),n.jsxs("a",{className:"text-link",href:"#/progress",children:["我的成就",n.jsx(y,{size:16})]})]}),n.jsx("nav",{"aria-label":"四周挑战",children:v.map((l,d)=>n.jsxs("a",{href:f(d+1),className:l.color,"aria-current":d===s?"page":void 0,children:[b(a[d])?n.jsx(M,{size:17,"aria-label":"有笔记"}):n.jsxs("span",{children:["0",d+1]}),l.title]},d))}),n.jsxs("section",{className:"panel journal-card",children:[n.jsxs("header",{children:[n.jsxs("div",{children:[n.jsxs("span",{children:["独立挑战　·　手册第 ",3*e," 页"]}),n.jsx("h1",{children:t.heading})]}),n.jsx(E,{idx:s})]}),n.jsx("div",{className:"journal-content",children:n.jsx(g,{text:t.prompt})}),x&&n.jsx(x,{}),n.jsxs("div",{className:"journal-actions row",children:[e===4&&n.jsxs("a",{href:"#/studio",className:"btn primary small",children:["去芯片工坊",n.jsx(y,{})]}),n.jsxs("a",{href:F(s),className:"text-link",children:["本周课程",n.jsx(N,{size:15})]})]})]}),n.jsxs("section",{className:"panel journal-card",children:[n.jsxs("h2",{children:[n.jsx(P,{}),"我的实验笔记"]}),n.jsx("p",{children:"先写下猜测，做完再记下观察。笔记保存在本机，随「我的成就」中的学习记录一起导出。"}),n.jsx("div",{className:"journal-fields",children:["prediction","observation"].map((l,d)=>n.jsxs("label",{children:[n.jsx("span",{children:d?"实际观察与修改":"我的预测"}),n.jsx("textarea",{"aria-label":d?"实际观察与修改":"我的预测",value:c[l],placeholder:h[d],rows:3,maxLength:k,onChange:S=>r({...c,[l]:S.target.value})}),n.jsxs("small",{children:[c[l].length," / ",k]})]},l))}),n.jsxs("div",{className:"journal-actions row between",children:[n.jsxs("span",{children:["已有 ",a.filter(b).length," 周笔记"]}),n.jsxs("button",{disabled:!a.some(b),className:"btn outline small",onClick:()=>sn(a),children:[n.jsx(U,{}),"导出四周笔记"]})]}),n.jsxs("details",{className:"journal-answer",children:[n.jsxs("summary",{children:[n.jsx(K,{size:17}),"核对本周挑战"]}),n.jsx("div",{className:"journal-content",children:n.jsx(g,{text:t.answer})})]})]}),n.jsxs("section",{className:"panel journal-card",children:[n.jsxs("h2",{children:[n.jsx(_,{}),"项目与选学解答"]}),n.jsx("p",{children:"完成对应任务后展开，找出你的推理与参考解法第一次出现差别的位置。"}),j.map((l,d)=>n.jsxs("div",{className:"journal-extra",children:[n.jsxs("div",{className:"row between",children:[n.jsx("h3",{children:l.title}),n.jsxs("a",{className:"text-link",href:l.href,children:[l.link,n.jsx(N,{size:15})]})]}),n.jsxs("details",{children:[n.jsx("summary",{children:l.summary}),n.jsx("div",{className:"journal-content",children:n.jsx(g,{text:l.body})})]})]},d))]}),n.jsxs("div",{className:"row between",children:[n.jsxs("a",{href:"#/practice/"+(4*s+1),className:"text-link",children:["本周换题练习",n.jsx(N,{size:15})]}),n.jsxs("a",{href:e===4?"#/progress":f(e+1),className:"text-link",children:[e===4?"查看学习记录":"下一周挑战",n.jsx(y,{size:16})]})]})]})})}export{cn as default};
