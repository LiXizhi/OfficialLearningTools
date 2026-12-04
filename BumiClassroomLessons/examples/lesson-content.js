// Shared data helpers, phase builder, AIChat prompt helper, and rich teaching-design exporter.
function page(time, phase, title, body, task, teacher, advance, extra = {}) {
  return {
    time,
    phase,
    title,
    body,
    task,
    teacher,
    advance,
    visuals: [],
    ...extra
  };
}

function coursePhases(pages) {
  const phases = [];
  pages.forEach((p, i) => {
    const [from, to] = p.time.split('–');
    const prev = phases[phases.length - 1];
    if (prev && prev.title === p.phase) {
      prev.end = i + 1;
      prev.to = to;
    } else {
      phases.push({ title: p.phase, start: i + 1, end: i + 1, from, to });
    }
  });
  return phases;
}

function aiTeachingCue(p) {
  if (p.aiCue) return p.aiCue;
  if (p.secret) {
    return '严格守住“先问后答”信息差：小布米只先说担心，等学生开口问出 What’s the matter? 才揭晓暗卡原因；若学生只说 Don’t worry，追问一句“What can we do together?”；建议贴合原因后再播放角色回应并交回教师。';
  }
  if (p.modelLine) {
    return '先等待全班完成纸面或屏幕 2×2 预测并派同伴到左侧平视核验；教师确认至少一名学生说出“左手朝后排、右手朝前排”后，点播小布米 10 秒对齐示范，随即把课堂交回教师。';
  }
  if (p.robot) {
    return '进入「' + p.robot + '」角色，只用本页约定的一句求助台词开场；留足 5 秒安静等待，优先接纳指卡或同桌合说，依据教师转述的学生原话追问一次证据，达成后握手致谢并退回待机位。';
  }
  return '本页由任课教师主导节奏。若教师口头点名“助手，主持这页提问”，AI 课程互动助手依据本页预设发问一次、等待学生回答并做简短证据核对，随后立即交还教师翻页。';
}

function buildAIChatPrompt(lesson) {
  const spotPages = lesson.highlights.map((h, idx) => `亮点${idx + 1}（P${h.start}《${h.title}》）`).join('与');
  return `请用 AI课程互动助手为${lesson.book}《${lesson.title}》（40分钟小布米进班示范课）备课。请读取本课教案 ${lesson.id}-design.md 与互动课件 ${lesson.id}.html，梳理全课各页时间节点，重点确认${spotPages}中小布米的角色开场、5秒等待时机、SHY内向学生破冰支架以及答偏时的追问话术。`;
}

