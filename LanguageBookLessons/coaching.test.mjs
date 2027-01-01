import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planTurn, remember, coach } from './coaching.js';
import { reconcile } from './dialogue.js';
const page = { main: 'talk', goals: [], no: 1, closing: { en: 'Thanks.', zh: '谢谢。' } };
const detail = 'My company has nap room and a big garden.';
test('personal questions stay optional and have bounded budgets', () => {
  const policy = (pref, text = detail, p = page, fast = false) =>
    planTurn(p, {}, {}, text, false, pref, fast);
  assert.deepEqual(
    [0, 20, 50, 80].map((x) => policy(x).remaining),
    [0, 0, 1, 4],
  );
  assert.ok(policy(null).remaining);
  assert.equal(policy(80, 'Yes.').remaining, 0);
  assert.equal(policy(80, detail, { ...page, cues: ['A'] }).remaining, 0);
  assert.equal(policy(80, detail, page, true).remaining, 0);
  assert.equal(policy(80, detail, { ...page, strategy: { kind: 'review' } }).remaining, 0);
  assert.equal(planTurn(page, { extras: 5 }, {}, detail, false, 80, false).remaining, 0);
  const r = { reply: 'Do you use it?', zh: '你用吗？', extend: true, advance: true };
  reconcile(page, { history: [{ question: r.reply }], done: [] }, r, false);
  assert.equal(r.extend, false);
  assert.equal(r.reply, 'Thanks.');
});
test('use only grounded learner excerpts, delay until another page closes, once', () => {
  const d = {},
    p = planTurn(page, {}, d, detail, false, 60, false);
  remember(d, 1, p, detail, { detail: 'invented', fix: ['imagined', 'a', 'b'] });
  assert.equal(d.memories, undefined);
  assert.equal(d.fixes, undefined);
  remember(d, 1, p, detail, { detail: 'big garden', fix: ['has nap room', 'has a nap room', '单数名词'] });
  const close = (no) => {
    const reply = { reply: 'Great!', zh: '不错！' };
    coach(d, { no }, {}, p, reply, true, false, false);
    return reply.reply;
  };
  assert.equal(close(1), 'Great!');
  assert.deepEqual(planTurn(page, {}, d, detail, false, 50, false).memory, [{ no: 1, detail: 'big garden' }]);
  assert.match(close(2), /has a nap room/);
  assert.equal(close(3), 'Great!');
});
test('80% can pause before the next goal twice without completing it', () => {
  const p = { ...page, goals: [{ id: 'a' }, { id: 'b', parts: [['b', 'word', 'Which word?', '哪个词？']] }] };
  const state = { done: ['a'], history: [] };
  const session = { turns: { main: 1, free: 0 } };
  const plan = (share) => planTurn(p, state, session, detail, false, share, false);
  assert.equal(plan(70).mid, false);
  for (const reply of ['What do you grow?', 'Who helps?']) {
    const policy = plan(80);
    const r = { reply, zh: '', extend: true, advance: false, next: '' };
    reconcile(p, state, r, false);
    coach(session, p, state, policy, r, false, false, false);
    assert.equal(state.extending, true);
    assert.deepEqual(state.done, ['a']);
    assert.equal(r.reply, reply);
  }
  assert.equal(plan(80).mid, false);
  const r = { reply: 'Thank you!', zh: '', advance: true };
  reconcile(p, state, r, false);
  assert.equal(r.reply, 'Which word?');
});
test('unconfirmed speech cannot create or surface a delayed correction', () => {
  const session = { fixes: [{ no: 1, after: 'unverified' }] };
  const policy = planTurn(page, {}, session, detail, false, 80, false, true);
  remember(session, 1, policy, detail, { fix: ['has nap room', 'has a nap room', '单数名词'] });
  assert.equal(session.fixes.length, 1);
  const r = { reply: 'Great!', zh: '' };
  coach(session, { no: 2 }, {}, policy, r, true, false, false);
  assert.equal(r.reply, 'Great!');
});
