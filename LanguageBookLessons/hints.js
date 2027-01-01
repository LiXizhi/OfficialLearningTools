// Keep examples separate from the learner's input, history and achievement evidence.
export function roleHints(page, state) {
  if (page.ideas) return page.ideas.map(([en, zh]) => ({ en, zh }));
  const q = state.lastQuestion || state.line || '';
  const sample = (zh, en) => ({ zh, en });
  if (page.no === 9) {
    if (!state.history.length || /how can i help|how long.*(stay|rent|need)|duration/i.test(q))
      return [
        sample('先自报姓名，再说租多久。', 'Hi Jessica, this is Lee. I need an office for …'),
        sample('给出地点和租期。', 'I’m in Los Angeles on business for two months.'),
      ];
    if (/how many|team size|people|seats/i.test(q))
      return [
        sample('说说需要几个人的工位。', 'There are … people on my team.'),
        sample('再补一个开会的需求。', 'We also need a small meeting room.'),
      ];
    if (/budget|cost|price|rent per/i.test(q))
      return [
        sample('询问租金包含什么。', 'Does the rent include …?'),
        sample('比较租金。', 'Which office costs less per month?'),
      ];
    return [
      sample('选 A，强调市中心交通方便。', 'I’d go with A because …'),
      sample('选 B，解释愿意多花时间通勤的理由。', 'I prefer B. We need the extra space for …'),
      sample('还不确定？可以先问条件。', 'Could you tell me more about the commute?'),
    ];
  }
  if (!state.history.length)
    return [
      sample('你是 Mark。先叫出同事的名字，问问近况。', 'Hi Jenna! How’s it going?'),
      sample('也可以先邀请她喝咖啡。', 'Would you like a cup of coffee?'),
    ];
  if (/commut|how (long|far)|travel|train|drive/i.test(q))
    return [
      sample('说通勤时间和交通方式。', 'It takes me about … minutes by …'),
      sample('比较搬家前后的变化。', 'My commute is a little longer, but …'),
    ];
  if (/facilit|coffee|lounge|cafeteria/i.test(q))
    return [
      sample('挑一个设施，说说你能在那里做什么。', 'I like the coffee area because I can …'),
      sample('换个角度，说还缺什么。', 'It would be nice to have …'),
    ];
  if (/miss|improv|change|better/i.test(q))
    return [
      sample('说一个旧办公室的优点。', 'I miss the … in our old office.'),
      sample('提一个改善建议。', 'We could make this place better by …'),
    ];
  return [
    sample('先表达感受，再补原因。', 'I like our new office because …'),
    sample('也可以谈一个不方便的地方。', 'It’s a little far from …'),
    sample('把问题抛回给同事。', 'What do you think of the new office?'),
  ];
}