function designSections(lesson) {
  const phases = coursePhases(lesson.pages);
  const sections = [
    [
      '一、教材定位、学情诊断与学习目标',
      [
        '授课教材与课时　' + lesson.book + '（40 分钟常态进班示范课）。',
        '核心教学目标　' + lesson.goal,
        '单元与教材脉络　' + lesson.context,
        '五年级学情与常见迷思　' + lesson.prior,
        ...lesson.objectives.map((s, i) => '学习目标 ' + (i + 1) + '　' + s),
        '教学重难点与突破路径　' + lesson.focus,
        '分层支架与 SHY（害羞）学生破冰　' + lesson.support
      ]
    ],
    [
      '二、三端协同分工与课前 3 分钟准备清单',
      [
        '学具与场地准备　' + lesson.prep,
        '小布米角色装扮与走位排练　' + lesson.rehearsal,
        '三端黄金分工　① 任课教师：掌控 40 分钟教学主线、板书生成、点名追问，单手握小米遥控器 ↑↓←→ 隐式控制小布米走停（全课仅动用约 8–10 分钟，绝不抢占主科容量）；② 大屏 H5 互动课件 ＋ AI 课程互动助手：呈现交互式科学/几何/语篇动画，读取当前页上下文协助追问；③ 94cm 小布米真机：戴低成本卡纸胸牌/面具扮演“需要学生帮忙的同龄学伴”（费曼学习法），走到课桌旁平视互动。',
        ...(lesson.remoteCues ? ['桌面与遥控器标准口令备忘　' + lesson.remoteCues.join(' ｜ ')] : [])
      ]
    ],
    [
      '三、40 分钟教学进度与大屏互动总览',
      phases.map(s => {
        const slice = lesson.pages.slice(s.start - 1, s.end);
        const hasRobot = slice.some(p => p.robot);
        const hasDemo = slice.some(p => p.demo);
        const tags = [
          hasDemo ? '含H5交互动画' : '',
          hasRobot ? '含小布米进组互动' : ''
        ].filter(Boolean).join(' · ');
        return `${s.from}–${s.to} 分钟　P${s.start}${s.end > s.start ? '–P' + s.end : ''}　${s.title}${tags ? '（' + tags + '）' : ''}`;
      })
    ]
  ];

  lesson.pages.forEach((p, i) => {
    const lines = [
      '大屏核心呈现　' + p.body,
      ...(p.demoSummary ? ['H5 交互演示与动画　' + p.demoSummary] : []),
      '学生课堂任务　' + p.task,
      '教师提问、预设与追问　' + p.teacher,
      ...(p.misconception ? ['典型迷思与纠偏支架　' + p.misconception] : []),
      '完成标志与自然过渡　' + p.advance
    ];
    if (p.cards?.length) lines.push('随页句卡/思维支架　' + p.cards.join('　｜　'));
    if (p.image) lines.push('配图说明　' + (p.alt || lesson.title));
    if (p.visuals?.length) {
      lines.push(
        '视图方格数据　' +
          p.visuals.map(([label, ...rows]) => label + ' [' + rows.join(' / ') + ']').join('；') +
          '（自上而下，1 为涂色格，0 为空白格）。'
      );
    }
    if (p.robot) {
      lines.push('小布米角色与走位　扮演「' + p.robot + '」。' + (p.walkCue || '由教师用小米遥控器方向键平稳移至目标组课桌旁停稳。'));
      lines.push('角色开场台词　“' + (p.robotLine || p.body) + '”');
    }
    if (p.modelLine) lines.push('验证后受托十秒示范　“' + p.modelLine + '”');
    if (p.secret) lines.push('学生发问后揭晓的暗卡原因　“' + p.secret + '”');
    if (p.reply) lines.push('建议对路后的角色回应　“' + p.reply + '”');
    if (p.dialogues?.length) {
      p.dialogues.forEach(([branch, script]) => {
        lines.push('课堂微剧本 · ' + branch + '　' + script);
      });
    }
    lines.push('AI 课程互动助手协同　' + aiTeachingCue(p));
    sections.push([`P${i + 1}　${p.phase} · ${p.title}（${p.time} 分钟）`, lines]);
  });

  sections.push(
    ['四、结构化板书设计', lesson.board],
    [
      '五、课堂形成性评价、分层作业与次课复测',
      [
        '当堂离堂条量规（4分制）　' + lesson.assessment,
        '课后迁移作业　' + lesson.homework,
        '次课前 3 分钟无提示复测　' + lesson.recall
      ]
    ],
    [
      '六、试教复盘与科组教研迭代记录表',
      lesson.reflection || [
        '试教观察点 1（目标达成证据）　记录一份独立完整作答与一份经追问/支架后完成的代表性作答，标注对应课件页码。',
        '试教观察点 2（SHY 学生参与度）　统计平时较少举手的学生在小布米桌边平视求助时的开口方式（指卡 / 同桌合说 / 独立开口）。',
        '平行班微调决议　检查两处机器人互动是否严格控制在预设时长内，明确下一班需精简或强化的唯一指令。'
      ]
    ],
    ['七、可打印随堂任务单（学生人手一页）', lesson.worksheet]
  );

  lesson.highlights.forEach((h, i) => {
    sections.push([
      `八-${i + 1}、公开课说课与实录分镜 · 亮点 ${i + 1}（P${h.start}《${h.title}》）`,
      ['核心教学证据　' + h.evidence, ...h.shots]
    ]);
  });

  return sections;
}

function designMarkdown(lesson, sections = designSections(lesson)) {
  const yamlTags = ['备课', '小布米进班', '五年级' + lesson.subject, lesson.title, '费曼学习法', 'SHY学生破冰'];
  const frontMatter = [
    '---',
    `title: "${lesson.subject}《${lesson.title}》小布米进班教学设计"`,
    'type: note',
    `tags: [${yamlTags.join(', ')}]`,
    'sources:',
    ...lesson.sources.map(([, url]) => `  - "${url}"`),
    'artifacts:',
    `  - "./${lesson.id}.html"`,
    `  - "./${lesson.id}.pptx"`,
    `  - "./${lesson.id}-design.docx"`,
    'updated: 2026-12-04',
    '---'
  ].join('\n');

  const bodyBlocks = sections.flatMap(([heading, lines]) => [
    '## ' + heading,
    lines.map(line => {
      const [label, ...rest] = line.split('　');
      if (rest.length && label.length <= 18) {
        return `- **${label}**：${rest.join('　')}`;
      }
      return '- ' + line;
    }).join('\n')
  ]);

  const references = lesson.sources.map(([label, url, use]) => `- [${label}](${url})：${use}`).join('\n');

  return [
    frontMatter,
    `# ${lesson.book} · 《${lesson.title}》小布米赋能课堂教学设计`,
    `> **核心目标**：${lesson.goal}`,
    ...bodyBlocks,
    '## 九、教学依据与参考资料',
    references
  ].join('\n\n') + '\n';
}
