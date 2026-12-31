import {island} from './art.mjs';
import {comparison,routes,nextObservation,sample,scenes,simulateHandoffs,measures} from './handoff.mjs';
import {study} from './study.mjs';
const data=comparison(),{areas}=study();
const hero=(label,headline,text)=>`<div class="hero">${island()}<div><div class="kicker">${label}</div><h1>${headline}</h1><p>${text}</p></div></div>`;
const box=(title,text,cls='')=>`<section class="panel ${cls}"><h3>${title}</h3>${text}</section>`;
const fold=(title,text)=>`<details><summary>${title}</summary>${text}</details>`;
const table=(head,rows)=>'<div class="scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const call=text=>'<div class="call">'+text+'</div>';
function metric(label,k,n,desc,low=false){
 return box(label,`<div class="metric ${low?'coral':''}">${k}<span> / ${n} 次</span></div><div class="bricks ${low?'low':''}">${Array.from({length:n},(_,i)=>'<i class="'+(i<k?'on':'')+'"></i>').join('')}</div><p>${desc}</p>`);
}
function metrics(){
 const d=data;
 return '<div class="three">'+metric('查别人的规则',d.me.found,8,'能指出漏掉的条件。同组常见 '+d.review.low+'–'+d.review.high+' 次。')+
 metric('自己交出第一版',d.me.ready,8,'接手者不用追问就能处理意外。同组常见 '+d.write.low+'–'+d.write.high+' 次。',true)+
 metric('看到卡住以后',d.me.repaired,d.me.chances,'没给答案，自己改好，接手者重试通过。仅看本人。')+'</div>';
}
const boundary='<p class="fine">补充模拟 · 8 组配对小任务，独立于原 16 周记录。孩子查一份有遗漏的说明，再交出另一份同类说明，两种顺序各 4 次。接手者按固定规则执行。模拟数据只解释方法。</p>';
const method=`<p>同组 ${data.n} 人来自 6 所虚构学校。每人各做 8 次查错和 8 次交接。逐人相减，中间一半相差 ${data.delta.low}–${data.delta.high} 次。云朵17 相差 ${data.me.gap} 次。同组有 ${data.unusual} 人也相差至少这么多。</p>
<p>这支持先看看“能不能把已知条件写给别人”。两个任务的难度可能不同，图标是否顺手也会影响结果。模拟组不能推断真实儿童中有多少人如此。</p>`;
const rows=()=>table(['副本主题','查出遗漏','初版可交接','接手者停下后'],sample.map(x=>[x.title,x.review?'是':'未查出',x.published?'是':'待补',x.change||'初版通过，无需复试']));
const replay=`<div class="playback"><svg viewBox="0 0 400 210" role="img" aria-label="云上邮局航图示意。北线起雾，交接图没有标出改走南线的条件。">
 <rect width="400" height="210" fill="#e8f4f5"/>
 <path d="M50 105L184 46L350 105 M50 105L184 163L350 105" stroke="#a7c6c6" stroke-width="6" fill="none" stroke-dasharray="6 5"/>
 <path id="route" d="M50 105L184 46L350 105" stroke="#c96334" stroke-width="5" fill="none"/>
 <g fill="#133f48">${[[50,105],[184,46],[184,163],[350,105]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="24"/>`).join('')}</g>
 <g fill="white" font-size="14" text-anchor="middle"><text x="50" y="110">邮局</text><text x="184" y="51">北岛</text><text x="184" y="168">南岛</text><text x="350" y="110">灯塔</text></g>
 <g fill="#adc3d0"><rect x="222" y="43" width="64" height="20" rx="10"/><circle cx="241" cy="42" r="13"/><circle cx="261" cy="43" r="16"/></g>
 <text x="254" y="55" font-size="13" text-anchor="middle" fill="#193a4a">封航</text>
 <text id="legend" x="195" y="111" font-size="16" font-weight="bold" text-anchor="middle" fill="#924522">图上只留了近路</text>
 <circle id="plane" cx="113" cy="77" r="10" fill="#ffba58" stroke="white" stroke-width="3"/></svg>
 <div><div class="kicker">北线起雾　 /　情境重演</div><div id="screen" aria-live="polite"><h3>自己飞得过去，别人接不了班</h3><p>他知道北线已封，自己能绕道。交出的图只标了平时的近路。接手的人没有看见他心里的那条规则。</p></div>
 <div class="steps"><button data-step="0" aria-pressed="true">① 看原图</button><button data-step="1">② 换人试飞</button><button data-step="2">③ 看他改哪儿</button></div>
 <small>根据补充模拟副本绘制，非游戏录像。</small></div></div>`;
const stepScript=`const screen=document.getElementById('screen'),initial=screen.innerHTML;
 const show=(i)=>{for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(+b.dataset.step===i));
 screen.innerHTML=[initial,'<h3>邮差停在岔口</h3><p>他没有收到提示，只看见邮差照图走到封航点。要是作者已经离开，这封信会留在哪里？</p>','<h3>把“什么时候”留在图上</h3><p>他在分岔前加上雾天标志和指向南岛的箭头。邮差按新版走通了。这次没人需要在旁边解释。</p>'][i];
 document.getElementById('legend').textContent=['图上只留了近路','封航了，接下来呢？','有雾就走南线'][i];
 const dot=document.getElementById('plane'),line=document.getElementById('route');
 line.setAttribute('d',['M50 105L184 46L350 105','M50 105L184 46L229 62','M50 105L184 163L350 105'][i]);line.setAttribute('stroke',i===2?'#0b806e':'#c96334');
 dot.setAttribute('cx',[113,229,330][i]);dot.setAttribute('cy',[77,62,114][i]);};
 for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>show(+b.dataset.step);`;
const parent=hero('写给家长　 /　这一学期我看见的孩子','他查出 AI 少算了 4 格电，<br>却漏画了<strong>自己知道的条件</strong>。','遇到别人给的航线，他会动手查证。轮到自己做设计，他有时默认别人也知道什么时候该改道。最值得试的一件事，是让他亲眼看见自己的作品怎样被使用。')+
'<h2>一张航图，让我换了一个看法</h2>'+replay+
'<h2>这只发生过一次吗？</h2>'+metrics()+boundary+
call('<b>我会先给他一位试玩者。</b> 他已经有检查错误的办法。接下来可以试着把检查的对象从别人的方案换成自己的初稿。直接替他指出漏项，就看不到他能否自己发现了。')+
`<div class="page2"><h2>在家可以怎么陪？十分钟，做一次“家里邮差”</h2>
<div class="panel"><p><b>准备</b>　把一本书当包裹，客厅和书桌当两个站。请他画一张别人能照着走的投递图，告诉他“有时书桌上会没有人”。允许他只摆玩具或指路。</p>
<p><b>第一次</b>　只按他留下的办法走。到了空桌旁先停下来，把纸给他看。可以说“我照你的图走到这儿了。”等他自己决定要不要改。</p>
<p><b>第二次</b>　换一个接手的人，或者你全程不问。看看这一次包裹能不能找到去处。无论成败都可以就此收工。</p></div></div>
<h2>家长最值得追问的三件事</h2>`+
fold('他是不是不善于合作？','<p>现有材料不支持这个判断。同桌说分不清颜色后，他换了三角门，还请同桌重走。真实需要一旦可见，他会回应。下一次值得看的是，搭档还没开口时，他会不会主动给对方留条退路。</p>')+
fold('放到数学、写作和编程里，会是什么样？','<p>这些都是待验证的猜想。做应用题时可以让他挑一道“答案对但少写条件”的解法，接着请别人只看他的步骤复算。写规则时试着删掉一句，让读者说在哪里停。编程时让他故意送一封空地址的信，看他会不会在运行前预留例外分支。一次任选一个。</p>')+
fold('接下来更值得投入什么？','<p>先试两次有真实用户的小项目，例如为家人做一张周末路线图，给朋友做一关能独自通关的游戏。若他主动追着试玩者看、修改后又找人验证，再给他更多设计和测试的机会。如果更享受独自排错，就保留个人世界。证据尚不足以决定报什么班或给他定方向。</p>')+
fold('这组差异在同样任务里常见吗？',method)+
'<h2>下一次，我们要看见什么变化？</h2>'+box('把进步定义成一个看得见的瞬间','在新的任务里，别人还没问，他已经主动在说明上留下“如果……就……”的选择。哪怕只是一枚图标，也值得具体地告诉他“你不在旁边，我也能接着走了。”','mint');
const grades=table(['综合能力','两次观察','稳定 / 亮点','可以教给同伴的做法或要补的条件'],areas.map((x,i)=>[x.label,x.pair.map(t=>t.id).join(' · '),'L'+x.value+(x.value<x.bright?' / L'+x.bright:''),['让接力站利用顺风省电','拿没见过的信封测试分类','先排除不可用的站，再比远近','把口头补的岔口条件留在图上','约定断信号时谁先检查','对照风向表，找出 AI 漏项'][i]]));
const teacher=hero('老师的课前一眼　 /　六年级','给他一个<strong>交班机会</strong>。<br>第一轮，先别提醒他漏了什么。','建议让他先设计、再接别人的班。要看清的是他能否把自己会用的规则，变成搭档离开他也能用的说明。')+
'<h2>下次课拿出 8 分钟，不加一张表</h2>'+
table(['时间','情境与教师原话','旁观时留意'],[
 ['0–2 分','“两座塔有时收不到灯号，请把值班办法留给下一班。”','只说明条件，不给解决方案。'],
 ['2–4 分','两人换屏。新值班员只按留下的方案走。故意漏一次灯号。','初版有没有写谁先查？'],
 ['4–6 分','“他照图走到了这里。”允许原作者改一处。','他改的是灯的外观，还是双方的行动？'],
 ['6–8 分','换岗再演一次。也可以用两枚棋子演。','双方能否不靠口头救场恢复工作？']
 ])+call('<b>没有同桌</b>　由脚本扮演另一座塔，只观察条件表达。有人直接告诉他答案，就记下帮助来源。两种情况都保留个人作品，不进入独立真人协作比较。')+
'<h2>同一个作品，哪些判断该分开？</h2><div class="grid">'+
box('已经反复看见','E03 绕过封航段，E11 先排除停电站。他能把“先查可用性”带到另一种故障。可以请他出一道专门让最近路线失效的题。','mint')+
box('仍需验证','E04 靠口头补充，E13 漏灯后两人等待。但 E05 改过交接台，E12 也改过申诉牌。先区分“能响应反馈”和“能预见别人的困难”。','sand')+'</div>'+
'<h2>六项记录 · 社团草稿</h2>'+grades+'<p class="fine">两次不同情境都出现的等级记为稳定表现。L2 自主完成本人部分，L3 据反馈改动复试，L4 在变式中复用。原记录不因补充模拟改变。</p>'+
'<div class="page2"><h2>若下节课出现不同结果，怎样接下去？</h2></div>'+branches()+
'<h2>给家长的一句话</h2>'+box('可以直接说','他已经会替一条不可靠的路线找反例。这周我想请他试试，能不能在自己交图之前也找出一个例外。家里如果玩送信游戏，您只要照图走，留给他自己发现的机会。')+
'<h2>教研依据</h2>'+metrics()+boundary+method;
function branches(){
 return table(['实际看到','怎样更新判断','下一次安排'],routes.map(r=>r.slice(1)));
}
const learner=hero('云朵17 的工作台　 /　给未来的我','你给邮局留下了<strong>一条好用的办法</strong>。','先看看哪些路还能走，再去比哪条路近。你用它绕过了雾区，又躲开了停电的充电站。现在有个地方想借用你的办法。')+
`<h2>你的第 17 次冒险　·　两座塔同时安静了</h2>
<div class="panel"><p>你留下过一个心愿，“下次我想让两座塔失联以后自己恢复。”今天，副塔少发了一次灯号。两边都以为对方会先开口。</p>
<div id="lights" aria-live="polite"><div><i></i>主塔</div><div><b id="state">互相等待</b><span id="signal">没有收到灯号</span></div><div><i></i>副塔</div></div>
<h3>试试你想给下一班留下的办法</h3><p class="print">把灯放大、两边同时发问、约好主塔先问副塔再答，分别会发生什么？</p>
<div class="steps"><button data-try="large">把灯放大</button><button data-try="cross">两边同时发问</button><button data-try="ok">主塔先问，副塔回应</button><button data-try="reset">重来</button></div>
<div id="response" aria-live="polite">这两座塔共用一个频道，同时说话就听不清。你可以试很多次，也可以自己发明一条新规则。</div>
<p class="fine">这是故事里的模拟器。这里怎么选都不打分，也不会上传。</p></div>
<h2>有一件事，你比这份记录更清楚</h2>
<div class="panel"><p>那张没有画出岔口条件的图，你当时是怎么想的？</p>
<div class="steps"><button data-self="0">我觉得搭档已经知道了</button><button data-self="1">我没找到合适的图标</button><button data-self="2">我想让他自己猜</button><button data-self="3">我不记得了</button></div>
<div id="self" aria-live="polite">愿意的话，可以改一改我对这张图的理解。只在这里预览。</div></div>
<h2>离开屏幕后也能玩</h2>`+box('和同桌各拿一支笔，背靠背画图','画一条路和一座偶尔关闭的桥。把画交给同桌，自己先不说话。等他走完，看看你们想的是不是同一条路。你们还可以故意留一个谜题，记得先告诉他这是寻宝游戏。','mint')+
'<h2>我想带走的三个瞬间</h2>'+table(['我选的','属于我的发现'],[['一问','如果只剩六格，你还走那条路吗？'],['一改','先排除停电站，再比较哪一座更近。'],['一作','会改道的云上邮局。风车是同桌搭的，候选线路来自 AI 卡。']]);
const learnerScript=`for(const b of document.querySelectorAll('[data-try]'))b.onclick=()=>{
 const k=b.dataset.try;document.getElementById('lights').className=k;
 const [s,n,t]={large:['仍在等','灯变大了，没有人发信','灯再大也得有人先发信。试试把接班人该做的第一步留给他。'],cross:['听不清','同一时间 · 两道信号','两座塔都在发问。这个频道一次只能听一个人说话，能不能商量一下顺序？'],ok:['重新联络','主塔询问 → 副塔确认','这一次，两边都知道谁先开口了。再想一个难题，如果主塔也没电了，谁来打破等待？'],reset:['互相等待','没有收到灯号','两边又回到了起点。你还想试哪种办法？']}[k];
 document.getElementById('state').textContent=s;document.getElementById('signal').textContent=n;document.getElementById('response').textContent=t;
 };
 for(const b of document.querySelectorAll('[data-self]'))b.onclick=()=>{document.getElementById('self').textContent=['那就请一位没来过岛上的新伙伴试试。同桌可能真的知道。','下次先用一块现成的箭头牌，或者直接录一句话。看看换个工具会不会更顺手。','原来你在做谜题！那就把这张图收进寻宝作品集。等你愿意做说明图的时候再看。','没关系。我们先把这条想法放一放。'][+b.dataset.self]};`;
const counts=Array.from({length:17},(_,i)=>simulateHandoffs().filter(p=>measures(p.rows)?.gap===i-8).length);
const owner=hero('产品与教研　 /　这一周的判断','如果只能改一处，<br>先做<strong>“让别人照着玩一次”</strong>。','让孩子看到使用者停在了哪里，给他亲手修改的机会。产品是否值得留下，要看下一次没有提示时，他能否把经验带到另一个作品里。')+
'<h2>现有评价会错过什么？</h2>'+box('一次好作品，可能有两种完全不同的来历','A 同学初稿就写清了意外。B 同学得到明确答案后才补上。只看终稿，两人都成功，按修改次数甚至会奖励 B。需要同时保留初稿是否可用、反馈来源、改后复验，并给一次没有提示的新机会。')+
'<h2>从个人决策到可验证的产品假设</h2>'+
table(['对象','现在能交付什么','下次回来验证什么'],[
 ['家庭','一段孩子自己重做的前后对照，一次无需买材料的家庭游戏。','家长能否讲出一个新发现？孩子是否愿意让家长试玩？'],
 ['教师','上课前只看一个观察点。作品有记录时自动整理，没证据就留空。','课堂是否无需补表？下节课能否观察到无提示迁移？'],
 ['学生','得到能继续创作的副本，有权指出 AI 看错了。','他是否自愿修改、另做一关或邀请同桌？'],
 ['课程作者','保留自由周，同时给设计者和接班者各一次机会。','换成温室、剧场后，是否还观察到相同的差异？']])+
call('<b>家庭版值得持续提供的内容</b>　上周的疑问，这周用新作品回答。孩子的作品、解释与纠错权始终保留。可以试验家庭共玩副本与连续作品回放的价值，不能从模拟样本推断续费率。')+
'<h2>先验证一次干预</h2>'+box('两个版本都允许自由创作','<p>在相同初稿遗漏、同一任务难度的自愿参与者中，随机给一组看无声试走，另一组只看自己的初稿相同时间。两组都能自由修改。一周后换场景，不提示，只记录第一次交付能否处理例外。</p><p>按分组保留人数、有效机会、流失、帮助来源和第一版通过率，另看自愿续玩、被打断次数、老师额外用时。若只是当场改得更好，后续不能迁移，就不能宣称形成能力。两组在观察后都可体验回放。</p>')+
'<div class="page2"><h2>补充模拟　·　先把分母说清楚</h2></div>'+boundary+method+
'<div class="panel"><h3>每人查错次数减去首次交接通过次数</h3><div class="stats">'+counts.map((n,i)=>n?`<div>${n}<i class="${i===13?'personal':''}" style="height:${Math.max(3,100*n/Math.max(...counts))}px"></i>${i-8}</div>`:'').join('')+'</div><small>上方为人数，横轴为次数差。橙色标出本例的差值。零人数的列省略。</small></div>'+
'<h2>八组记录能否推翻先前的判断？</h2>'+rows()+
'<p class="fine">HANDOFF-SIM-02 · 每校 60 名虚构学生。360 人中 '+(360-data.n)+' 人缺项，完整案例 '+data.n+' 人，最大校 '+data.largest+' 人。配对差由每人两类任务相减，未对 5/6 建常模。组内差由模拟参数产生，不能作为真实发生率。参考组与旧学期模拟组分别生成，不联结个体。</p>'+
call('只在特定条件下观察到的行为，不宜固化成儿童特质。两类任务在表达负担、先后顺序和熟悉程度上都可能不同。正式研究应平衡顺序、核验等值性并检查缺失偏差。');
const personal=hero('私人第二大脑　 /　谁可以修正这条记录','我会排查别人的设计。<br><strong>我会检查自己的初稿吗？</strong>','先把它作为一个可以推翻的问题保留下来。记录中有两次，他在别人停下之前就把条件留给了对方。')+
'<h2>一条可以被推翻的判断</h2>'+table(['记录','内容'],[
 ['事实','E04 的岔路要口头补充，E13 的失联没有约定。E05 和 E12 显示他能响应反馈。'],
 ['工作假设','规则在别人的作品里，他容易看见。交出自己的第一版时，有时省略自己熟悉的条件。'],
 ['相反的证据','副本里的双面旗和三角门第一次就能用。两者都把规则直接放在了物件上。'],
 ['另一个解释','也许抽象图示很费劲，或者他想做谜题。先问作品用途，允许他说 AI 理解错了。'],
 ['最少干预','给同样的条件，一次只需放现成标记，一次可以口述。若口述能提前交代，先把注意力移到表达工具。'],
 ['何时停用','孩子纠正用途就移除不适用的推断。连续两次不同新任务都能预先交代时，停止主动提供此类练习。']])+
'<h2>下周，记录会怎样改变？</h2><div class="panel"><h3>新情境　·　图书馆关门了，还书怎么办？</h3><p>允许摆好图标，也能用一句语音给下个读者留言。第一次先不提醒。选一种可能的结果，看看 AI 应当怎样调整。</p><div class="interactive row"><select aria-label="假设下一次观察结果" id="scenario">'+routes.map(r=>'<option value="'+r[0]+'">'+r[1]+'</option>').join('')+'</select><button id="download">下载模拟修订</button></div><div class="interactive" id="output" aria-live="polite"></div><p class="fine">这是一次假设演示。不会覆盖原记录，也不会据此升降等级。</p></div><div class="print">'+branches()+'</div>'+
'<h2>我做过的作品，连着哪些知识？</h2>'+table(['知识','已经能做什么','还缺哪次观察'],[
 ['条件与代价','E03 / E10 / E11　对照风向、供电及预算，先筛不可用方案。','换成载重限制，能否主动检查 AI 的假设？'],
 ['分类与反例','E06 / E14　从空地址信件到新图案，学会用意外输入测试。','能否在第一次运行前就留出和示例不同的测试件？'],
 ['让规则可见','E01 / E05　用旗尾与形状代替单一线索。','能否把“等不到信号”这种看不见的条件也放进作品？'],
 ['共同约定','E12 / E13　能为误退安排复核人，失联时两边却都在等待。','能否事先说清何时、由谁、做什么？']])+
'<h2>这条推断具体来自哪里？</h2>'+metrics()+boundary+rows()+method;
const selfScript=`const routes=${JSON.stringify(routes.map(r=>nextObservation(r[0])))},choice=document.getElementById('scenario');
choice.onchange=()=>{const r=routes[choice.selectedIndex];document.getElementById('output').innerHTML='<b>修订</b>　'+r.revision+'<br><b>下次</b>　'+r.next};choice.onchange();
document.getElementById('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(routes[choice.selectedIndex],null,2)],{type:'application/json'}));a.download='N01-模拟修订.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};`;
const views={Family:['家长',parent,stepScript],Teacher:['老师',teacher,''],Student:['学生',learner,learnerScript],Personal:['第二大脑',personal,selfScript],Research:['产品与教研',owner,'']};
export function portrait(css,initial,full=false){
 const [label,body,js]=views[initial];
 return `<!DOCTYPE html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>云上邮局 · ${label} · 模拟样例</title><style>${css}</style>
 <body class="${initial}"><div class="top"><nav><strong><i></i> 云上邮局</strong>${full?Object.entries(views).map(([k,[v]])=>'<a href="#'+k+'" class="'+(k===initial?'active':'')+'">'+v+'</a>').join(''):label+'版'}<button onclick="window.print()">打印</button></nav></div>
 <main><div class="meta"><b>云朵17　 /　六年级　 /　${full?'教研全览 · 含私人样例':label+'版'}</b><span>虚构人物 · 全模拟数据</span></div><div id="body">${body}</div></main>
 <div class="end">本地演示　 ·　无真实儿童数据　 ·　不自动保存、上传或发送　 ·　${full?'本页含全部视角，请勿当作分发版':'仅供体验'}</div>
 ${full?'<script>const html='+JSON.stringify(Object.fromEntries(Object.entries(views).map(([k,v])=>[k,v[1]]))).replaceAll('<','\\u003c')+'; function switchPage(){const id=Object.hasOwn(html,location.hash.slice(1))?location.hash.slice(1):"Family";document.body.className=id;document.getElementById("body").innerHTML=html[id];for(const a of document.links)a.classList.toggle("active",a.hash==="#"+id);window.scrollTo(0,0);if(id==="Family"){'+stepScript+'}if(id==="Student"){'+learnerScript+'}if(id==="Personal"){'+selfScript+'}}window.onhashchange=switchPage;switchPage()</script>':'<script>'+js+'</script>'}</html>`;
}
