// Shared by the map, student studio and printable teacher plan. Direct file opening is supported.
const clubWeeks = [
 ['我的新家园','给新朋友一个好找的家','搭一栋有标志的屋子，让第一次来的人也能认出它。','看一看同桌的家，描述最容易记住的地方。','换个角度，试试还能不能找到家。','创造力 · 沟通表达','海獭阿浪','我带了乔迁礼物！从码头上岸，我应该找什么标志？'],
 ['开一家小店','让你的第一位顾客找到想要的东西','把家旁边的一块空地变成商店，设计商品、招牌和价格。','轮流当老板和顾客，找出一种让人看不懂的地方。','请顾客试买，根据反馈调整招牌或价格。','沟通表达 · 解决问题','面包师小麦','我有 6 枚贝壳。能在你的店里买到什么？'],
 ['小镇通车了','让送货车从码头开到小店','沿着草地铺路，试车、定位断点，再改道。','一个人指路，一个人试车。交换角色再试一次。','保留你喜欢的树，看看能不能绕过去。','解决问题 · 自主学习','司机豆豆','货物上岸了！我只敢走连在一起的路，能帮我试一趟吗？'],
 ['周末集市','邀请朋友逛一场你设计的集市','布置不同摊位，办一个有名字、有玩法的小活动。','先让同桌来当游客，根据试玩意见改一个地方。','让朋友自己走一遍，听听他最喜欢的安排。','社交协作 · 创造力','旅行家米娅','今天我想当第一位游客。你的集市怎么玩？'],
 ['岛上的秘密','把熟悉的角落变成寻宝游戏','设计起点、两条线索和一个意外结局。','互换地图，记录第一次走错的位置。','藏起一条线索，换成能看懂的地标。','创造力 · 解决问题','寻宝人'],
 ['给小动物安个家','从另一个角色的眼睛看小镇','选一种动物，规划食物、活动区和安全的窝。','请伙伴扮演小动物，沿路线走一次。','让 AI 扮演体型更大的访客，检查入口。','自主学习 · AI 驾驭','动物护理员'],
 ['会说话的博物馆','把最喜欢的物品讲给别人听','收集三个有故事的物品，设计一个可参观的小展览。','伙伴只看展品猜故事，交换后补充讲解。','把一段介绍改成无字演示。','沟通表达 · 自主学习','小馆长'],
 ['半程开放日','找到自己想完成的一件事','回看前七周，选一个想继续的作品或从喜欢的游戏开始改造。','用一句话说出自己做的决定，收下一条建议。','留下一个版本和接下来最想做的改动。','创造力 · 社交协作','策展人'],
 ['屋顶上的花园','让植物和房子住在一起','给一处建筑加花园，看看怎么上去、如何运水。','请同桌寻找最方便的入口。','缩小花园，保留最喜欢的一点。','解决问题 · 创造力','园艺师'],
 ['机关实验室','发明一个能重复使用的小装置','挑一个反复发生的小麻烦，尝试开关、机关或代码方块。','请同桌试着触发装置，记录一次失败。','向 AI 要两个办法，选一个验证并指出局限。','AI 驾驭 · 解决问题','机械师'],
 ['夜航灯塔','让陌生旅客看懂你的信号','给夜里的街道设计导航标记，观察不同方向和距离的效果。','一人设计信号，另一人按信号到达目的地。','把办法移到另一条路试试。','沟通表达 · 解决问题','领航员'],
 ['小镇广播站','为别人报道一件有意思的事','经同意后采访伙伴，制作简短图文、对白或导览。','把内容给被采访者确认，改正误解。','请 AI 提两个标题，用自己的话决定标题。','沟通表达 · AI 驾驭','小记者'],
 ['我来改规则','让更多朋友玩得开心','重新设计一个熟悉游戏的胜利条件。','两人试玩，观察双方是否都有机会参与。','根据反馈调整规则，再玩一轮。','社交协作 · 创造力','游戏设计师'],
 ['作品工作室','把最想做的项目往前推进一步','选好可展示的最小作品，优先完成核心玩法。','互相说明各自负责的部分，约好试玩时间。','让 AI 扮演不同访客，挑出一条有用的意见。','自主学习 · AI 驾驭','制作人'],
 ['第一次彩排','让第一次看到作品的人也能上手','邀请伙伴静默试玩，记录卡住的地方，留下改进前后两个版本。','交换试玩者与观察者角色。','整理作品名、自己的贡献、得到的帮助和变化。','解决问题 · 沟通表达','体验员'],
 ['我们的海岛节','把这个学期的创造送给未来的自己','自由选择个人演示、双人展演或地块联展，保存自己的作品。','给伙伴一条具体的赞赏，讲述自己的一个突破。','选一个下学期还想继续的点子写进成长册。','社交协作 · 自主学习','未来的自己']
].map(([title,goal,make,pair,retry,skill,role,line],i)=>({week:i+1,title,goal,make,pair,retry,skill,role,line}));

