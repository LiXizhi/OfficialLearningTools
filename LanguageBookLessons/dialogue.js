// Parts are internal evidence. Only a complete textbook goal earns a progress mark.
const parts = {
  ideal: [
    [
      'wish',
      'Desired workplace feature',
      'What would you like in your ideal office?',
      '你希望理想的办公室有什么？',
    ],
    ['whyIdeal', 'Reason for that preference', 'How would that help you?', '这对你有什么帮助？'],
  ],
  priority: [
    [
      'facility',
      'Names the facility they prefer',
      'Which facility matters most to you?',
      '你最重视哪种设施？',
    ],
    [
      'why',
      'Gives a reason for that preference, including a practical use',
      'Why does it matter to you?',
      '它为什么对你重要？',
    ],
  ],
  visit: [
    [
      'first',
      'Explicit choice of office A or B. An ASR transcript like visit the first because is ambiguous.',
      'Did you mean office A or office B?',
      '你是说 A 还是 B？',
    ],
    ['reason', 'Reason for visiting it', 'What makes it a better fit?', '它为什么更合适？'],
  ],
  brief: [
    ['rent', 'Requests office space', 'What would you like to rent?', '你想租什么？'],
    ['period', 'Two-month rental', 'How long do you need it for?', '你需要租多久？'],
  ],
  select: [
    ['choice', 'Chooses one office', 'Which office suits you?', '哪间办公室适合你？'],
    ['tradeoff', 'Reason for choosing it', 'Why does it suit your team?', '它为什么适合你的团队？'],
  ],
  'n2-4-0': [
    [
      'meaning',
      '用にとって评价照片，如大切な家族の写真',
      'あなたにとって、どんな一枚ですか。',
      '这张照片对你有什么意义？',
    ],
    [
      'memory',
      '具体的个人回忆、人物经历或拍摄细节之一，无需重复句型',
      'どんな思い出がありますか。',
      '你有什么回忆？',
    ],
  ],
  'n2-8-0': [
    ['feeling', '推想父亲的心情', 'お父さんは今どんな気持ちだと思う？', '你觉得爸爸现在是什么心情？'],
    ['comfort', '安慰或联系计划任选其一', '着いたら、連絡してくれる？', '到了会联系我吗？'],
  ],
  'n2-13-0': [
    ['basis', '用からすると或からすれば说明判断依据', '何からそう判断しましたか。', '你根据什么判断的？'],
    ['age', '估计车龄', '何年ぐらい前の車でしょう。', '这辆车大约有几年了？'],
  ],
};
const prompts = {
  where: ['Where do you usually work or study?', '你通常在哪里工作或学习？'],
  opinion: ['How do you feel about our new office?', '你觉得我们的新办公室怎么样？'],
  use: ['What do you do there?', '你们在那里做什么？'],
  actual: ['What is your workplace like now?', '你现在的工作环境怎么样？'],
  respond: ['What would make your workday easier?', '怎样能让你工作起来更轻松？'],
  trip: ['How long is Lee staying?', 'Lee 要待多久？'],
  rental: ['What does Lee need to rent?', 'Lee 需要租什么？'],
  contrast: ['How do the two offices compare?', '这两间办公室有什么区别？'],
  impact: ['How did that affect you?', '这对你有什么影响？'],
  personal: ['Could you give a personal example?', '能举个自己的例子吗？'],
};
const split = (g) => g.parts || parts[g.id] || [[g.id, g.rubric, ...(prompts[g.id] || [])]];
export function targets(page, state) {
  const goals = page.main === 'talk' ? page.goals : [];
  const open = goals
    .filter((g) => !state.done.includes(g.id))
    .flatMap(split)
    .filter(([id]) => !state.evidence?.includes(id));
  return {
    open,
    goals: open.map(([id, rubric, ask]) => ({ id, rubric, ask })),
    known: [...state.done, ...(state.evidence || [])],
  };
}
// A preference alone is never evidence of a reason or an activity.
export function preferenceOnly(page, answer) {
  if (!page.ranking || !answer) return false;
  const text = answer
    .toLowerCase()
    .replace(/[^a-z' ]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
  if (/\b(because|since|so|for (?!me\b)|lets?|helps?|where|can|could|we|use|to (?!me\b))\b/.test(text))
    return false;
  return (
    /\b(?:matters? (?:the )?most|(?:is|are) (?:the )?(?:most important|my (?:first choice|favou?rite)))(?: to me| for me)?$/.test(
      text,
    ) ||
    /^(?:i (?:like|prefer|choose|want|love) |my favou?rite is )?(?:a |the )?(?:meeting room|coffee (?:area|bar)|cafeteria|canteen|lounge|nursery|game room|games room)(?: best| most)?$/.test(
      text,
    )
  );
}
export function unclearOption(page, state) {
  return (
    page.goals.some((g) => g.id === 'visit') &&
    /\b(?:visit|see|view)\s+(?:the\s+)?first\s+(?:because|since|as|for|so)\b/i.test(
      state.history?.at(-1)?.answer || '',
    )
  );
}
export function credit(page, state, met) {
  if (preferenceOnly(page, state.history?.at(-1)?.answer)) {
    met = met.filter((id) => id === 'facility' || id === 'priority').map(() => 'facility');
  }
  const prior = new Set(state.done);
  // An ASR result like "I'd visit the first because..." may have dropped the letter B.
  // Preserve the reason, but do not invent a choice from the word "first".
  const answer = state.history?.at(-1)?.answer || '';
  // A purpose clause can answer the second half during a free exchange.
  if (
    met.includes('wish') &&
    page.goals.some((g) => g.id === 'ideal') &&
    /\bso (?:that )?(?:i|we|my (?:team|clients?|colleagues?)) (?:can|could|would) (?:hear|focus|concentrate|work|talk|meet|collaborate|study|relax)\b/i.test(answer)
  ) met = [...met, 'whyIdeal'];
  if (unclearOption(page, state)) {
    met = met.filter((id) => id !== 'visit' && id !== 'first');
    if (
      /\b(?:because|since|as|for|so)\b.{3,}\b(?:room|space|team|commute|location|travel|downtown|close|closer|central|spacious|bigger|convenient)\b/i.test(
        answer,
      )
    )
      met.push('reason');
  } else if (
    page.goals.some((g) => g.id === 'visit') &&
    /^(?:i mean |i choose |i prefer )?(?:office |option )?[ab][.!]?$/i.test(answer.trim())
  ) {
    met = [...met, 'first'];
  }
  state.evidence ||= [];
  for (const g of page.goals) {
    if (prior.has(g.id) || (g.requires && !prior.has(g.requires))) continue;
    const ids = split(g).map(([id]) => id);
    for (const id of ids) if (met.includes(id) && !state.evidence.includes(id)) state.evidence.push(id);
    if ((met.includes(g.id) && !g.parts) || ids.every((id) => state.evidence.includes(id)))
      state.done.push(g.id);
  }
}
const key = (t) =>
  (t || '')
    .trim()
    .replace(/[。！.!]+$/, '')
    .split(/(?<=[。！.!])/)
    .at(-1)
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, '');
// Never mistake the speaker label for the learner's name.
export function removeTeacherAddress(text, person) {
  const names = {
    Alex: 'Alex|亚历克斯|艾利克斯|阿莱克斯',
    Jenna: 'Jenna|珍娜|詹娜',
    Jessica: 'Jessica|杰西卡',
  };
  if (!names[person] || !text) return text;
  const name = '(?:' + names[person] + ')';
  return (
    text
      .replace(new RegExp('[,，、]\\s*' + name + '(?=[.!?。！？,，]|$)', 'gi'), '')
      .replace(new RegExp('^' + name + '[,，]\\s*', 'i'), '')
      .trim() || text
  );
}
export function reconcile(page, state, result, ja, finalPage = false) {
  const { open } = targets(page, state);
  if (unclearOption(page, state) && open.some(([id]) => id === 'first')) {
    result.extend = false;
    const [, , line, zh] = parts.visit[0];
    result.reply = line;
    result.zh = zh;
    return;
  }
  result.reply = removeTeacherAddress(result.reply, page.person);
  result.zh = removeTeacherAddress(result.zh, page.person);
  const repeated = state.history.some((h) => key(h.question) && key(h.question) === key(result.reply));
  const asks = ja
    ? /[?？]|(?:か|教えて|ください|ましょう|ませんか|聞かせて|みて)[。！]*$/
    : /[?？]|\b(?:tell me|please|try again|can you|could you|let.s try)\b/i;
  const dismissal =
    /(?:今日|本日|授業|勉強|レッスン).{0,8}(?:ここまで|終わり)|お疲れさま|お疲れ様|end of (?:our|the) (?:class|lesson)|(?:done|all|it|enough|finished|stop here) for today|class is over|今天.{0,8}(?:到这里|下课|结束)/i;
  const earlyDismissal = !finalPage && (dismissal.test(result.reply) || dismissal.test(result.zh));
  if (earlyDismissal) result.advance = false;
  if (open.length && result.extend) {
    if (!repeated && !dismissal.test(result.reply) && !earlyDismissal) return;
    result.extend = false;
    result.advance = true;
  }
  if (!open.length) {
    if (result.extend && result.advance && !repeated && !earlyDismissal && !dismissal.test(result.reply)) return;
    result.extend = false;
    if (!asks.test(result.reply.trim()) && result.advance && !repeated) return;
    const ack = result.reply.split(ja ? /(?<=[。！])/ : /(?<=[.!])\s+/)[0];
    const zh = result.zh.split(/(?<=[。！])/)[0];
    if (
      !dismissal.test(ack) &&
      !dismissal.test(zh) &&
      ack !== result.reply &&
      !asks.test(ack) &&
      zh &&
      !/[?？]/.test(zh)
    ) {
      result.reply = ack;
      result.zh = zh;
    } else {
      result.reply = page.closing.en;
      result.zh = page.closing.zh;
    }
  } else if (
    repeated ||
    (open.length === 1 && ['trip', 'rental'].includes(open[0][0]) && /\bwhy\b/i.test(result.reply)) ||
    earlyDismissal ||
    result.advance ||
    (result.next !== undefined && !open.some(([id]) => id === result.next))
  ) {
    const [, , prompt, zh] = open[0];
    if (prompt && !state.history.some((h) => key(h.question) === key(prompt))) {
      result.reply = prompt;
      result.zh = zh;
    } else {
      const stem = page.frameList?.[0];
      const gloss = page.glossary?.find(([text]) => text === stem)?.[1];
      if (stem && open.length === 1 && !state.evidence?.length && gloss) {
        result.reply = ja ? '「' + stem + '」から始めてみましょう。' : 'Try starting with “' + stem + '”';
        result.zh = '可以这样开头。' + gloss;
      } else if (prompt) {
        result.reply = prompt;
        result.zh = zh;
      } else {
        result.reply = page.prompt;
        result.zh = page.glossary?.find(([text]) => text === page.prompt)?.[1] || page.guide;
      }
    }
  }
}
