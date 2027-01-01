// Each pair contains the English shown or spoken in class and its Chinese gloss.
const alex = ['Alex', 0, 1.8, 0, 3.9, 0, 0, 'teacher'];
const plant = (x, z) => ['园区花箱', x, z, 1.7, 1.15, 1, 0.1];
const city = (x, z) => ['玻璃写字楼', x, z, 2.75, 4.6, 3, 0.13];
const rentalFacts =
  'A is downtown and convenient but cramped. B is spacious at Tech Park with a 40-minute commute. These are supplemental practice details. Do not invent rent amounts, discounts or guarantees.';
const supplement = '情境补充 · A 在市中心，出行方便但空间小。B 在科技园，较宽敞，通勤需 40 分钟。';
function chapter(p) {
  const glossary = [
    p.question,
    p.prompt,
    ...p.lines,
    ...p.follow,
    ...p.hints,
    p.closing,
    ...p.objects.map((o) => o.slice(3)),
    ...(p.bank || []),
  ];
  return {
    ...p,
    glossary,
    main: p.main || 'talk',
    length: p.length || 550,
    person: p.person || 'Alex',
    question: p.question[0],
    prompt: p.prompt[0],
    lines: p.lines.map((x) => x[0]),
    follow: p.follow.map((x) => x[0]),
    frameList: p.hints.map((x) => x[0]),
    goals: p.goals.map(([id, label, rubric]) => ({ id, label, rubric })),
    closing: { en: p.closing[0], zh: p.closing[1] },
    objects: p.objects.map(([id, label, zh, line]) => ({ id, label, zh, line })),
  };
}
export const opening = [
  chapter({
    no: 1,
    title: 'Your workplace',
    zh: '我的工作场所',
    turns: 1,
    stage: [
      city(-5.9, -2.6),
      ['曲面办公楼', -2.9, -2.8, 3.2, 3.35, 3, 0.04],
      ['落地窗客厅', 4.3, -2.6, 5.4, 3.55, 2.9, -0.1],
      ['棕榈树', 7.1, -1.4, 1.5, 3.3, 1.4, 0],
      ['会议长桌', -4.35, 1, 5, 1.65, 2.8, 0.08, 'office'],
      ['窗边书桌', 4.5, 1.1, 4, 2.6, 2.4, -0.13, 'home'],
      plant(-7.1, 2.9),
      plant(6.6, 2.9),
      alex,
    ],
    question: ['Describing Your Place of Work', '描述你的工作场所'],
    guide: '跟 Alex 打个招呼，说说你平时在哪里工作或学习。',
    prompt: [
      'Hi, I’m Alex. Where do you usually work or study?',
      '你好，我是亚历克斯。你平时在哪里工作或学习？',
    ],
    objects: [
      ['office', 'In an office', '在办公室', 'I share an office with my team.', '我和团队共用一间办公室。'],
      ['home', 'At home', '在家', 'I work at a desk by the window.', '我在窗边的书桌前工作。'],
    ],
    lines: [
      ['Describing Your Place of Work', '描述你的工作场所'],
      ['I sometimes work from home.', '我有时在家办公。'],
    ],
    goals: [
      [
        'where',
        '说出工作或学习地点',
        'Names a work or study setting in English. A short answer is enough.',
      ],
    ],
    role: 'You are the tutor Alex. The learner is unnamed. Comment on where they work, without addressing them by name. Accept a home, office, school or mixed setting. One warm-up answer is enough.',
    follow: [['What is it like there?', '那里是什么样的？']],
    hints: [['I usually work …', '我平时在……工作。']],
    closing: ['Let’s learn how to describe that space.', '我们来学学怎样描述这个空间。'],
  }),
  chapter({
    no: 2,
    title: 'Learning objectives',
    zh: '描述和提问',
    main: 'read',
    stage: [
      ['项目白板', -4.5, -2.45, 5, 3, 1, 0.07],
      ['双屏工位', 4.6, -2.2, 4, 2.75, 2.8, -0.1],
      ['办公楼门禁', -4.7, 1.3, 3.9, 1.65, 2.3, 0.1, 'secure'],
      ['视频会议桌', 4.3, 1.35, 4.8, 2.2, 2.9, -0.08, 'equipped'],
      plant(-7, -1),
      plant(7, 0),
      alex,
    ],
    question: ['Describe your place of work.', '描述你的工作场所。'],
    guide: '先听一句描述，再学一句提问。点「查看原 PPT」可以逐词听示范。',
    prompt: [
      'Listen and repeat. First describe the location, then ask about the offices.',
      '先听再跟读。先描述地点，再询问办公室的情况。',
    ],
    objects: [
      ['secure', 'Secure', '安全的', 'The entrance is secure.', '入口很安全。'],
      ['equipped', 'Well equipped', '设备齐全的', 'The meeting room is well equipped.', '会议室设备齐全。'],
    ],
    lines: [
      ['These offices are fairly well-located.', '这些办公室的位置相当不错。'],
      ['What are your new offices like?', '你们的新办公室怎么样？'],
    ],
    bank: [
      ['badly equipped', '设备简陋的'],
      ['old fashioned', '老式的'],
      ['cramped', '拥挤的'],
      ['run down', '破旧的'],
      ['pretty', '颇为'],
      ['fairly', '相当'],
      ['quite', '很，颇为'],
      ['not exactly', '算不上'],
      ['extremely', '极其'],
      ['really', '真的，很'],
      ['well maintained', '维护良好的'],
      ['wide', '广泛的，宽的'],
      ['spacious', '宽敞的'],
      ['well equipped', '设备齐全的'],
      ['well located', '位置好的'],
      ['secure', '安全的'],
      [
        "The meeting room is not exactly spacious but there's a pretty wide range of telecom services.",
        '会议室算不上宽敞，但提供的电信服务相当丰富。',
      ],
      ['What do you think of this place?', '你觉得这个地方怎么样？'],
    ],
    goals: [
      ['describe', '跟读地点描述', 'Read the location statement.'],
      ['ask', '跟读办公室提问', 'Read the question.'],
    ],
    coaching: {
      stress: {
        line: '说 fairly well-located 时，可以突出 located 里的第二个音节。',
        sample: 'fairly well-located',
      },
      grouping: { line: '把 your new offices 作为一个意群读。', sample: 'your new offices' },
      meaning: { line: '这里的 like 用来询问特点。', sample: 'What are your new offices like?' },
    },
    role: 'Ask the learner to describe a location using fairly or quite, then invite a question.',
    follow: [['How would you ask me about my office?', '你会怎么问我的办公室是什么样的？']],
    hints: [['Our office is fairly …', '我们的办公室相当……']],
    closing: ['That’s a useful way to ask about a place.', '这是一个很实用的提问方式。'],
  }),
  chapter({
    no: 3,
    title: 'My ideal workplace',
    zh: '现实与理想',
    length: 750,
    stage: [
      ['空白隔断工位', -5.65, -2, 2.8, 2.35, 2.8, 0.08, 'cramped'],
      ['空白隔断工位', -2.85, -2, 2.8, 2.35, 2.8, 0.08],
      ['双屏工位', -4.6, 1.75, 4, 2.3, 2.6, 0.11, 'gear'],
      ['落地窗客厅', 4.4, -2.05, 5, 3, 2.65, -0.09, 'space'],
      ['窗边书桌', 4.25, 1.9, 3.95, 2.6, 2.35, -0.1, 'light'],
      plant(7, 2),
      plant(-7, -2),
      alex,
    ],
    question: [
      'What is your place of work like? Can you describe your ideal work place? Why would you want to work there?',
      '你的工作场所是什么样的？理想中的工作场所呢？为什么想在那里工作？',
    ],
    guide: '先描述自己的工位，再对照两边的场景，说说理想环境和理由。',
    prompt: ['What is your place of work like?', '你的工作场所是什么样的？'],
    objects: [
      ['cramped', 'Cramped', '拥挤', 'The desks are too close together.', '桌子挨得太近了。'],
      ['gear', 'Equipment', '设备', 'My desk has two screens.', '我的工位有两块屏幕。'],
      ['space', 'Spacious', '宽敞', 'There is plenty of space to move around.', '这里有充足的活动空间。'],
      ['light', 'Natural light', '自然光', 'I can focus better by a window.', '坐在窗边我更能集中注意力。'],
    ],
    bank: [
      ['cramped', '拥挤的'],
      ['run down', '破旧的'],
      ['old fashioned', '老式的'],
      ['badly-equipped', '设备简陋的'],
      ['secure', '安全的'],
      ['spacious', '宽敞的'],
      ['well-equipped', '设备齐全的'],
      ['well-located', '位置好的'],
      ['well-maintained', '维护良好的'],
    ],
    lines: [
      ['Our office is quite cramped.', '我们的办公室相当拥挤。'],
      ['I’d prefer a spacious office with natural light.', '我更喜欢有自然光的宽敞办公室。'],
    ],
    goals: [
      ['actual', '描述现在的工作环境', 'Gives a feature of their present work or study space.'],
      ['ideal', '描述理想环境并说明原因', 'Gives a desired feature and a reason.'],
    ],
    role: 'Ask about their real setting first, then what an ideal workplace looks like and why. Ask for one concrete detail. Accept study spaces.',
    follow: [
      ['What would your ideal workplace look like?', '理想的工作环境是什么样的？'],
      ['Why would you want to work there?', '你为什么想在那里工作？'],
    ],
    hints: [
      ['At the moment, my workspace is …', '现在我的工作环境……'],
      ['Ideally, I’d like … because …', '理想情况下，我希望……因为……'],
    ],
    closing: ['Thanks for describing both spaces.', '谢谢你对两种环境的描述。'],
  }),
];
const jessica = ['Jessica', 0, 1.7, 0, 3.8, 0, 0, 'teacher'];
const options = [
  [
    'A',
    'A · Downtown',
    'A · 市中心',
    'Office A is downtown but quite cramped.',
    'A 在市中心，但相当拥挤。',
  ],
  [
    'B',
    'B · Tech Park',
    'B · 科技园',
    'Office B is spacious, but the commute takes forty minutes.',
    'B 很宽敞，但通勤需要四十分钟。',
  ],
];
export const secondHalf = [
  chapter({
    no: 7,
    title: 'A business trip',
    zh: '出差洛杉矶',
    turns: 2,
    stage: [
      ['喷气客机', -5.15, -2.1, 6.4, 3.1, 5.05, 0.48, 'flight'],
      ['机场航站楼', 4.35, -2.6, 5.6, 3.1, 2.85, -0.06],
      ['棕榈树', 6.9, -0.6, 1.7, 3.8, 1.85, 0],
      ['行李箱三件套', -2.65, 2.4, 2.3, 2.15, 1.5, 0.1, 'trip'],
      ['网约轿车', 4.4, 1.82, 4.2, 1.76, 2.4, -0.26, 'rent'],
      ['Lee', 0, 1.5, 0, 3.7, 0, 0.15, 'teacher'],
    ],
    question: [
      'Lee is going on a 2-month business trip to Los Angeles and needs to rent an office space during his stay in L.A.',
      'Lee 要去洛杉矶出差两个月，期间需要租一间办公室。',
    ],
    prompt: [
      'Lee is flying to Los Angeles. How long will he stay, and what does he need?',
      'Lee 要飞往洛杉矶。他要待多久？需要什么？',
    ],
    guide: '看 Lee 的行程，说出差多久、需要租什么。点飞机和行李找线索。',
    objects: [
      [
        'flight',
        'Los Angeles',
        '洛杉矶',
        'Lee is flying to Los Angeles on business.',
        'Lee 要乘飞机去洛杉矶出差。',
      ],
      ['trip', 'Two months', '两个月', 'He will stay in L.A. for two months.', '他将在洛杉矶待两个月。'],
      ['rent', 'Arrival', '抵达', 'He needs to rent an office when he arrives.', '他抵达后需要租办公室。'],
    ],
    lines: [
      ['Lee is going on a two-month business trip to Los Angeles.', 'Lee 将去洛杉矶出差两个月。'],
      ['He needs to rent an office space during his stay in L.A.', '他在洛杉矶期间需要租办公室。'],
    ],
    goals: [
      ['trip', '说出差时长', 'Mentions a two-month stay.'],
      ['rental', '说出租赁需求', 'Explains that Lee needs office space to rent.'],
    ],
    role: 'You are Alex. Check the trip duration and office need from the slide. Accept first or third person.',
    follow: [
      ['What does Lee need to rent?', 'Lee 要租什么？'],
      ['How long will he need it?', '他要用多久？'],
    ],
    hints: [
      ['Lee will stay in Los Angeles for …', 'Lee 将在洛杉矶待……'],
      ['He needs to rent …', '他需要租……'],
    ],
    closing: ['Now we know what Lee needs.', '现在我们知道 Lee 的需求了。'],
  }),
  chapter({
    no: 8,
    title: 'Two locations',
    zh: '比较两处房源',
    supplement,
    person: 'Jessica',
    turns: 2,
    stage: [
      city(-4.6, -2.45),
      ['现代研发楼', 4.55, -2.5, 5.15, 3.25, 3.1, -0.06],
      ['空白隔断工位', -4.4, 1.45, 3.5, 2.3, 2.6, 0.12, 'A'],
      ['会议长桌', 4.65, 1.45, 5.45, 1.85, 2.7, -0.08, 'B'],
      ['棕榈树', 7.15, -2, 1.65, 3.6, 1.75, 0],
      plant(-7, 1.7),
      jessica,
    ],
    question: [
      'Jessica manages rental properties and has two different office rental locations available.',
      'Jessica 负责出租物业，现在有两个不同地点的办公室可租。',
    ],
    prompt: [
      'I’m Jessica. A is central but cramped. B is spacious but farther away. Which would you visit first?',
      '我是 Jessica。A 在市中心但拥挤，B 宽敞但更远。你想先看哪一处？',
    ],
    guide: '点 A、B 了解补充房源，比较空间和交通，再说先看哪处。',
    objects: options,
    lines: options.map((o) => o.slice(3)),
    goals: [
      ['contrast', '比较两处房源', 'Compares locations or space of A and B.'],
      ['visit', '选择先看的房源并解释理由', 'Picks a place to visit and gives a reason.'],
    ],
    role:
      'You are Jessica, the property manager. ' +
      rentalFacts +
      ' Answer factual questions, then ask for a contrast and preference. Do not treat clicks as preferences.',
    follow: [
      ['How does the other location compare?', '另一处相比如何？'],
      ['Which matters more, space or travel time?', '空间和通勤时间哪个更重要？'],
    ],
    hints: [
      ['A is closer, but B is …', 'A 更近，但 B 更……'],
      ['I’d visit … first because …', '我想先看……因为……'],
    ],
    closing: ['Thanks. I can show you both locations.', '谢谢，我可以带你看看这两处。'],
  }),
  chapter({
    no: 9,
    title: 'A call to Jessica',
    zh: '打电话选办公室',
    person: 'Jessica',
    supplement,
    stage: [
      city(-5.6, -2.8),
      ['现代研发楼', 5.35, -2.7, 4.55, 3.3, 2.95, -0.08],
      ['棕榈树', -3.5, -2.6, 1.55, 3.7, 1.7, 0],
      ['Lee', -1.63, 1.25, 0, 3.7, 0, 0.52],
      ['Jessica', 1.63, 1.25, 0, 3.7, 0, -0.52, 'teacher'],
      ['笔记本电脑', -5.15, 1.85, 3.35, 2.05, 2.2, 0.12, 'needs'],
      ['转盘电话', 5.15, 1.85, 2.8, 1.95, 2.2, -0.22, 'call'],
    ],
    question: [
      'Today Jessica receives a call from Lee. Now act out their conversation to find out which office is best for Lee.',
      '今天 Lee 打电话给 Jessica。请演出这段对话，找出最适合 Lee 的办公室。',
    ],
    prompt: [
      'Hello, this is Jessica speaking. How can I help you?',
      '你好，我是 Jessica。有什么可以帮你？',
    ],
    roleTip: '你是 Lee，打电话给 Jessica 租办公室。没想法时点「提示」。',
    guide: '你是 Lee。先说租期和需求，再问房源、做选择。没想法时点「提示」。',
    objects: [
      [
        'needs',
        'My needs',
        '租赁需求',
        'I need an office in L.A. for two months.',
        '我要在洛杉矶租两个月的办公室。',
      ],
      [
        'call',
        'Call Jessica',
        '电话询价',
        'Could you tell me about the two locations?',
        '能介绍一下这两处房源吗？',
      ],
    ],
    lines: [
      ['Hi Jessica, this is Lee. I’m looking for an office.', '你好 Jessica，我是 Lee。我在找办公室。'],
      ['How long is the commute to Tech Park?', '到科技园的通勤时间是多久？'],
      ['I’d prefer the downtown office because it’s closer.', '我更喜欢市中心的办公室，因为它更近。'],
    ],
    cues: ['Lee 先说明来意', 'I have two locations available.', 'Which one works better for you?'],
    goals: [
      ['brief', '以 Lee 的身份说明租期和需求', 'As Lee asks for office space for two months.'],
      ['select', '选定房源并说明取舍', 'Chooses one option with a reason after discussion.'],
    ],
    role:
      'You are Jessica answering Lee on the telephone. ' +
      rentalFacts +
      ' Ask for duration and needs, explain both choices, answer questions then let Lee choose. Keep it conversational.',
    follow: [
      [
        'A is downtown but cramped. B is spacious but forty minutes away. What matters most to you?',
        'A 在市中心但拥挤。B 宽敞但通勤四十分钟。你最在意什么？',
      ],
      ['Which office would you choose, and why?', '你会选哪处，为什么？'],
    ],
    hints: [
      ['Hi Jessica, this is Lee. I need …', '你好 Jessica，我是 Lee。我需要……'],
      ['I’d choose … because …', '我会选……因为……'],
    ],
    closing: ['Thanks for calling, Lee. I’ll note your preference.', '谢谢来电，Lee。我会记下你的偏好。'],
  }),
  chapter({
    no: 10,
    title: 'Free talk',
    zh: '我的办公故事',
    stage: [
      ['落地窗客厅', -4.35, -2.3, 5.35, 3.55, 3.1, 0.1],
      ['项目白板', 4.7, -2.45, 4.45, 3, 1.4, -0.13],
      ['台灯学习桌', -4.6, 1.7, 4.1, 2.65, 2.6, 0.12, 'focus'],
      ['布艺沙发', 4.5, 1.7, 4.5, 2, 2.55, -0.13, 'favorite'],
      ['绿植生态箱', -2.3, -1.9, 2.1, 2.1, 1.5, 0, 'improve'],
      plant(-7, 0),
      alex,
    ],
    question: [
      'How does a work space affect the employees and their ability to work?\nWhat has been your favorite work space? Least favorite work space?\nWhat have you done to improve the work spaces you’ve worked in?',
      '工作空间如何影响员工和工作能力？\n你最喜欢和最不喜欢什么样的工作空间？\n你做过什么来改善自己的工作环境？',
    ],
    guide: '从专注、喜好、改善中任选一个话题，讲一件自己的事。',
    prompt: ['What have you done to improve your workspace?', '你做过什么来改善工作环境？'],
    objects: [
      [
        'focus',
        'Focus',
        '工作效率',
        'How does your workspace affect your ability to work?',
        '工作空间如何影响你的工作效率？',
      ],
      [
        'favorite',
        'Favorites',
        '喜好',
        'What was your favorite or least favorite workspace?',
        '你最喜欢或最不喜欢的工作场所是什么样的？',
      ],
      [
        'improve',
        'Changes',
        '改善',
        'What have you done to improve your workspace?',
        '你做过什么来改善工作环境？',
      ],
    ],
    lines: [
      ['I moved my desk closer to the window.', '我把桌子移到了窗边。'],
      ['The natural light helps me concentrate.', '自然光能让我集中精力。'],
    ],
    goals: [
      [
        'personal',
        '任选一题分享经历',
        'Shares a personal workplace example for any one of the three questions.',
      ],
      ['impact', '说出原因或影响', 'Explains a reason or impact on work or wellbeing.'],
    ],
    role: 'You are Alex. Let the learner choose any one topic. Ask just one specific follow-up about the effect, then recap their example and end the lesson warmly.',
    follow: [
      ['What difference did it make to your day?', '这对你的一天有什么影响？'],
      ['Can you give me a specific example?', '可以举一个具体的例子吗？'],
    ],
    hints: [
      ['I changed … so that …', '我改变了……以便……'],
      ['It helped me …', '这帮我……'],
    ],
    closing: [
      'Thanks for sharing your story. That’s our lesson for today!',
      '谢谢你分享自己的故事。今天的课就到这里！',
    ],
  }),
];