const clubSkills = ['创造力','自主学习','解决问题','沟通表达','社交协作','AI 驾驭'];
const clubStages = ['待观察','模仿','独立','改进','迁移','创新','引领'];
const tiles = {home:'小屋',tree:'大树',flower:'花圃',shop:'小店',road:'小路',stall:'摊位',flag:'彩旗',clear:'橡皮'};
const cells = 10, pier = 94;
const emptyTown = () => ({5:'tree',7:'tree',11:'tree',12:'flower',14:'tree',18:'tree',21:'tree',29:'flower',32:'tree',37:'flower',42:'flower',47:'tree',48:'tree',60:'tree',68:'tree',71:'tree',72:'flower',78:'flower',83:'tree',87:'tree',94:'road'});
const has = (grid,t) => Object.values(grid).includes(t);
function routeToShop(grid) {
    const paths = [[pier]], seen = new Set([pier]);
    for(const path of paths){
        const i=path.at(-1);
        for(const j of [i-10,i+10,i-1,i+1]){
            if(j<0 || j>=100 || seen.has(j) || Math.abs(j%10-i%10)>1) continue;
            if(grid[j]==='shop') return path.concat(j);
            if(grid[j]==='road'){ seen.add(j); paths.push(path.concat(j)); }
        }
    }
    return [];
}
function weekTasks(s,w){
    const g=s.grid, ok=type=>s.events.some(e=>e.w===w && e.kind===type);
    return [
        [['搭建一间小屋',has(g,'home')],['在家旁边种树、种花或插旗',Object.keys(g).some(k=>g[k]==='home'&&[-10,10,-1,1].some(d=>Math.abs((+k+d)%10-k%10)<=1&&['flower','flag','tree'].includes(g[+k+d])))],['给家园取名并邀请阿浪',ok('welcome')]],
        [['建一间有条纹棚的小店',has(g,'shop')],['写下商品名和贝壳价',!!s.product],['让小麦买到商品',ok('buy')]],
        [['在岛上建一间小店',has(g,'shop')],['从码头铺路到店门口',!!routeToShop(g).length],['完成送货试车',ok('drive')]],
        [['摆出两个或更多摊位',Object.values(g).filter(t=>t==='stall').length>=2],['插一面集市彩旗',has(g,'flag')],['为集市定玩法并开市',ok('fair')]]
    ][w-1];
}
const clean = s=>String(s??'').trim().slice(0,100);
function validGrid(g){
    return !!g && !Array.isArray(g) && g[pier]==='road' && Object.entries(g).every(([k,v])=>/^(0|[1-9]\d?)$/.test(k)&&typeof v==='string'&&Object.hasOwn(tiles,v)&&v!=='clear');
}
const newClub = () => ({v:1,week:1,grid:emptyTown(),home:'',product:'',price:5,fair:'',events:[],works:[],notes:[],updated:0});
function asClub(s){
    if(s?.v!==1 || !validGrid(s.grid)|| ![1,2,3,4].includes(s.week)||!Array.isArray(s.works)||!Array.isArray(s.events)||!Array.isArray(s.notes) ||
        s.works.some(w=>!validGrid(w.grid)||!clubWeeks[w.week-1]) || [...s.works,...s.notes,...s.events].some(e=>!e||typeof e!=='object')) throw Error('不是有效的海岛档案');
    const validText=(obj,keys)=>keys.every(k=>typeof (obj[k]??'')==='string'&&(obj[k]??'').length<=180);
    ClubNorms.validateTrials(s.trials);
    const moments=s.moments??[];
    if(!Array.isArray(moments)||moments.length>4||moments.some(w=>!validGrid(w?.grid))||
        new Set(moments.map(w=>w.week)).size!==moments.length)throw Error('无效的成长记录');
    const sources=[...s.works,...moments];
    if(s.works.length>80||s.notes.length>84||s.events.length>480||
        ![s,...sources].every(w=>[1,2,3,4].includes(w.week)&&validText(w,['home','rule','fair','product','mine','help','title','reflection','starText'])&&Number.isInteger(w.price)&&w.price>=1&&w.price<=99)||
        sources.some(w=>!Number.isSafeInteger(w.at)||w.trace!==undefined&&(!Array.isArray(w.trace)||w.trace.length>26||
            w.trace.some(e=>!e||e.w!==w.week||!Number.isSafeInteger(e.at)||typeof e.kind!=='string'||typeof e.detail!=='string'||!validText(e,['kind','detail']))))||
        s.notes.some(n=>!sources.some(w=>w.at===n.at&&w.week===n.week)||!Array.isArray(n.levels)||n.levels.length!==6||
            n.levels.some(i=>!Number.isInteger(i)||i<0||i>6)||!validText(n,['fact','skill','family','next']))||
        s.events.some(e=>!Number.isSafeInteger(e.at)||![1,2,3,4].includes(e.w)||!validText(e,['kind','detail'])))throw Error('不支持的记录');
    for(const n of s.notes){
        if(n.mirror){
            const w=sources.find(w=>w.at===n.at);
            n.mirror=mirrorFor(n.mirror,w,traceOf(s,w));
        }
    }
    return s;
}
