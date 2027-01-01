// A budget for optional questions, never a condition for credit.
export const labels = {
  guided: '引导对话',
  free: '自由交流',
  role: '角色扮演',
  explain: '讲解与练习',
  review: '复习与点评',
  read: '跟读',
};
export function activity(p, ja) {
  if (p.quiz) return 'explain';
  if (p.cues) return 'role';
  if (p.strategy && p.strategy.kind !== 'read') return p.strategy.kind;
  if (ja) {
    if (['立场与依据小结', '下节课再见'].includes(p.zh)) return 'review';
    if (['初次见面', '替别人设想', '举一个突出例子'].includes(p.zh)) return 'guided';
    return 'explain';
  }
  if (p.title === 'Free talk') return 'free';
  if (['A business trip', 'Two locations'].includes(p.title)) return 'explain';
  return 'guided';
}
export function planTurn(p, state, session, text, ja, preference, fast, spoken = false) {
  const kind = activity(p, ja);
  const openPractice = preference === 80 && kind === 'explain' && !p.quiz && !p.cues;
  const eligible = p.main === 'talk' && (openPractice || ['guided', 'free'].includes(kind));
  const size = ja ? text.replace(/[\s\p{P}]/gu, '').length : (text.match(/[\p{L}\d’'-]+/gu) || []).length;
  const stop =
    size < (ja ? 6 : 4) ||
    /\b(?:stop|skip|next page|no thanks|that's all|i don't know)\b|下一页|跳过|不想聊|不知道|到这里|次のページ|わかりません|もういい/i.test(
      text,
    );
  const auto = p.strategy?.share ?? (kind === 'free' ? 60 : ja ? 20 : 40);
  const recent = (state.history || []).slice(-4, -1);
  const concise =
    recent.length >= 2 &&
    recent.every((t) => (ja ? t.answer.length < 7 : t.answer.trim().split(/\s+/).length < 4));
  const share =
    fast || !eligible
      ? 0
      : (preference ??
        Math.min(80, concise ? Math.min(10, auto) : auto + (auto && size >= (ja ? 20 : 10) ? 10 : 0)));
  const main = (session.turns?.main || 0) + (eligible && !state.extending ? 1 : 0);
  const free = session.turns?.free || 0;
  const cap = share >= 70 ? 5 : share >= 50 ? 3 : 2;
  const remaining = stop
    ? 0
    : Math.max(0, Math.min(cap - (state.extras || 0), Math.round((main * share) / (100 - share)) - free));
  return {
    kind,
    eligible,
    share,
    remaining,
    // At 80%, pause a core prompt for at most two related questions.
    mid: share === 80 && remaining > 0 && (state.sideTurns || 0) < 2,
    spoken,
    thread: p.strategy?.thread,
    memory: kind === 'role' ? [] : (session.memories || []).slice(-4),
    extending: !!state.extending,
  };
}
function short(value, limit = 100) {
  return typeof value === 'string' && value.trim().length <= limit ? value.trim() : '';
}
export function remember(session, no, policy, text, result) {
  if (policy.eligible) {
    session.turns ||= { main: 0, free: 0 };
    if (!policy.extending) session.turns.main++;
  }
  if (policy.kind === 'role') return;
  const detail = short(result.detail);
  // A grammar example about a possible trip is not the learner's biography.
  const hypothetical = /(?:にすれば|にしたら|だったら|としたら|かもしれ|でしょう|だろう)|\b(?:would|could|might|if|imagine)\b/i.test(text);
  if (!hypothetical && policy.eligible && detail.length >= 3 && text.includes(detail) && !/[@\d]/.test(detail)) {
    session.memories = [...(session.memories || []).filter((m) => m.detail !== detail), { no, detail }].slice(
      -6,
    );
  }
  // The voice bridge provides text only. Never convert an unverified
  // recognition hypothesis into coaching evidence, even on a later page.
  if (policy.spoken) return;
  const [before, after, why] = Array.isArray(result.fix) ? result.fix.map((v) => short(v)) : [];
  if (
    before &&
    after &&
    why &&
    before.toLowerCase().replace(/[^\p{L}\d]/gu,'') !== after.toLowerCase().replace(/[^\p{L}\d]/gu,'') &&
    text.includes(before) &&
    !(session.fixes || []).some((f) => f.before === before)
  ) {
    session.fixes = [...(session.fixes || []), { no, before, after, why, source: "typed" }].slice(-8);
  }
}
export function mayExtend(policy, result, finished, fast, share) {
  return !!(
    (finished ? result.advance : policy.mid && share === 80) &&
    !fast &&
    share !== 0 &&
    policy.remaining &&
    result.extend === true &&
    (result.reply.match(/[?？]/g) || []).length === 1 &&
    /[?？]$/.test(result.reply.trim())
  );
}
export function coach(session, p, state, policy, result, finished, ja, fast) {
  state.extending = false;
  if (mayExtend(policy, result, finished, fast, policy.share)) {
    state.extending = true;
    state.sideTurns = finished ? 0 : (state.sideTurns || 0) + 1;
    state.extras = (state.extras || 0) + 1;
    session.turns.free++;
    return;
  }
  state.sideTurns = 0;
  if (!finished || fast || policy.kind === 'role') return;
  const fix = session.fixes?.find((f) => f.source === "typed" && !f.shared && f.no !== p.no);
  if (!fix) return;
  fix.shared = true;
  result.reply += (ja ? ' 前の表現はこう言えます。' : ' One tip from earlier. You could say: ') + fix.after;
  result.zh += ' 第' + fix.no + '页的表达可以改为「' + fix.after + '」。' + fix.why;
}
