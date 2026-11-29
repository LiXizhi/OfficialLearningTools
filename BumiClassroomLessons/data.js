// 《小布米 Bumi · 具身智能进校园产品与全科课程方案》一镜到底 H5 数据（面向校长与渠道代理商）
window.bumiShowcaseData = {
  kpis: [
    { num: '94cm · ≈12kg', label: '小学生坐姿平视高度', desc: '消除成人讲台压迫感，单人可轻松抱进任何班级' },
    { num: '↑↓←→ 极简控场', label: '小米蓝牙遥控器隐式操控', desc: '任课老师 10 分钟上手，不低头看屏幕也能稳控走位' },
    { num: 'PPT + AI 助教', label: '赋能「AI 课程互动助手」', desc: '每页课件自带交互规则，普通教师零代码改造日常课' },
    { num: '主科 + 28 节专课', label: '1 台真机 + 全班 3D 孪生', desc: '语数外主科高频互动，机房全班同步学通识与编程' }
  ],

  coreSubjects: [
    {
      id: 'english',
      badge: '主科场景 01 · 小学英语',
      title: '把教室变实景英文小镇，让最害羞（SHY）的孩子也敢开口',
      summary: '用全身反应法（TPR）和“外星交换生”角色面具，把高焦虑的“被老师点名抽查”变成零压力的“教外星小学弟认路认文具”。',
      simMode: 'english',
      simBtn: '在下方 3D 教室体验英语课装扮 ↓',
      cards: [
        {
          tag: '全班 TPR 指路沙盘',
          title: '四个小组变英文街区，开口说对才走对',
          image: 'assets/english-town-navigation.webp',
          alt: '小学英语实景互动：前方大屏展示英文小镇地图，四个大组课桌摆放 Library、Park、Hospital、Post Office 桌牌，学生开口用英语指路，老师在侧边按小米遥控器方向键操控小布米沿过道走向对应课桌。',
          caption: '学生说对 “Go straight, turn right at the Park”，老师按遥控器方向键带小布米精准打卡',
          bullets: [
            ['🖥️ 大屏联动', '投屏 3D 英文街区地图与句型支架，AI 课程互动助手听懂指令即点亮对应建筑'],
            ['🎮 隐式遥控', '老师单手握小米遥控器按 ↑ →，让小布米沿课桌过道走到对应地标组'],
            ['🧒 课堂效果', '全班紧盯机器人在自己课桌间转弯，方位介词与祈使句当堂内化']
          ]
        },
        {
          tag: 'SHY 内向学生破冰',
          title: '戴上外星触角面具，专治后排不敢举手',
          image: 'assets/english-shy-alien.webp',
          alt: '小布米头戴绿色外星人触角发箍走到内向害羞的小女孩课桌旁，视线与坐着的女孩齐平并歪头请教，女孩微笑着举起文具盒用英语教小布米认识铅笔。',
          caption: '94cm 平视高度 ＋“迫降地球不认识文具”人设，内向女孩主动举起铅笔当小老师',
          bullets: [
            ['🎭 角色面具', '低成本卡纸外星触角一戴，立刻切换“刚来地球、听不懂快语速”的呆萌学弟'],
            ['🎮 精准巡班', '老师遥控小布米溜达到平时不敢开口的 SHY 学生桌旁停步歪头'],
            ['🧒 费曼开口', '孩子不再怕答错被笑话，轻声说出 “This is my pencil” 收获全场掌声']
          ]
        }
      ]
    },
    {
      id: 'chinese',
      badge: '主科场景 02 · 小学语文',
      title: '戴古人面具移步换景，用“故意走错步态”吃透字词微差',
      summary: '把抽象的游记游踪、古诗意境与近义动词，变成教室过道里看得见、能找茬、能触发大屏造景的具身剧场。',
      simMode: 'chinese',
      simBtn: '在下方 3D 教室切换李白面具 ↓',
      cards: [
        {
          tag: '古诗游记 · 移步换景',
          title: '小布米戴李白面具游庐山，走一步换一景',
          image: 'assets/chinese-libai-mask.webp',
          alt: '小学语文古诗课堂：大屏展示庐山瀑布水墨画卷，小布米戴着纸质李白冠冕与胡须面具沿课桌过道拾级而上，讲台上摆放可随堂替换的外星人面具。',
          caption: '过道第 1 排到第 6 排映射山脚至山巅，讲台备多套卡纸面具随堂秒换角色',
          bullets: [
            ['🖥️ 大屏联动', '水墨山水长卷随小布米步数逐级展开，AI 课程互动助手以少年李白口吻邀诗'],
            ['🎮 隐式遥控', '学生朗诵出下一句，老师按 ↑ 前进一格并在节点触发仰望手势'],
            ['🧒 课堂效果', '直观理解《望庐山瀑布》《爬天都峰》“移步换景”与观察视角转换']
          ]
        },
        {
          tag: '字词辨析 · 找茬剧场',
          title: '念“蹑手蹑脚”却大踏步？全班抢着纠错造景',
          image: 'assets/chinese-verb-debug.webp',
          alt: '小学语文词语辨析与看图写话课堂：学生朗读蹑手蹑脚，小布米故意大踏步走过引发全班欢笑指正；大屏随学生说出的鹅毛大雪实时生成飘雪特效。',
          caption: '故意反向走位激发纠错欲；AI 捕捉学生说出的比喻句实时在大屏生成漫天飞雪',
          bullets: [
            ['🖥️ 听词造景', '小组口头作文说出“鹅毛大雪、金黄麦浪”，大屏瞬间绽放对应动态景致'],
            ['🎮 反差演示', '学生读“小心翼翼”，老师故意连按快走制造反差，邀请内向学生当小导演重走'],
            ['🧒 课堂效果', '用身体动作锚定近义动词微差，让孩子亲眼看见“好词好句真能改变世界”']
          ]
        }
      ]
    },
    {
      id: 'math',
      badge: '主科场景 03 · 小学数学',
      title: '教室地砖变活体坐标系，用费曼讲题攻克应用题重灾区',
      summary: '利用小布米恒定步幅与精准转向，把几何旋转、相向追及与植树问题变成全班现场测量、现场 Debug 的实景实验。',
      simMode: 'math',
      simBtn: '在下方 3D 教室体验数学迷宫 ↓',
      cards: [
        {
          tag: '几何方向 · 现场 Debug',
          title: '4×4 地砖编程迷宫，说反顺逆时针当场撞桌歪头',
          image: 'assets/math-coding-maze.webp',
          alt: '小学数学图形与运动课堂：教室地面贴有彩色 4x4 坐标方格与路障锥桶，学生口述平移与顺时针旋转 90 度指令，小布米转向错误对着课桌歪头困惑，全班笑着纠错。',
          caption: '学生口头下达平移与旋转角度指令，走错即直观暴露方向误区，全班协作修正',
          bullets: [
            ['🖥️ 大屏同步', '投屏 4×4 方格地图与实时坐标点，AI 课程互动助手复述确认学生数学口令'],
            ['🎮 忠实执行', '学生说反顺/逆时针时，老师按遥控器忠实转向路障旁触发“歪头困惑”'],
            ['🧒 课堂效果', '一次欢笑纠错胜过十道枯燥填空，彻底分清平移格数与旋转方向']
          ]
        },
        {
          tag: '行程相遇 ＆ 费曼讲题',
          title: '真人数轴相向而行 ＋ 桌边求教“5 段路种 6 棵树”',
          image: 'assets/math-feynman-numberline.webp',
          alt: '小学数学行程问题与植树问题课堂：过道贴有数轴刻度，一名学生与小布米分别从两端相向行走，大屏实时绘制路程时间折线交点；小布米在害羞男孩桌旁请教两端植树问题。',
          caption: '把“速度和 × 时间”演出来；再让小布米当迷糊小学弟请内向学生讲明白“加 1”原理',
          bullets: [
            ['🖥️ 动态折线', '大屏同步绘制学生与小布米运动轨迹交点，抽象数量关系一目了然'],
            ['🎮 桌边求教', '遥控小布米停在内向学生桌边求助：“5 段路为什么不是 5 棵树呀？”'],
            ['🧒 以教促学', '学生指着练习本给机器人讲懂间隔与端点，知识留存率成倍提升']
          ]
        }
      ]
    }
  ],

  rhythm: [
    { time: '00–03 分钟 · 破冰登场', title: '戴面具抛悬念', desc: '小布米走入过道挥手求助，瞬间拉满全班专注度。' },
    { time: '12–22 分钟 · 难点演练', title: '过道沙盘 ＋ SHY 破冰', desc: '集中解决本课最难的空间概念或请内向学生当小老师。' },
    { time: '37–40 分钟 · 总结激励', title: '优胜组庆祝律动', desc: '其余 24 分钟安静驻停讲台侧方，绝不喧宾夺主抢教学进度。' }
  ],

  useCases24: [
    '01 迷糊学徒费曼讲题', '02 TPR 肢体动作锚定', '03 活体空间几何参照', '04 戴面具情境 NPC',
    '05 关节重心科学教具', '06 巡游悬念随机点名', '07 踱步视觉倒计时器', '08 课中 1 分钟唤醒操',
    '09 小组夺冠胜利舞蹈', '10 幽默歪头安静提醒', '11 外星学伴零焦虑口语', '12 害羞儿童桌边破冰',
    '13 倾听朗读点头喝彩', '14 班级情绪树洞伙伴', '15 跨组传信任务信使', '16 步长非标单位测量',
    '17 真人数轴相向追及', '18 近义动词步态找茬', '19 好词造景巡堂采风', '20 口头算法指令验证',
    '21 小组高频错因播报', '22 课堂金句复盘颁奖', '23 校园开放日迎宾导览', '24 跨学科戏剧节谢幕'
  ],

  realVideos: [
    {
      id: 'remote-walk',
      label: '小米遥控器走位',
      title: '用小米遥控器让小布米转身、迈步',
      desc: '14 秒实拍。先看电脑上的方向键控制界面，再看手按遥控器时小布米怎样转身、迈步。',
      url: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/4b2e6b5043/bumi-remote-walk.mp4',
      poster: 'assets/bumi-remote-walk.jpg'
    },
    {
      id: 'overview',
      label: '🎬 实机综合演示',
      title: '松延动力小布米（Bumi）双足真机全场景实拍',
      desc: '身高约 94cm、21+ 自由度轻量化双足人形设计，步态轻巧稳健，单人即可携行进班开展常态教学与校园展演。',
      url: 'https://image.noetixrobotics.com/pc/bumi_video_h5.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'walk',
      label: '🚶 双足稳态行走',
      title: '真机双足拟人步态行走实测',
      desc: '内置强化学习预训练行走控制策略，平地前进、后退、转向响应干脆，适配普通教室木地板与走廊地面。',
      url: 'https://image.noetixrobotics.com/pc/bumi_xingzou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'dance',
      label: '🥁 英歌舞律动',
      title: '真机非遗英歌舞与全身协调律动',
      desc: '支持高表现力全身关节律动，可用于课堂优胜组庆祝激励、课间唤醒操及校园科技艺术节重磅开场。',
      url: 'https://image.noetixrobotics.com/pc/bumi_yinggewu.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'wave',
      label: '👋 挥手问好',
      title: '真机课堂破冰挥手打招呼',
      desc: '课前 3 分钟走下讲台向同学们挥手致意，一秒拉近同龄学伴距离。',
      url: 'https://image.noetixrobotics.com/pc/bumi_huishou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'shake',
      label: '🤝 礼貌握手',
      title: '真机走到课桌旁与“小老师”握手致谢',
      desc: '当内向学生成功教会小布米一个单词或一道数学题后，伸手与学生礼貌握手，赋予满满仪式感。',
      url: 'https://image.noetixrobotics.com/pc/bumi_woshou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'highfive',
      label: '🙌 击掌激励',
      title: '真机与答题小组击掌庆祝',
      desc: '用走下讲台的真实击掌代替传统口头表扬，让全班小组讨论热情高涨。',
      url: 'https://image.noetixrobotics.com/pc/bumi_jizhang.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'standup',
      label: '⚡ 平地自主起身',
      title: '真机一键平地自主起身演示',
      desc: '全身多关节协同发力平稳站起，亦可在科学/信息课中直观展示重心与力矩平衡原理。',
      url: 'https://image.noetixrobotics.com/pc/bumi_zhanqilai.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    }
  ],

  hardwareCards: [
    {
      image: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp',
      title: '松延动力小布米 Bumi 双足人形真机',
      caption: '高性价比双足人形具身机器人（非轮式玩具），兼顾日常进班教学、公开课示范与省市级科创赛事展演。'
    },
    {
      image: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/teacher-voice-pen.webp',
      title: '教室 AI 语音遥控器 ＋ 大屏 AI 课程互动助手',
      caption: '方向键点动控制走位、按住语音键直接对话发指令，无缝联动教室智慧大屏与固定视觉定位。'
    },
    {
      image: 'assets/bumi-stand.webp',
      title: '22 骨骼同构数字孪生机身',
      caption: '物理真机与浏览器 3D 虚拟世界采用 1:1 同名关节与运动模型，实现“机房人人仿真、课堂真机验证”。'
    }
  ],

  simVideos: [
    {
      badge: 'Paracraft 3D 数字孪生视频 01',
      title: '小布米虚拟仿真：双足行走控制与 7 槽自由配色',
      desc: '无需昂贵显卡工作站，学校普通电脑机房浏览器直开：全班 50 名学生每人操控一台虚拟小布米实验步速、转向与部位涂装，彻底解决“1 台真机全班排长队”痛点。',
      url: 'https://cdn.keepwork.com/official/docs/2026/paracraft-microduck/paracraft-microduck-assets/bumi-walk.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-sim.webp'
    },
    {
      badge: 'Paracraft 3D 数字孪生视频 02',
      title: '小布米虚拟仿真：30Hz 真人动捕动作回放与状态切换',
      desc: '内置舞蹈、跳跃、倒地起身等真人重定向运动学轨迹，支持 0.5×–2× 快慢放对照观察，带学生像真正的研究者一样分辨“AI 平衡模型行走”与“动作数据回放”。',
      url: 'https://cdn.keepwork.com/official/docs/2026/paracraft-microduck/paracraft-microduck-assets/bumi-motion-replay.mp4',
      poster: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/e5770abee64a32/assets/bumi-course/lesson-14/human-bumi-retarget.webp'
    }
  ],

  aiCurricula: [
    {
      id: 'bumi-lessons',
      kicker: '体系化标准课包 A · 8 单元 / 16 课时',
      title: '《小布米 Bumi 具身智能通识课》',
      grade: '适用学段：小学五至六年级为基线，分层覆盖 K12 人工智能通识课',
      cover: 'https://cdn.keepwork.com/keepwork/cdn/official-courses/bumi-lessons-cover.webp',
      desc: '紧扣教育部中小学人工智能通识教育指南，不讲空洞概念：带学生在 3D 仿真世界里亲手观察关节结构、对比人为判断与强化学习行走模型、做控制变量公平实验，最后举办班级具身智能体验展。',
      units: [
        'U1 身体与虚拟世界（01–02课）',
        'U2 指令与人的判断（03–04课）',
        'U3 已有模型与行走（05–06课）',
        'U4 姿态与快慢放数据（07–08课）',
        'U5 行走仿真 vs 动作回放（09–10课）',
        'U6 像研究者一样验证（11–12课）',
        'U7 从人的真实需要出发（13–14课）',
        'U8 可信演示与体验展（15–16课）'
      ],
      localUrl: '../BumiLessons/index.html',
      cdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/index.html',
      primaryLabel: '查看 16 课教师投屏课件 →',
      subLocalUrl: '../BumiLessons-H5/teacher.html',
      subCdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons-h5/teacher.html',
      subLabel: '查看配套教案与学生学习单'
    },
    {
      id: 'bumi-code-lessons',
      kicker: '体系化标准课包 B · 12 节实操编程课（每课 40 分钟）',
      title: '《和小布米一起学 NPL 代码编程》',
      grade: '适用学段：小学高段至初中信息科技课 / 机器人编程社团课',
      cover: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/preview.webp',
      desc: '采用国际主流 PRIMM（预测—运行—探究—修改—创作）教学法，在浏览器内边读代码边驱动 3D 小布米完成定步巡航、转向走方阵、条件判断、个性化换装与结课舞蹈编排。',
      units: [
        '01–03课 顺序执行、步长测量与精准停靠',
        '04–06课 左右转向角度与循环走出正多边形',
        '07–09课 变量计数、距离条件判断与安全边界',
        '10–12课 7 槽部位配色编程、动作回放编排与路演'
      ],
      localUrl: '../BumiLessons-H5-Codes/classroom.html',
      cdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons-h5-codes/classroom.html',
      primaryLabel: '打开 12 课互动编程课堂 →',
      subLocalUrl: '../BumiLessons-H5-Codes/index.html?v=f558898c19b6',
      subCdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons-h5-codes/index.html?v=f558898c19b6',
      subLabel: '查看 12 课教案与可打印学生卡'
    }
  ],

  curriculumGallery: [
    {
      image: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/e5770abee64a32/assets/bumi-course/lesson-01/body-labeled.webp',
      title: '通识课图解示例：认识双足机器人身体结构与关节分工',
      caption: '第 01 课配图：把躯干、髋膝踝自由度与人类身体直观对照'
    },
    {
      image: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/e5770abee64a32/assets/bumi-course/lesson-05/control-loop.webp',
      title: '通识课图解示例：一句前进指令背后的闭环控制模型',
      caption: '第 05 课配图：理解二十多个关节如何实时协调保持动态平衡'
    },
    {
      image: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/e5770abee64a32/assets/bumi-course/lesson-14/human-bumi-retarget.webp',
      title: '通识课图解示例：真人动作捕捉怎样重定向到小布米身上',
      caption: '第 14 课配图：溯源动作数据链路，培养严谨的科学证据意识'
    }
  ],

  deliveryPillars: [
    {
      step: '硬件标配 · 有排面更实用',
      title: '小布米双足人形真机 ＋ 教室语音遥控套件',
      desc: '一校配置 1–2 台小布米即可支撑全校公开课巡班、日常主科轮流借用与校园开放日展演；每间常态教室仅需一只小米蓝牙语音遥控器即可联动。'
    },
    {
      step: '软件云台 · 免机房重改造',
      title: 'KeepWork「AI 课程互动助手」＋ 3D 孪生世界',
      desc: '云端即开即用，无需采购昂贵本地服务器机柜；主科老师用现有 PPT 即可指挥 AI 助教，信息课机房普通浏览器直接运行 3D 虚拟小布米。'
    },
    {
      step: '课程全包 · 开箱即排课',
      title: '语数外主科互动模板 ＋ 16 节通识 ＋ 12 节编程',
      desc: '从主科“费曼学伴 + SHY 害羞学生破冰”示范课件，到 28 节配齐教师大屏与学生学习单的具身智能/NPL 编程课，一次性解决“买回机器人不会开课”难题。'
    }
  ]
};
