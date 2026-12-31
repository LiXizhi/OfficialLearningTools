import {weeks,skills,stages,tags,forces,code} from './course.mjs';
import {island,map} from './art.mjs';
import {study,child,judge,version,pct} from './study.mjs';
const {areas,indicators}=study();
const a=areas[2],get=w=>indicators.find(x=>x.w===w);
const L=v=>'L'+v+' '+stages[v];
const ref=w=>'<a class="code" href="#'+code(w)+'">'+code(w)+' ↗</a>';
const chip=(text,type='')=>'<span class="tag '+type+'">'+text+'</span>';
const title=(i,t)=>'<h2><span class="number">'+i+'</span>'+t+'</h2>';
function page(i,name,body){
 return `<section class="page" id="p${i}"><header><span>PARACRAFT　/　AI 社团成长档案</span><span>${name}　 ·　${version}</span></header>${body}
 <footer><span>云朵17　 /　个人模拟档案，含私密星标　 ·　仅供教研演示</span><b>0${i}　 /　08</b></footer></section>`;
}
const track=x=>`<div class="track" aria-label="常见 L${x.low} 到 L${x.high}，本人稳定 L${x.value}"><i style="--l:${x.low};--h:${x.high}"></i>${stages.slice(1).map((_,j)=>'<em class="'+(j+1===x.value?'dot':j+1===x.bright?'ring':'')+'"></em>').join('')}</div>`;
const overview=page(1,'学期画像',`
<div class="hero">${island()}<span class="tag">全模拟样例　·　五六年级</span>
 <h1>云上邮局<br>学生成长报告</h1><p>Official AI 社团课　 /　16 周</p>
 <p class="who">云朵17　 ·　六年级　 ·　秋季学期</p></div>
<h2>从绕开雾区，到预判充电站失效</h2>
<p>你做的邮局会在航线出问题时换一条路。更有意思的是，你把“先排除不能走的路，再选更近的路”用到了充电站。换了故障，你还是找到了办法。</p>
<div class="grid">
<div class="box mint"><h3 class="green">最稳定的优势　·　解决问题</h3>两次换场景都能复用方法，稳定达到 L4。相同任务组中间一半落在 L${a.low}–L${a.high}。 <a href="#p2">看推导 ↗</a></div>
<div class="box sand"><h3 class="orange">下一次机会　·　和同桌约定意外</h3>你们已经能轮流调度。漏掉一次信号，两个人却都在等。下一版试着约好谁先检查。 ${ref(13)}</div>
</div>
<h2>第一层　六项综合能力</h2>
<div class="metric label"><span>能力</span><span>稳定表现</span><div class="track">${stages.slice(1).map(s=>'<span>'+s+'</span>').join('')}</div><span>单次亮点</span><span>参照人数</span></div>
${areas.map(x=>`<div class="metric"><a href="#a${x.i}"><b>${x.label}</b></a><b class="green">${L(x.value)}</b>${track(x)}<span>${x.bright>x.value?L(x.bright):'—'}</span><span>${x.n}</span></div>`).join('')}
<p class="muted">绿色实点表示跨周稳定表现，空心点表示一次更高的表现。浅蓝带表示同组中间 50% 所跨的等级。点击能力名，可查看具体依据。等级独立于年级。</p>
<div class="call"><b>本报告的边界</b>　1 名虚构学生与 6 所虚构学校的 360 名参照学生分开计算。引语、过程、作品示意和分布均为模拟。所有结论仅演示评价方法，不能代表真实学生或全国水平。</div>`);
const pathway=page(2,'证据推导',`
<h1>一次改道，怎样成为一项能力？</h1>
<p class="intro">以解决问题为例。云朵17 和参照学生做相同的活动，使用同一套证据规则。</p>
${title(1,'第三层　保留两次可回看的决策')}
<div class="grid">${a.pair.map(x=>`<div class="box sky"><h3>${ref(x.w)}　${x.title}</h3>${x.trace}<p class="blue">“${x.voice}”</p></div>`).join('')}</div>
${title(2,'第二层　分别判断两种具体做法')}
${a.pair.map(x=>{const y=get(x.w);return `<p><b>${x.id} · ${tags[x.tag]}</b>　${x.checks.join('，')}。孩子做到了。同组有充分证据的 ${y.n} 人中，${y.yes} 人做到，约 <strong>${y.rate}</strong>。</p>`}).join('')}
<p class="muted">两个比例对应不同的观察机会。后一种做法在模拟组里更少见。两项比例不能相加，也不能直接当作个人百分位。</p>
${title(3,'第一层　在不同情境里再次用出同一方法')}
<p>两次都经历了本人尝试、发现问题、修改和复试，还在改变起点或换站后再次用对。两周都达到 L4，取较低者为稳定 L4。尚无两次原创解法经验证的证据。</p>
<div class="box border"><div class="line"><b>同组稳定等级分布 · ${a.n} 人</b>${chip('本人 L4 · '+a.where,'ok')}</div>
<div class="bar">${a.counts.map((n,i)=>`<span class="${i===3?'hit':''}" style="width:${100*n/a.n}%">${n>20?'L'+(i+1):''}</span>`).join('')}</div>
<div class="legend">${a.counts.map((n,i)=>'<span>L'+(i+1)+'　'+n+' 人</span>').join('')}</div>
<p>低于 L4 的有 ${a.less} 人，同为 L4 的有 ${a.equal} 人，更高的有 ${a.n-a.less-a.equal} 人。按相同等级取中点，位置约 <strong>P${parseInt(a.mid)}</strong>，计算为（${a.less} ＋ ${a.equal} ÷ 2）÷ ${a.n}。同级者不再细分名次。</p>
<small>直接低于本人的比例为 ${pct(a.less,a.n)}，连同同级为 ${pct(a.less+a.equal,a.n)}。P${parseInt(a.mid)} 是这一段的中点，不能说超过了 ${a.mid} 的孩子。</small></div>
<div class="call"><b>如果拿掉 E11</b>　只剩一次 L4 亮点。稳定位置暂缺，无法和完成两项任务的学生比较。若只拿掉参照组，个人稳定 L4 仍保留。</div>
<div id="demo"><button aria-pressed="true" data-case="0">完整证据</button><button data-case="1">移除 E11</button><button data-case="2">参照组不足</button><output aria-live="polite"></output></div>`);
const notes=[
 ['从双面航标到按潮汐接力，能按反馈重做。只在第二次把节电办法带到了逆风岛。','换一个不能建中转站的岛，看看接力还能怎样改。'],
 ['能自己造例外来检验分拣规则。又把测试办法搬到图案不同的信箱，第一次看到迁移。','给一封同时缺地址又超重的信，先猜哪条规则会生效。'],
 ['换起点、换停电站后都能先排除不可用的路，再比较代价。两次新任务重复出现迁移。','给一次不同的资源限制，试试还能复用什么。'],
 ['可以独立画出步骤，岔口判断还靠口头补充。后来能按同桌反馈改申诉牌并复走。','请另一位玩家不听讲解，只看图把退件送回。'],
 ['能按同桌需要改造交接台，正常调度有分工。漏灯之后，两人都以为对方会先行动。','两人先约一条恢复规则，交换岗位再试一次。'],
 ['会给调度员补条件，也能以实飞记录纠正它的建议。尚未验证换成载重限制后能否复用。','让 AI 报一条能省电但可能超重的航线，再决定是否采用。']
];
const detail=page(3,'第一层　/　综合能力',`
<h1>同一个等级，背后的经历各不相同</h1>
<p class="intro">每项选两次事先约定的不同任务。参照组也必须具备这两次观察。点编号可回到当周作品和本人说明。</p>
${areas.map(x=>`<div class="ability" id="a${x.i}"><div class="line"><h3>${x.label}</h3>${chip(L(x.value),'ok')}${x.bright>x.value?chip('亮点 L'+x.bright):''}<small>同组 L${x.low}–L${x.high}　·　${x.n} 人　·　${x.where}</small></div>
<p>${x.pair.map(t=>ref(t.w)+' '+L(get(t.w).level)).join('　→　')}　${notes[x.i][0]}</p>
<p class="green"><b>再玩一次</b>　${notes[x.i][1]}</p></div>`).join('')}
<div class="call"><b>读懂 L1 到 L6</b>　模仿示范 → 自主完成本人部分 → 根据反馈改动并复试 → 在变式中复用 → 原创方法经检验 → 同伴能依照指导复现。搭档和 AI 的行动都单独标记。这里的“独立”指自主做出本人的决定。</div>`);
const focus=['给调度员补电量条件。下次试着把失联变成一个可以验证的问题。','识别 AI 漏算的逆风。下一步比较两条都可行的建议。','让接力节电，用形状指路。下一步邀请别人改造规则。','从空地址到新信封，主动设计反例。下一步预测误判。'];
const layer2=page(4,'第二层　/　知识与技能',`
<h1>哪些做法已经会了，哪里值得再玩？</h1>
<p class="intro">乔博士的四力标出当前实践位置。每项素养指标只取本课事先指定的一次任务，辅指标只作线索。以下是社团观察草稿。</p>
<div class="grid">${forces.map((f,i)=>`<div class="box sky"><b class="blue">${f} · 实践阶</b>　${ref([2,10,9,14][i])}<p>${focus[i]}</p></div>`).join('')}</div>
<h2>十二项素养足迹　<span class="muted">同组列为做到人数 / 有效观察人数</span></h2>
<div class="scroll"><table class="tight"><thead><tr><th>维度 · 指标</th><th>本人的证据条件</th><th>观察</th><th>同组做到</th><th>来源</th></tr></thead><tbody>
${indicators.map(t=>`<tr id="t${t.tag}"><td><small>${t.tag<=2?'价值观':t.tag<=4?'知识':t.tag<=8?'技能':'思维'} · ${String(t.tag).padStart(2,'0')}</small><b>${tags[t.tag]}</b></td><td>${t.checks.map((c,j)=>'<span class="'+(t.passed[j]?'green':'orange')+'">'+(t.passed[j]?'✓ ':'待 ')+c+'</span>').join('<br>')}</td>
<td>${t.status?chip('做到','ok'):chip('正在做到','work')}</td><td><b>${t.rate}</b><small>${t.yes} / ${t.n}</small></td><td>${ref(t.w)}</td></tr>`).join('')}</tbody></table></div>
<p class="muted">有本人说明和可归属的行动，两条条件都可核验才记“做到”。只见一条时记“正在做到”。缺证留空。四力按真实任务中的应用定位，认知、实践、创造是学习位置，不作分数。</p>
<div class="call"><b>为何先补航图？</b>　E04 缺少“什么时候改道”，同组已有 ${get(4).rate} 能标清条件。E13 的失联恢复仅 ${get(13).rate} 做到。先放一块岔路判断牌，再和同桌设计失联玩法，能把熟悉的表达办法带到更难的协同问题里。</div>`);
function ledger(start){
 return page(start?6:5,'第三层　/　作品与行为',`
 <h1>${start?'后八周　把邮局交给别人玩':'前八周　从第一座岛开始'}</h1>
 <p class="intro">每一行保留作品、本人做过的动作和可选的回看。蓝色编号可供上层报告引用。自由周留在个人档案，不进入本版常模。</p>
 ${weeks.slice(start,start+8).map(x=>`<article class="proof" id="${x.id}"><div class="side"><b>${x.id}</b>${x.mode}</div>
 <div><div class="line"><b>${x.work}</b><small>${x.skill===null?'个人作品集':'<a href="#t'+x.tag+'">指标 '+x.tag+' ↗</a>　·　<a href="#a'+x.skill+'">'+skills[x.skill]+' L'+get(x.w).level+' ↗</a>'}</small></div>
 <p>${x.trace}</p><div class="green">${x.voice?'“'+x.voice+'”':'本周未留本人反思，保留空白。'}</div></div></article>`).join('')}
 <p class="muted">${start?'第 15 周在家续玩。第 16 周署名保留了搭档的风车与 AI 路线卡来源。':'第 7 周在家续玩。个人、同桌、AI 卡是不同任务条件，每个任务只和条件相同的样本比较。'}</p>`);
}
const family=page(7,'作品档案　/　个人与家校',`
<h1>代表作　会改道的云上邮局</h1>
<p class="intro">搭建与航线设计　云朵17　 /　风车模型　同桌　 /　候选线路　AI 调度卡<br>下图根据虚构的第 10 周飞行记录重绘，展示孩子如何查出 AI 建议里的遗漏。</p>
<div class="diagram">${map()}</div>
<div class="grid">
<div class="box sand"><b class="orange">北线 · AI 估计 5 格，实测 9 格</b><p>AI 只算了 2 ＋ 3。逆风要多花 4 格。超过上限，不能送达。 ${ref(10)}</p></div>
<div class="box mint"><b class="green">南线 · 本人改选 7 格，复飞送达</b><p>孩子检查原始规则后选择 3 ＋ 4 的南线，剩余 1 格。它在这张订单里可行。</p></div></div>
<h2>我的三个一　${chip('仅本人可见 · 模拟自选')}</h2>
<div class="grid three">${[['一问','如果只剩六格，你还走那条路吗？',2],['一改','先排除停电站，再找最近的可用站。',11],['一作','我做了能改道的邮局，还留下了一个断电挑战。',16]].map(([t,v,w])=>`<div class="box sky"><b>${t}　${ref(w)}</b><p>${v}</p></div>`).join('')}</div>
<h2>给老师的观察草稿</h2>
<p>他用实飞推翻了少算逆风的建议，换成停电站后仍能验证自己的判断。判断力已在实践阶留下证据。下一次，请让他和同桌交换调度岗位，看看谁能先发现漏掉的信号。</p>
<h2>给家长的陪伴建议</h2>
<p>一起画一张从客厅到厨房的“送信图”。大人只按图走，不主动帮忙。临时把一条路设为不通，让孩子决定在哪儿补一个标志。可以问“我要是没听见你说话，怎么看出该换路？”</p>
<div class="call"><b>我的下一步</b>　“下次我想让两座塔失联以后自己恢复。”　${ref(16)}<br>学校正式使用前需本人核对贡献、教师复核。星标和个人原话只留在私人版，不向家长或老师自动转发。</div>`);
const brain=page(8,'第二大脑　/　下一次相遇',`
<h1>下一节课，AI 记住什么？</h1>
<p class="intro">孩子想让两座塔自己恢复联络。AI 只取回和这件事有关的项目片段，邀请他继续玩。参照分布留在评价环节。</p>
<div class="box sky"><h3>下一次登录　·　副塔值班员</h3>
<p style="font-size:18px"><b>“塔长，我的灯偶尔会熄一下。要不要跟我玩一局无声接班？你来定，多久没收到灯号才算失联。”</b></p>
<p>愿意就进入副本，想自己建岛就安静离开。缺少同桌时 AI 可以扮演副塔，这一局不作为真人协作证据。</p></div>
${title(1,'从作品连到可复用的知识')}
<div class="scroll"><table><tr><th>第二大脑节点</th><th>跨周连接</th><th>下一次可以观察</th></tr>
<tr><td>约束与反例</td><td>${ref(3)} 雾区 → ${ref(11)} 停电</td><td>先筛不可用站，再比较代价</td></tr>
<tr><td>条件表达</td><td>${ref(4)} 岔口 → ${ref(12)} 申诉牌</td><td>能否把“什么时候”也画出来</td></tr>
<tr><td>协同与状态</td><td>${ref(5)} 交接 → ${ref(13)} 失联</td><td>谁先检查，怎样让对方知道</td></tr>
<tr><td>本人意愿</td><td>${ref(16)} 自动恢复</td><td>孩子愿意时才开启，保留拒绝权</td></tr></table></div>
${title(2,'让新的游戏产生下一条证据')}
<p>先存副本，搭档故意漏发一次灯号。记录两端原约定、孩子自己的修改、重试结果和搭档是否能照做。孩子若主动演示原因，就连到“失联恢复”笔记。暂时不解释也能继续玩。</p>
<p>若本人根据反馈改了协议，搭档复试成功，可记录一次协作 L3。它属于下个任务，只更新个人成长轨迹。要在新任务上对照群体，须另建相同任务的参照。</p>
${title(3,'怎样复算这份报告')}
<div class="box border"><p><b>范围</b>　模拟五六年级同版本活动。6 校各 60 人，每人每周只取一个指定机会。个人另列。缺失、角色条件不符或无法归属时排除该观察。每组至少 100 人、3 校，单校至多一半。</p>
<p><b>方法</b>　第二层逐项数证据。第一层取配对任务中较低等级，再对组内结果从低到高排序，按向上取整的第 25% 与 75% 位置定常见区间。两层共用底层事实，不能拿指标达成率换算能力等级。</p>
<p><b>局限</b>　模拟频率由程序设定，仅演示算法。真实使用前还需审查任务等值性、抽样偏差、判读一致性与版本变化。当前样本无全国代表性。</p></div>`);
export function report(css){
 const cases=['保留两次迁移。稳定 L4，同组常见 L'+a.low+'–L'+a.high+'。','只保留一次迁移。单次亮点 L4，稳定等级和群体位置均待观察。','两次迁移都保留。稳定 L4，参照组若仅有 99 人，隐藏群体位置。'];
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>云上邮局 · 云朵17 的成长报告 · 模拟样例</title><style>${css}</style><body>
<nav><b>云上邮局</b>${['总览','推导','六项能力','十二指标','证据上','证据下','作品','第二大脑'].map((t,i)=>'<a href="#p'+(i+1)+'">'+t+'</a>').join('')}<button onclick="window.print()">打印</button></nav>
${overview+pathway+detail+layer2+ledger(0)+ledger(8)+family+brain}
<script>const choices=${JSON.stringify(cases)}, buttons=document.querySelectorAll('[data-case]');for(const b of buttons)b.onclick=()=>{for(const t of buttons)t.setAttribute('aria-pressed',String(b===t));document.querySelector('output').textContent=choices[b.dataset.case]};buttons[0].click();</script></body></html>`;
}
