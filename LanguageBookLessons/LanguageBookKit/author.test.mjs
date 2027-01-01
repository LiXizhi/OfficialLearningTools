import test from 'node:test';
import assert from 'node:assert/strict';
import { alignTranscript, inspect, compile, studentEdition } from './author.js';
test('alignment only accepts existing line indices and preserves unassigned turns', async () => {
  const src = ['a', 'b'];
  assert.deepEqual(await alignTranscript(src, 'First\nOther\nLast', async () => ({ page: [1, 0, 2] })), {
    aligned: ['First', 'Last'],
    unused: ['Other'],
  });
  for (const page of [
    [1, 1],
    [0, 3, 1],
  ])
    await assert.rejects(alignTranscript(src, 'First\nOther\nLast', async () => ({ page })));
});
const source = 'At the airport.\nI carry a bag.';
const plan = {
  title: ['Airport', '机场'],
  quote: ['At the airport.', '在机场。'],
  mode: 'read',
  guide: '跟读',
  open: ['Where?', '哪里？'],
  scene: '机场航站楼',
  role: '老师',
  note: '补充',
  items: [
    ['行李箱三件套', 'Bag', '包', 'I carry a bag.', '我带着包。'],
    ['转盘电话', 'Telephone', '电话', 'At the airport.', '在机场。'],
  ],
  hints: [
    ['At …', '在……'],
    ['I …', '我……'],
  ],
  coach: ['注意停顿', 'Pause briefly.'],
  close: ['Thanks.', '谢谢。'],
};
test('read and quiz pages use the right number of objectives and have no teacher-only fields', () => {
  const quiz = {
    ...plan,
    mode: 'quiz',
    quiz: [['I carry a （　）.', '我带着包。', 'bag', 'car', 0, '包是 bag']],
  };
  const b = {
    id: 'demo',
    title: 'A',
    lang: 'en-US',
    pages: [
      { plan, source, script: 'sensitive' },
      { plan: quiz, source, review: 'sensitive' },
    ],
  };
  assert.deepEqual(
    compile(b).pages.map((p) => p.goals.length),
    [2, 1],
  );
  assert.ok(!JSON.stringify(studentEdition(b)).includes('sensitive'));
  for (const row of [
    { ...plan, close: ['Another?', '再来吗？'] },
    { ...plan, quote: ['wrong', '不对'] },
    { ...quiz, quiz: [] },
  ])
    assert.ok(inspect(row, source).length);
});
test('unknown props resolve locally, fake translations are rejected, a why question retains its goal', async () => {
  const { fitModels, shortAnswerOnly } = await import('./author.js');
  const p = structuredClone(plan);
  p.items[0][0] = '物件';
  p.items[0][1] = 'home';
  fitModels(p);
  assert.equal(p.items[0][0], '布艺沙发');
  assert.deepEqual(inspect(p, source), []);
  p.close[1] = '中文';
  assert.ok(inspect(p, source).length);
  assert.equal(shortAnswerOnly({ source: 'Where do you work?', script: 'Short answer is fine.' }), true);
  assert.equal(shortAnswerOnly({ source: 'Where? Why?', script: 'Short answer is fine.' }), false);
});
test('student strategies are typed and optional, with no transcript passthrough',()=>{
  const strategy={kind:'read',share:0,thread:'跟读示范'};
  const b={id:'strategy',lang:'en-US',title:'Lesson',pages:[{source,plan:{...plan,strategy}}]};
  assert.deepEqual(compile(studentEdition(b)).pages[0].strategy,strategy);
  for (const extra of [{share:60},{kind:'free'},{script:'private'}]) {
    assert.ok(inspect({...plan,strategy:{...strategy,...extra}},source).length);
  }
});
test('drills use printed groups, listening follows the completed prompt', () => {
  const drill = [['airport, bag', '机场、包'], ['I carry a bag.', '我带着包。']];
  const read = { ...plan, drill };
  assert.deepEqual(inspect(read, source), []);
  assert.ok(inspect({ ...read, drill: [...drill, ['plane, bag', '飞机、包']] }, source).length);
  const quiz = {
    ...plan,
    mode: 'quiz',
    quiz: [['I carry a （　）.', '我带着包。', 'bag', 'car', 0, '包是 bag']],
    listening: ['I carry a bag.'],
  };
  assert.deepEqual(inspect(quiz, source), []);
  assert.ok(inspect({ ...quiz, listening: ['I carry a car.'] }, source).length);
});
