// 《小布米 Bumi · 具身智能进校园产品与全科课程方案》一镜到底 H5 数据（面向校长与渠道代理商）
window.bumiShowcaseData = {
  kpis: [
    { num: '3 节示范课', label: '每节 40 分钟', desc: '从一个问题切入，查看课件和教师详案' },
    { num: '6 个场景', label: '语文、数学、英语', desc: '每科两种活动，说明教师和学生各做什么' },
    { num: '3 种视角', label: '桌面端虚拟教室', desc: '切换全景、跟拍和主视角，比较观察结果' },
    { num: '28 节专课', label: '16 节通识 ＋ 12 节编程', desc: '从观察机器人关节到编写迎宾程序' }
  ],

  classroomWorld: {
    url: 'https://webparacraft.keepwork.com/?pid=5380789',
    clips: [
      { id: 'joystick', title: '摇杆走格子', seconds: 12,
        question: '要在第几格转弯？',
        task: '从 AI 讲堂进入左侧实验室，选「摇杆」。小布米从橙色格出发，先向右走，再转向。暂停画面，请同桌画出它走过的路线。' },
      { id: 'policy', title: '实时推理', seconds: 11,
        question: '转弯时，两个速度怎样变化？',
        task: '在同一块方格地面上选「推理」。观察右上角的目标序号、行走速度和转向速度，对比直行与转弯时的读数。' },
      { id: 'npl', title: 'NPL 虚拟编程', seconds: 9,
        question: '删掉等待指令，哪一步会提前？',
        task: '在「NPL 编程」中先选「虚拟仿真」。读一遍前进、等待、左转和站立的示例，再点「运行」。观察小布米的动作和右下角的输出。' },
      { id: 'assembly', title: '配色与组装', seconds: 19,
        question: '哪一条手臂是蓝色的？',
        task: '到右侧家庭客厅，先为左右臂分别选色，再点「组装」。拖动进度条，看看七组部件怎样拼合。面对小布米时，试着用它自己的左右来回答。' }
    ]
  },

  examples: [
    { id: 'chinese', subject: '语文', title: '太阳', pages: 13, page: 7, seconds: 9,
      question: '“130 万倍”比的是什么？',
      task: '小布米把展签写成了“直径”。请学生在原句中点出错词，改成“体积”，再解释为什么要保留“大约”。' },
    { id: 'math', subject: '数学', title: '观察简单组合体', pages: 12, page: 9, seconds: 10,
      question: '从哪一面能看出区别？',
      task: '两组积木从正面看轮廓相同。让学生先选一个观察方向，再同时旋转两个模型，指出高的一列在哪边。' },
    { id: 'english', subject: '英语', title: 'My feelings', pages: 13, page: 10, seconds: 14,
      question: '两个人都在发愁，都要借笔吗？',
      task: '先问 “What’s the matter?” 再翻卡。一位同学的绿笔干了，另一位和搭档意见不同。请学生分别给出建议。' }
  ],

  coreSubjects: [
    {
      id: 'english',
      badge: '主科场景 01 · 小学英语',
      title: '英语 · 给新同学指路，教他认文具',
      summary: '在课桌上摆好地标卡。学生发出英文指令，教师控制小布米走位，同伴判断路线是否正确。',
      simMode: 'english',
      simBtn: '在下方 3D 教室体验英语课装扮 ↓',
      cards: [
        {
          tag: '英语指路',
          title: '从公园到图书馆，在哪儿转弯？',
          image: 'assets/english-town-navigation.webp',
          alt: '课堂场景示意图 · 英语指路',
          caption: '把图书馆、公园、医院和邮局四张桌牌摆在不同位置。',
          bullets: [
            ['教师准备', '在屏幕上标出起点和终点，暂时遮住路线。'],
            ['课堂互动', '一名学生说 “Go straight. Turn right at the park.”，老师按指令走位。'],
            ['课后追问', '请同桌指出转弯处，再试着说出返程路线。']
          ]
        },
        {
          tag: '同伴对话',
          title: '给“外星交换生”介绍一件文具',
          image: 'assets/english-shy-alien.webp',
          alt: '课堂场景示意图 · 同伴对话',
          caption: '学生先举起实物，再选择和同桌一起说或自己说。',
          bullets: [
            ['教师准备', '教师给小布米戴上纸质触角，扮演第一次见到文具的新同学。'],
            ['课堂互动', '小布米问 “What’s this?”，学生可以先指卡，再说 “This is my pencil.”'],
            ['课后追问', '把铅笔换成橡皮，请同伴接着问。']
          ]
        }
      ]
    },
    {
      id: 'chinese',
      badge: '主科场景 02 · 小学语文',
      title: '语文 · 换一个观察点，换一个动词',
      summary: '把几排课桌设为不同的观察点，请学生读出对应的句子，再用动作解释词义。',
      simMode: 'chinese',
      simBtn: '在下方 3D 教室切换李白面具 ↓',
      cards: [
        {
          tag: '古诗与游记',
          title: '站在山脚和山顶，看到的有什么不同？',
          image: 'assets/chinese-libai-mask.webp',
          alt: '课堂场景示意图 · 古诗与游记',
          caption: '分组选择观察点，给同一幅山水图配上两段解说。',
          bullets: [
            ['教师准备', '用纸质头饰扮演诗人，教师依次展示远景和近景。'],
            ['课堂互动', '每换一个位置，请学生读一句诗或描写一处景物。'],
            ['课后追问', '找出句中提示观察位置的词，解释为什么选它。']
          ]
        },
        {
          tag: '动词辨析',
          title: '读到“蹑手蹑脚”，该怎么走？',
          image: 'assets/chinese-verb-debug.webp',
          alt: '课堂场景示意图 · 动词辨析',
          caption: '同一句话试演两次，比较动作和词义。',
          bullets: [
            ['教师准备', '大屏显示两个词组，先不解释差别。'],
            ['课堂互动', '教师演示大步走，请学生判断与哪一个词组更相符。'],
            ['课后追问', '请学生当导演，说明步子大小、速度和声音怎样变。']
          ]
        }
      ]
    },
    {
      id: 'math',
      badge: '主科场景 03 · 小学数学',
      title: '数学 · 在方格和数轴上验证猜想',
      summary: '先用纸面方格确定路线，再在空地上标记起点和终点。实测每次移动的距离，比较预测和结果。',
      simMode: 'math',
      simBtn: '在下方 3D 教室体验数学迷宫 ↓',
      cards: [
        {
          tag: '方向与旋转',
          title: '在 4 × 4 方格里，哪一步转错了？',
          image: 'assets/math-coding-maze.webp',
          alt: '课堂场景示意图 · 方向与旋转',
          caption: '在纸面或仿真中检查方向，先停在障碍标记前。',
          bullets: [
            ['教师准备', '用箭头标出小布米的朝向，让学生口述转向和格数。'],
            ['课堂互动', '同伴按口令移动棋子。遇到分歧，回到上一个格子重新演示。'],
            ['课后追问', '说出转弯前后的朝向，区分转向和向旁边移动。']
          ]
        },
        {
          tag: '间隔与端点',
          title: '五段路，两端都种树，需要几棵？',
          image: 'assets/math-feynman-numberline.webp',
          alt: '课堂场景示意图 · 间隔与端点',
          caption: '在数轴上数间隔，再数端点。',
          bullets: [
            ['教师准备', '用胶带标出五段等长的路，先标好起点。'],
            ['课堂互动', '小布米问“走了五段，为什么有六个点？”请学生逐段贴上树卡。'],
            ['课后追问', '去掉起点的一棵树，解释间隔数和树的数量各有什么变化。']
          ]
        }
      ]
    }
  ],

  rhythm: [
    { time: '00–03 分钟', title: '提出问题', desc: '小布米展示一张待修改的展签，学生先独立判断。' },
    { time: '12–22 分钟', title: '查找证据', desc: '学生读课文、圈出比较对象，在屏幕上改稿并说明理由。' },
    { time: '37–40 分钟', title: '换个例子', desc: '学生用一个数字和熟悉的参照物介绍小布米，互相检查表达是否准确。' }
  ],

  useCases24: [
    '01 迷糊学徒费曼讲题', '02 TPR 肢体动作锚定', '03 活体空间几何参照', '04 戴面具情境 NPC',
    '05 关节重心科学教具', '06 巡游悬念随机点名', '07 踱步视觉倒计时器', '08 课中 1 分钟唤醒操',
    '09 小组夺冠胜利舞蹈', '10 幽默歪头安静提醒', '11 外星学伴口语练习', '12 同伴结对问答',
    '13 倾听朗读点头喝彩', '14 班级情绪树洞伙伴', '15 跨组传信任务信使', '16 步长非标单位测量',
    '17 真人数轴相向追及', '18 近义动词步态找茬', '19 好词造景巡堂采风', '20 口头算法指令验证',
    '21 小组高频错因播报', '22 课堂金句复盘颁奖', '23 校园开放日迎宾导览', '24 跨学科戏剧节谢幕'
  ],

  sandbox: {
    id: 'sandbox', title: '换个视角看小黄鸭',
    desc: '跟着小布米向前走，切到主视角看前方。再从全景把小黄鸭拖到右边，沿原方向走一次。',
    poster: 'assets/classroom-sandbox.jpg', url: 'assets/classroom-sandbox.mp4'
  },

  classroomVideos: [
    {
      id: 'sun-lesson-highlight', label: '课堂实拍 · 20 秒',
      title: '《太阳》里的错词',
      desc: '老师指出“体积”和“直径”混淆了，听 AI 助教怎样接话改稿。',
      url: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/highlights-20261209/sun-lesson.mp4?v=short-highlights',
      poster: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/highlights-20261209/sun-lesson.jpg?v=short-highlights'
    },
    {
      id: 'classroom-demo-highlight', label: '现场演示 · 12 秒',
      title: '从虚拟教室进入课件',
      desc: '看现场的真机和大屏上的课桌布局，再从示范课列表选中《太阳》。',
      url: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/highlights-20261209/classroom-demo.mp4?v=short-highlights',
      poster: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/highlights-20261209/classroom-demo.jpg?v=short-highlights'
    },
    {
      id: 'remote-walk', label: '真机实拍 · 14 秒',
      title: '按下方向键，小布米怎样走？',
      desc: '观察遥控器按键与转身、迈步的对应关系。片中为早期界面，当前按键说明见下方。',
      url: 'https://cdn.keepwork.com/keepwork/cdn/bumi-classroom-lessons/assets/4b2e6b5043/bumi-remote-walk.mp4',
      poster: 'assets/bumi-remote-walk.jpg'
    }
  ],

  actionVideos: [
    {
      id: 'overview',
      title: '小布米真机动作集锦', desc: '先看整体外形，再观察行走和手臂动作。',
      url: 'https://image.noetixrobotics.com/pc/bumi_video_h5.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'walk',
      title: '双足行走', desc: '观察左右脚交替落地时，身体重心怎样变化。',
      url: 'https://image.noetixrobotics.com/pc/bumi_xingzou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'dance',
      title: '英歌舞动作', desc: '留意手臂和步伐怎样配合。',
      url: 'https://image.noetixrobotics.com/pc/bumi_yinggewu.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'wave',
      title: '挥手', desc: '观察肩关节和肘关节分别怎样运动。',
      url: 'https://image.noetixrobotics.com/pc/bumi_huishou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'shake',
      title: '握手', desc: '观察手臂从抬起到收回的动作顺序。',
      url: 'https://image.noetixrobotics.com/pc/bumi_woshou.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'highfive',
      title: '击掌', desc: '比较击掌和挥手的手臂轨迹。',
      url: 'https://image.noetixrobotics.com/pc/bumi_jizhang.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    },
    {
      id: 'standup',
      title: '从地面起身', desc: '观察起身时哪些部位先接触地面。',
      url: 'https://image.noetixrobotics.com/pc/bumi_zhanqilai.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-real.webp'
    }
  ],

  simVideos: [
    {
      id: 'walk-sim', title: '行走控制与机身配色',
      desc: '在帕拉卡世界里改变行走速度和方向，再给小布米的不同部件配色。',
      url: 'https://cdn.keepwork.com/official/docs/2026/paracraft-microduck/paracraft-microduck-assets/bumi-walk.mp4',
      poster: 'https://cdn.keepwork.com/official/docs/2026/xile-financing-bp-v2/xile-financing-bp-v2-assets/bumi-sim.webp'
    },
    {
      id: 'motion-sim', title: '动作回放与慢放观察',
      desc: '放慢已有的动作数据，观察抬脚、落地和重心变化。回放画面不能用来判断实时平衡能力。',
      url: 'https://cdn.keepwork.com/official/docs/2026/paracraft-microduck/paracraft-microduck-assets/bumi-motion-replay.mp4',
      poster: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/e5770abee64a32/assets/bumi-course/lesson-14/human-bumi-retarget.webp'
    }
  ],

  aiCurricula: [
    {
      id: 'bumi-lessons',
      kicker: '课程 A · 8 单元 / 16 课时',
      title: '《和小布米一起理解具身智能》',
      grade: '适用学段：小学五至六年级为基线，分层覆盖 K12 人工智能通识课',
      cover: 'https://cdn.keepwork.com/keepwork/cdn/official-courses/bumi-lessons-cover.webp',
      desc: '学生在 3D 仿真世界里亲手观察关节结构、对比人为判断与强化学习行走模型、做控制变量公平实验，最后举办班级具身智能体验展。',
      units: [
        'U1 身体与虚拟世界（01–02课）',
        'U2 指令与人的判断（03–04课）',
        'U3 已有模型与行走（05–06课）',
        'U4 动作数据（07–08课）',
        'U5 执行方式与状态（09–10课）',
        'U6 像研究者一样验证（11–12课）',
        'U7 从人的需要出发（13–14课）',
        'U8 作品与分享（15–16课）'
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
      kicker: '课程 B · 12 节实操编程课（每课 40 分钟）',
      title: '《和小布米一起学 NPL 代码编程》',
      grade: '适用学段：小学高段至初中信息科技课 / 机器人编程社团课',
      cover: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons/preview.webp',
      desc: '读一段示例代码，预测小布米的动作，运行后只改一个条件，再记录结果。教师卡和学生卡可按课打印。',
      units: [
        '01–03 课 顺序、转向与循环',
        '04–06 课 速度变量、状态判断与路线设计',
        '07–09 课 部件配色、回放控制与迎宾脚本',
        '10–12 课 列表巡逻、舞台编排与速度比较'
      ],
      localUrl: '../BumiLessons-H5-Codes/classroom.html',
      cdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons-h5-codes/classroom.html',
      primaryLabel: '打开 12 课互动编程课堂 →',
      subLocalUrl: '../BumiLessons-H5-Codes/index.html',
      subCdnUrl: 'https://cdn.keepwork.com/keepwork/cdn/bumi-lessons-h5-codes/index.html',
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
    { step: '01 · 浏览器试课', title: '先选一节课',
      desc: '用电脑和大屏打开示范课。教师可以代读小布米的台词，让学生先作答。网页排练无需连接机器人。' },
    { step: '02 · 桌面端备课', title: '用自己的 PPT 或 WPS',
      desc: '在 AIChat 教师工作台选择「用 PPT / WPS 上课」，按提示授权查看当前页。只展示课堂需要的窗口。' },
    { step: '03 · 真机进班', title: '先在空地排练',
      desc: '使用有效的 Keepwork SVIP 账号，在桌面端通过蓝牙或 Wi-Fi 连接小布米。小米 RC003 单独与电脑配对，也可用控制面板操作。' }
  ]
};
