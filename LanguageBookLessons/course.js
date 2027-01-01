import { japanese } from './japanese.js';
import { opening, secondHalf } from './chapters.js';
// Book schema v1. Coordinates are in paper units. Goals and objects have independent IDs.
const item = (id, label, zh, line, x, y, size = 1) => ({ id, label, zh, line, x, y, size });
const goal = (id, label, rubric) => ({ id, label, rubric });
export const english = {
  version: 1,
  id: 'be-l8-workplace',
  title: 'Describing Your Place of Work',
  pages: [
    ...opening,
    {
      no: 4,
      closing: {
        en: 'Now let’s meet two colleagues in their new office.',
        zh: '接下来我们去新办公室见两位同事。',
      },
      // LifeStory model, x, z, width, height, depth, yaw, optional interaction ID.
      stage: [
        ['玻璃写字楼', -2.25, -3.18, 2.6, 3.65, 1.95, 0.08],
        ['现代研发楼', 2.15, -3.1, 2.95, 3.35, 1.84, -0.07],
        ['咖啡吧台', -5.58, -2.55, 3.98, 2.8, 2.16, 0.1, 'coffee'],
        ['自助餐保温台', 5.45, -2.5, 3.95, 2.65, 2.15, -0.1, 'food'],
        ['会议室', -4.5, -0.03, 4.3, 1.86, 1.96, 0.08, 'meeting'],
        ['矮背转角沙发', 4.6, -0.04, 4.25, 1.95, 1.98, -0.12, 'lounge'],
        ['哺乳室', -4.64, 2.57, 3.55, 1.85, 1.75, 0.1, 'nursery'],
        ['乒乓球台', 4.62, 2.47, 3.72, 1.94, 1.8, -0.08, 'game'],
        ['园区花箱', -1.7, 1.17, 1.45, 1, 0.85, 0.2],
        ['园区花箱', 1.7, 1.17, 1.45, 1, 0.85, -0.2],
        ['Alex', 0, 2.15, 0, 3.65, 0, 0, 'teacher'],
      ],
      intro: {
        target: 'coffee',
        example: 'Hi, I’m Alex. Look at the coffee area. I like it because I can chat with my colleagues.',
      },
      guide: '先点一处你最重视的设施，听听它的英文。',
      frameList: [
        'To me, the most important facilities are …, because …',
        'It is important to have …',
        'It is really helpful for …',
      ],
      // Only the lunch conversation revisits the facility goals.
      transferFrom: [6],
      ranking: 3,
      frame: 'To me, the most important facilities are …, because …',
      title: 'Office facilities',
      zh: '探索办公设施',
      length: 880,
      question:
        'What kind of facilities in a company are most important to you? Why do you think so? What are their functions?',
      prompt: 'What kind of facilities in a company are most important to you?',
      person: 'Alex',
      position: [500, 396],
      main: 'talk',
      objects: [
        item('coffee', 'Coffee area', '咖啡区', 'We can chat over coffee here.', 215, 172),
        item('game', 'Game area', '游戏区', 'The game area helps us relax.', 785, 172),
        item('food', 'Staff cafeteria', '员工食堂', 'We have lunch in the staff cafeteria.', 215, 454),
        item(
          'nursery',
          'Lactation room',
          '哺乳室',
          'A lactation room gives nursing mothers privacy.',
          785,
          454,
        ),
        item('meeting', 'Meeting room', '会议室', 'We use the meeting room to discuss projects.', 215, 736),
        item('lounge', 'Lounge', '休息室', 'We can take a break in the lounge.', 785, 736),
      ],
      lines: [
        'To me, the most important facility is the coffee area.',
        'It is really helpful for informal meetings.',
      ],
      goals: [
        goal(
          'priority',
          '说出最重视的设施及理由',
          'Names a preferred facility AND explains why, possibly across two turns.',
        ),
        goal('use', '描述一种设施的用途', 'Describes what people do there, including within a reason.'),
      ],
      role: 'You are Alex. Ask only for a missing facility, reason or use. A preference by itself gives ONLY facility. Never infer activity from a room name. If the learner later explains why with an actual activity, count both why and use. Acknowledge the learner’s specific answer. If stuck, scaffold with a stem from the slide. Do not invent corrections or reword valid English. When the goals are met, acknowledge one actual detail and close.',
      follow: [
        'What do you use it for?',
        'Why is that important to you?',
        'Which other facility would you like to have?',
      ],
    },
    {
      no: 5,
      coaching: {
        linking: {
          line: '把 moved into 连起来读。前一个词结尾的 d，接上下一个词开头的元音。',
          sample: 'moved into a new office',
        },
        grouping: {
          line: '把 for the same company 当作一个意群来读，中间不用停顿。',
          sample: 'work for the same company',
        },
        stress: { line: '要强调搬家的时间，可以重读 week。', sample: 'this week' },
        meaning: {
          line: '这里的 just 表示刚刚，this week 告诉我们搬家的时间。',
          sample: 'They just moved into a new office this week',
        },
      },
      stage: [
        ['曲面办公楼', -4.8, -2.56, 5.1, 4.1, 3, 0.13, 'desk'],
        ['现代研发楼', 4.75, -2.48, 5.3, 4.2, 2.93, -0.13, 'boxes'],
        ['办公前台', -4.75, 0.92, 4.85, 2.72, 2.5, 0.15, 'desk'],
        ['新家纸箱摞', 4.84, 1.22, 3.12, 2.48, 2.5, -0.21, 'boxes'],
        ['园区花箱', -6.8, 2.2, 1.48, 1.4, 0.9, 0.08],
        ['园区花箱', 6.75, 2.05, 1.45, 1.1, 0.95, -0.1],
        ['Mark', -1.33, 1.13, 0, 3.87, 0, 0.52],
        ['Jenna', 1.33, 1.08, 0, 3.68, 0, -0.49, 'teacher'],
      ],
      guide: '先听两位同事搬家的故事。跟老师逐句读，再说说他们是什么关系。',
      opener: 'Hi Mark! Do you remember when we moved into this office?',
      title: 'A new office',
      zh: '搬进新办公室',
      length: 550,
      question: 'Jenna and Mark work for the same company. They just moved into a new office this week.',
      prompt: 'Meet Jenna and Mark. Listen and repeat the two sentences.',
      person: 'Jenna',
      position: [503, 378],
      main: 'read',
      objects: [
        item('desk', 'New office', '新工位', 'Jenna and Mark work for the same company.', 220, 286, 1.14),
        item(
          'boxes',
          'Moving day',
          '搬迁日',
          'They just moved into a new office this week.',
          780,
          286,
          1.14,
        ),
      ],
      lines: ['Jenna and Mark work for the same company.', 'They just moved into a new office this week.'],
      goals: [
        goal('line1', '跟读两人的关系', 'Repeat sentence 1'),
        goal('line2', '跟读搬迁时间', 'Repeat sentence 2'),
      ],
      role: 'You are Jenna. Talk about the move. Check who Mark is and when you moved. Give a short hint if needed.',
      follow: [
        'When did we move into this office?',
        'Do Mark and I work for the same company?',
        'What do you think of our new office?',
      ],
    },
    {
      no: 6,
      closing: {
        en: 'Thanks for the chat, Mark. See you back at the office!',
        zh: '谢谢你陪我聊天，马克。办公室见！',
      },
      stage: [
        ['咖啡馆门面', -4.48, -2.41, 6.01, 4.3, 2.85, 0.09, 'bar'],
        ['落地窗客厅', 4.44, -2.18, 6.1, 4.05, 3.06, -0.1, 'table'],
        ['意式咖啡机台', -5.03, 1.28, 3.81, 2.61, 2.51, 0.13, 'bar'],
        ['高脚圆桌椅', 4.89, 1.35, 3.6, 2.31, 2.14, -0.23, 'table'],
        ['Mark', -1.18, 1.56, 0, 4.04, 0, 0.86],
        ['Jenna', 1.18, 1.55, 0, 3.86, 0, -0.86, 'teacher'],
      ],
      guide: '午休遇到 Jenna。你扮演 Mark，先向她打招呼，再聊新办公室。',
      opener: 'It’s lunchtime. You’re Mark, and I’ll be Jenna. You start!',
      roleTip: '你是 Mark，老师扮演 Jenna',
      title: 'Lunch break',
      zh: '午休咖啡时光',
      length: 550,
      question:
        'They meet for a coffee during the lunch break. Now act the conversation to talk about their new place of work.',
      prompt: 'You’re Mark. Say hello to Jenna and tell her about the new office.',
      person: 'Jenna',
      position: [500, 384],
      main: 'talk',
      objects: [
        item('bar', 'Coffee break', '午休咖啡', 'Would you like a cup of coffee?', 217, 267, 1.16),
        item('table', 'By the window', '窗边座位', 'How do you like our new office?', 783, 267, 1.16),
      ],
      lines: [
        'Hi Jenna! How’s it going?',
        'It’s a little far from where I live. I have a long commute.',
        'I like the new coffee area. How about you?',
      ],
      cues: [
        'Mark 先开场',
        'Pretty good, thanks! What do you think of our new office?',
        'How about the facilities?',
      ],
      goals: [
        goal(
          'opinion',
          '以 Mark 的身份评价新办公室',
          'Expresses an opinion about the new office in character as Mark.',
        ),
        {
          ...goal(
            'respond',
            '回应 Jenna 的追问',
            'Responds meaningfully to a subsequent Jenna question, after expressing an opinion.',
          ),
          requires: 'opinion',
        },
      ],
      role: 'You are Jenna. It is lunchtime, not morning. Learner is Mark. Let Mark greet you first. Reply as a coworker over coffee. If he mentions a long commute ask how long unless he gave the duration. A meaningful response to one follow-up ends the exchange. Share a contrasting view about the location when asked. Acknowledge one detail and ask a natural follow-up. Do not comment on language unless a misunderstanding prevents communication.',
      follow: [
        'How do you like our new office?',
        'What do you miss about the old office?',
        'What could we improve?',
      ],
    },
    ...secondHalf,
  ],
};
const params = new URLSearchParams(globalThis.location?.search);
let custom;
const lesson = params.get('lesson');
const published = lesson === 'l1' || lesson === 'l4';
if (params.has('draft') || published) {
  try {
    const { draft } = await import('./drafts.js');
    const { compile } = await import('./author.js');
    let data;
    if (params.has('draft')) {
      data = await draft(params.get('draft'));
    } else {
      const response = await fetch(new URL('./books/' + lesson + '.json', import.meta.url));
      if (!response.ok) throw Error('课本加载失败，请刷新重试。');
      data = await response.json();
    }
    if (!data) throw Error('本机找不到这本书，请从课堂目录重新导入学生课本。');
    custom = compile(data);
  } catch (err) {
    if (globalThis.document) document.body.textContent = '无法预览 · ' + err.message;
    throw err;
  }
}
export const isJa = custom ? custom.lang === 'ja-JP' : params.get('lesson') === 'ja';
export const course = custom || (isJa ? japanese : english);
