import test from 'node:test';
import assert from 'node:assert/strict';
import { english } from './course.js';
import { japanese } from './japanese.js';
import { targets, credit, reconcile } from './dialogue.js';
const blank = () => ({ done: [], history: [] });
test('photo meaning persists across a reload, ask only for memory, discard a repeated question at closure', () => {
  const p = japanese.pages[3],
    s = blank();
  credit(p, s, ['meaning']);
  assert.deepEqual(s.done, []);
  const restored = JSON.parse(JSON.stringify(s));
  assert.deepEqual(
    targets(p, restored).goals.map((g) => g.id),
    ['memory'],
  );
  const r = { next: 'meaning', reply: 'あなたにとって、どんな一枚ですか。', zh: '有什么意义？' };
  reconcile(p, restored, r, true);
  assert.match(r.reply, /思い出/);
  credit(p, restored, ['memory']);
  assert.deepEqual(restored.done, ['n2-4-0']);
  const extra = {
    advance: true,
    reply: '京都での思い出ですね。どんな写真ですか。',
    zh: '是京都的回忆呢。是什么照片？',
  };
  reconcile(p, restored, extra, true);
  assert.equal(extra.reply, '京都での思い出ですね。');
  assert.equal(extra.zh, '是京都的回忆呢。');
});
test('one reason also describes a use, in one or several turns', () => {
  const p = english.pages[3];
  for (const turns of [
    [['facility', 'why', 'use']],
    [['facility'], ['why', 'use']],
    [['why', 'use'], ['facility']],
  ]) {
    const s = blank();
    for (const met of turns) credit(p, s, met);
    credit(p, s, ['use', 'unknown']);
    assert.deepEqual(s.done.sort(), ['priority', 'use']);
    const r = { reply: 'Why do you like the meeting room?', zh: '为什么喜欢会议室？', advance: true };
    reconcile(p, s, r, false);
    assert.equal(r.reply, p.closing.en);
  }
});
test('a claimed closing cannot skip an actual role-play exchange', () => {
  const p = english.pages[5],
    s = blank();
  credit(p, s, ['opinion', 'respond']);
  assert.deepEqual(s.done, ['opinion']);
  const r = { advance: true, reply: 'Goodbye.', zh: '再见。' };
  reconcile(p, s, r, false);
  assert.match(r.reply, /\?$/);
  credit(p, s, ['respond']);
  assert.equal(s.done.length, 2);
});
test('warmup accepts a choice, but not a negative or a bare repetition of the question', () => {
  const { accept } = japanese.pages[1].goals[0];
  assert.ok(accept.test('まず立場の表し方を練習したいです'));
  assert.ok(accept.test('判断の根拠'));
  assert.ok(!accept.test('立場を練習したくない'));
  assert.ok(!accept.test(japanese.pages[1].prompt));
});
test('a finished page cannot prematurely dismiss the class', () => {
  const p = japanese.pages[11];
  const s = blank();
  credit(p, s, [p.goals[0].id]);
  const r = {
    reply: '自然な推論ですね。今日の勉強はここまでです。',
    zh: '推断很自然。今天就到这里。',
    advance: true,
  };
  reconcile(p, s, r, true, false);
  assert.equal(r.reply, '自然な推論ですね。');
});
test('all built-in discussion goals are reachable with one or several independent pieces of evidence', () => {
  for (const b of [english, japanese])
    for (const p of b.pages.filter((p) => p.main === 'talk' && !p.quiz)) {
      const s = blank();
      for (const { id } of targets(p, s).goals) {
        credit(p, s, [id]);
        assert.ok(!targets(p, s).goals.some((g) => g.id === id));
      }
      assert.equal(s.done.length, p.goals.length, b.title + ' p' + p.no);
    }
});
test('teacher identity never becomes a learner salutation', () => {
  const p = english.pages[0],
    s = blank();
  credit(p, s, ['where']);
  const r = { reply: 'Great, Alex!', zh: '很好，亚历克斯！', advance: true };
  reconcile(p, s, r, false);
  assert.equal(r.reply, 'Great!');
  assert.equal(r.zh, '很好！');
});
test('if ASR lost the chosen option, clarify only that option', () => {
  const p = english.pages[7],
    s = blank();
  s.history.push({ answer: 'I visit the first because we need space for our team' });
  credit(p, s, ['contrast', 'first']);
  assert.deepEqual(
    targets(p, s).goals.map((g) => g.id),
    ['first'],
  );
  const r = { reply: 'You chose A!', zh: '你选了A！', next: 'reason', advance: false };
  reconcile(p, s, r, false);
  assert.match(r.reply, /office A or office B/);
  s.history.push({ answer: 'Office B.' });
  credit(p, s, ['first']);
  assert.equal(s.done.length, 2);
});
test('do not impute a reason or use from the facility name', () => {
  const p = english.pages[3],
    s = blank();
  s.history.push({ answer: 'The meeting room matters most to me.' });
  credit(p, s, ['facility', 'why', 'use']);
  assert.deepEqual(s.done, []);
  assert.deepEqual(s.evidence, ['facility']);
  const r = { reply: 'Great, let us stop here.', zh: '很好。', advance: true };
  reconcile(p, s, r, false);
  assert.equal(r.reply, 'Why does it matter to you?');
  s.history.push({ answer: 'Because we discuss our projects there.' });
  credit(p, s, ['why', 'use']);
  assert.deepEqual(s.done, ['priority', 'use']);
});
test('keep the specific acknowledgement but cut the premature English dismissal', () => {
  const p = english.pages[3],
    s = blank();
  credit(p, s, ['facility', 'why', 'use']);
  const r = {
    reply: "Discussing projects is a practical use. That covers it nicely, and you're done for today.",
    zh: '讨论项目很实用。今天就到这里。',
    advance: true,
  };
  reconcile(p, s, r, false, false);
  assert.equal(r.reply, 'Discussing projects is a practical use.');
  assert.equal(r.zh, '讨论项目很实用。');
});
test('workplace goals accept explicit purpose clauses during a side conversation', () => {
  const page = english.pages[2];
  for (const [clause, covered] of [[' so my clients could hear me clearly', true], [' so large', false]]) {
    const state = blank();
    state.history.push({ answer: 'I would add a soundproof phone booth' + clause });
    credit(page, state, ['wish']);
    assert.equal(state.done.includes('ideal'), covered);
  }
});
