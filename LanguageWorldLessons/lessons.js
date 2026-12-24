// Activities are separate from pages. L8 visits the same free-talk page twice.
export const lessons = {
    en: {
        id:'be-l8-workplace', lang:'en-US', title:'描述你的办公环境', level:'商务英语 L8',
        stops:['办公区','员工设施','街角咖啡馆','租赁中心'],
        names:{teacher:'Alex',Jenna:'Jenna',Jessica:'Jessica'},
        actions:[['desk'],['meeting','lounge','games','cafeteria','coffeeArea','nursing'],['Jenna','coffee','A'],['Jessica','B']],
        route:[
            [1,1,'Meet Alex','走近 Alex，告诉他你在哪里工作。'],
            [2,1,'Look around','看看右边的工位，选一个形容词描述空间。'],
            [3,1,'Real or ideal?','比较眼前的办公室和你的理想工作环境。'],
            [4,2,'Your top three','按偏好依次选择三项设施，解释你的排序。'],
            [5,3,'A new office','到左边的咖啡馆找 Jenna，了解新办公室。','Jenna'],
            [6,3,'Coffee break','你是 Mark，和 Jenna 聊三到五轮，问问她的感受。','Jenna'],
            [10,3,'Free talk','办公环境会怎样影响员工的工作表现？'],
            [7,3,'A trip to LA','你是 Lee，要出差两个月。说说你对短租办公室的要求。'],
            [8,3,'Compare offices','右边是市中心的 A。继续向前到租赁中心看 B，再选一间。','Jessica'],
            [9,4,'Call Jessica','向 Jessica 说明选择。用两个形容词和一个程度副词谈利弊。','Jessica'],
            [10,4,'One last pitch','独立描述你的理想办公室，说明最重要的设施和理由。']
        ],
    },
    ja: {
        id:'ja-n2-grammar-01', lang:'ja-JP', title:'立场与判断依据', level:'日语 N2',
        stops:['语言教室','校园摄影展','线索展厅','研讨教室'],
        names:{teacher:'先生',student:'葵',parent:'田中',curator:'佐藤'},
        actions:[['library'],['student','photo1','photo2','photo3','parent'],['curator','clue1','clue2','clue3'],['review']],
        route:[
            [1,1,'立場と判断','跟老师去参观校园展，区分身份、立场与判断依据。'],
            [2,2,'～として','找到留学生葵，选一件展品，介绍她的身份。','student'],
            [3,2,'～にとって','跟葵聊一聊，这张照片对你有什么意义？','student'],
            [4,2,'ミニテスト','打开课件，逐题完成两道有关父亲的原题。'],
            [5,2,'～にしたら','听听田中的想法，从家长的角度说一句话。','parent'],
            [6,3,'～からいうと','找策展人佐藤，从展品的某个方面作评价。','curator'],
            [7,3,'～から見ると','换个角度，从观众的视角介绍这件展品。','curator'],
            [8,3,'～からすると','在展厅选择一条线索，说明你作出判断的依据。'],
            [9,3,'～からして','只选一个细节，由此推断整体。'],
            [10,4,'七つの表現','回到教室，在课件中比较七组句型的接续与用法。'],
            [11,4,'総合練習','逐题回答五道辨析题。答错时先听提示，再试一次。'],
            [12,4,'自分の言葉で','合上课件，独立造两个句子。分别使用 からして 和 にとって 或 にしたら。']
        ],
    },
};
export const labels={
    desk:'办公桌',meeting:'会议室',lounge:'休息区',games:'游戏区',cafeteria:'餐厅',coffeeArea:'咖啡区',nursing:'母婴室',coffee:'咖啡机',
    A:'A · 市中心',B:'B · 通勤 40 分钟',board:'教室屏幕',library:'图书角',review:'研讨桌',
    photo1:'星空照片',photo2:'庭园照片',photo3:'夏日照片',clue1:'电扇',clue2:'茶盘',clue3:'星象仪',
};
export const facilities=['meeting','lounge','games','cafeteria','coffeeArea','nursing'];
export function activityForPage(route,index,page) {
    if (route[index][0]===page) return index;
    const next=route.findIndex(([p],i)=>i>index && p===page);
    return next>=0 ? next : route.findIndex(([p])=>p===page);
}
export function hintForChoice(selected) {
    const rental=selected.filter(key=>key==='A'||key==='B').at(-1);
    if (rental==='A') return 'A is downtown, but it’s cramped. How would you make room for your team?';
    if (rental==='B') return 'B is spacious. Would the extra space be worth a 40-minute commute?';
    return '';
}
export function askingTeacher(text) {
    return /\b(help|hint|how (do|can) (i|you) say|teacher|alex|what does .+ mean)\b|怎么说|怎么讲|提示|帮我|老师|什么意思|先生|ヒント|教えて|わからない|分かりません/iu.test(text);
}
