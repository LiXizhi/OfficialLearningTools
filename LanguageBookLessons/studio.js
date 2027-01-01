import { attach } from './tutor.js';
import { slides } from './pptx.js';
import {
  fitQuestions,
  anchors,
  shortAnswerOnly,
  fitModels,
  alignTranscript,
  inspect,
  compile,
  studentEdition,
  promptForPage,
  editorPrompt,
} from './author.js';
import { draft } from './drafts.js';
const $ = (id) => document.getElementById(id);
const pages = (s) => s.split(/^[ \t]*---[ \t]*\r?$/m).map((v) => v.trim());
let book,
  online = false,
  busy = false,
  flagged = false,
  account = '',
  epoch = 0;
const say = (t) => ($('state').textContent = t);
const api = await attach(
  $('bridge'),
  (id) => {
    account = id;
    epoch++;
  },
  (ready, id) => {
    online = !!(ready && id);
    $('login').textContent = online ? 'AI 私教已连接' : ready ? '登录 AIChat' : '连接中…';
    $('login').disabled = online || !ready;
    if (online && $('auth').open) $('auth').close();
  },
);
$('login').onclick = () => {
  $('auth').showModal();
  api.login();
};
$('sample').onclick = () => {
  $('title').value = 'Workspaces';
  $('lang').value = 'en-US';
  $('source').value =
    'Where do you usually work or study?\nAt home / In an office\n---\nWhat is your ideal workplace like? Why?\nQuiet rooms / Natural light';
  $('script').value =
    'Teacher: A short answer is fine. Where do you usually work?\nStudent: At home.\n---\nTeacher: What helps you focus?\nStudent: A quiet room because I can focus on my work.';
  $('images').value = $('ppt').value = '';
  say('示例为模拟课堂记录。生成后可直接试听。');
};
$('ppt').onchange = async () => {
  const file = $('ppt').files[0];
  if (!file) return;
  try {
    const list = await slides(file);
    $('source').value = list.join('\n---\n');
    $('title').value = file.name.replace(/\.pptx$/i, '');
    say('已读取 ' + list.length + ' 页。请核对文字顺序和图片页。');
  } catch (e) {
    say(e.message);
  }
};
const image = (file) =>
  new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => fail(r.error);
    r.readAsDataURL(file);
  });
function issues(row) {
  return row.error ? [row.error] : inspect(row.plan, row.source);
}
function elem(parent, tag, value, cls) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function render() {
  $('inputs').disabled = busy;
  $('feed').hidden = !book;
  if (!book) return;
  const invalid = book.pages.filter((row) => issues(row).length).length;
  const flaggedCount = book.pages.filter((r) => r.review?.issues?.length && !r.checked).length;
  const pending = book.pages.filter((row) => !row.checked || issues(row).length).length;
  $('count').textContent =
    book.title +
    ' · ' +
    book.pages.length +
    ' 页　' +
    invalid +
    ' 页异常　' +
    pending +
    ' 页待检查　' +
    flaggedCount +
    ' 页有建议';
  $('deliver').disabled = busy || !!invalid || !!pending;
  $('preview').disabled = busy || !!invalid;
  $('save').disabled = busy;
  $('check').disabled = busy || !!invalid;
  $('cards').replaceChildren();
  if (book.unused?.length) {
    const missing = elem($('cards'), 'details');
    elem(missing, 'summary', '有 ' + book.unused.length + ' 条未定位话语，未用于生成。点击核对。');
    elem(missing, 'pre', book.unused.join('\n'));
  }
  book.pages.forEach((row, i) => {
    const errors = issues(row),
      p = row.plan;
    if (flagged && !errors.length && row.checked) return;
    const card = elem(
      $('cards'),
      'article',
      null,
      errors.length || (row.review?.issues?.length && !row.checked) ? 'bad' : '',
    );
    const head = elem(card, 'div', null, 'bar');
    elem(head, 'h2', 'P' + (i + 1) + '　' + (errors.length ? '等待处理' : p.title[1]));
    const regen = elem(head, 'button', '重新生成本页');
    regen.disabled = busy;
    regen.onclick = () => run([i]);
    const grid = elem(card, 'div', null, 'grid'),
      left = elem(grid, 'div'),
      right = elem(grid, 'div');
    if (row.image) elem(left, 'img').src = row.image;
    elem(left, 'pre', row.source);
    elem(left, 'small', row.script ? '课堂记录' : '缺少逐字稿，请核对教学顺序');
    if (row.script) elem(left, 'p', row.script);
    const note = elem(left, 'label', '本页修改意见');
    const instruction = elem(note, 'textarea');
    instruction.placeholder = '例如，只问地点，不要求解释理由。';
    instruction.rows = 2;
    instruction.disabled = busy;
    instruction.value = row.instruction || '';
    instruction.oninput = () => {
      row.instruction = instruction.value;
    };

    if (errors.length) elem(right, 'p', errors.join(' · '));
    else {
      elem(
        right,
        'b',
        { talk: '课堂对话', role: '角色扮演', read: '跟读', quiz: '选词' }[p.mode] + '　' + p.guide,
      );
      elem(right, 'p', '开场　' + p.open.join(' / '));
      if (p.mode === 'quiz')
        for (const q of p.quiz) elem(right, 'p', q[0] + ' → ' + q[2 + q[4]] + ' · ' + q[5]);
      else if (p.mode === 'read')
        elem(right, 'p', p.items.map((v) => v[3]).join(' / ') + ' · ' + p.coach[0]);
      else for (const [label, q] of p.goals) elem(right, 'p', label + ' → ' + q);
      elem(right, 'p', '收尾　' + p.close.join(' / '));
      elem(right, 'small', p.scene + '　·　' + p.items.map((v) => v[1] + ' / ' + v[2]).join('　·　'));
    }
    if (validReview(row.review)) {
      elem(card, 'b', '试答　' + row.review.answer);
      elem(card, 'p', '分段回答尚缺　' + row.review.gap);
      for (const note of row.review.issues) elem(card, 'small', '需复核 · ' + note + '　');
    }
    const edit = elem(card, 'details');
    elem(edit, 'summary', '查看译文与完整教案 · 局部修改');
    const area = elem(edit, 'textarea');
    area.rows = 16;
    area.value = JSON.stringify(p || {}, null, 2);
    const apply = elem(edit, 'button', '校验并保存修改');
    apply.disabled = busy;
    apply.onclick = () => {
      try {
        const plan = JSON.parse(area.value),
          bad = inspect(plan, row.source);
        if (bad.length) throw Error(bad.join(' · '));
        row.plan = plan;
        row.review = null;
        row.error = '';
        row.checked = false;
        render();
        say('已更新第 ' + (i + 1) + ' 页，请核对后导出。');
      } catch (e) {
        say(e.message);
        elem(edit, 'p', e.message);
      }
    };
    const done = elem(card, 'button', row.checked ? '✓ 已核对，撤销标记' : '本页已核对');
    done.disabled = busy || !!errors.length;
    done.onclick = () => {
      row.checked = !row.checked;
      render();
    };
  });
}
async function run(indices) {
  if (!online) return say('请先登录 AIChat');
  if (busy) return;
  const session = epoch,
    owner = account;
  let retained = 0;
  busy = true;
  render();
  try {
    for (const i of indices) {
      if (epoch !== session || account !== owner || !online) throw Error('账号或连接已变化，已停止生成。');
      const row = book.pages[i];
      say('正在生成第 ' + (i + 1) + ' / ' + book.pages.length + ' 页…');
      const data = {
        activity: 'author',
        title: book.title,
        lang: book.lang,
        page: i + 1,
        total: book.pages.length,
        ...anchors(row.source),
        source: row.source,
        transcript: row.script,
        editorNotes: row.review?.issues,
        authorFeedback: row.instruction,
        shortAnswerOnly: shortAnswerOnly(row),
      };
      try {
        let plan, errors;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            plan = fitModels(await api.ask(data, promptForPage(data)));
            errors = [...fitQuestions(plan, book.lang), ...inspect(plan, row.source)];
            if (
              data.terms &&
              data.terms.some(
                (t, j) => t.toLowerCase() !== String(plan?.items?.[j]?.[1]).trim().toLowerCase(),
              )
            )
              errors.push('两个 items 的第二列须依次原样写 ' + JSON.stringify(data.terms));
            if (data.opening && plan?.open?.[0] !== data.opening)
              errors.push('开场须使用原文 ' + data.opening);
            if (
              Array.isArray(plan?.goals) &&
              plan.goals.some(
                (g) =>
                  Array.isArray(g) &&
                  typeof g[1] === 'string' &&
                  !(book.lang === 'ja-JP' ? /[ぁ-ヿ]/ : /[A-Za-z]{2,}/).test(g[1]),
              )
            )
              errors.push('goals 每个子数组的第二项必须是 ' + book.lang + ' 问句，第三项为其中文翻译。');
            if (
              data.shortAnswerOnly &&
              ['role', 'talk'].includes(plan?.mode) &&
              (plan.goals?.length !== 1 || /完整句|完整的句|完整的话/.test(JSON.stringify(plan.goals)))
            )
              errors.push('只允许一个目标，短语即达标，删除额外要求。');
          } catch (e) {
            if (!(e instanceof SyntaxError)) throw e;
            errors = ['只输出有效 JSON'];
          }
          if (epoch !== session) throw Error('账号已切换');
          if (!errors.length) break;
          data.corrections = errors;
          data.previous = plan;
        }
        if (errors.length && row.plan && !issues(row).length) {
          retained++;
          continue;
        }
        Object.assign(row, { plan, review: null, error: errors.join(' · '), checked: false });
      } catch (e) {
        if (!row.plan) row.error = e.message;
        else throw e;
      }
      render();
    }
    say(
      retained
        ? '新稿校验未通过，已保留原页。'
        : '本轮生成结束。异常页可以单独修改或重试。导出教案可保存在本地。',
    );
  } catch (e) {
    say(e.message);
  } finally {
    busy = false;
    render();
  }
}
$('make').onclick = async () => {
  try {
    if (!online) throw Error('请先登录 AIChat');
    const src = pages($('source').value),
      script = pages($('script').value),
      files = [...$('images').files].sort((a, b) => a.name.localeCompare(b.name, 'zh', { numeric: true }));
    if (!$('title').value.trim() || src.some((t) => !t)) throw Error('请填写课名及每页课件原文。');
    if (script.length > 1 && script.length !== src.length) throw Error('请按课件页数对齐逐字稿。');
    if (
      files.length &&
      (files.length !== src.length || files.some((f) => !/^image\/(png|jpeg|webp)$/.test(f.type)))
    )
      throw Error('需每页对应一张 PNG、JPEG 或 WebP。');
    if (book && !confirm('这会替换当前工作稿。未导出的修改会丢失，继续生成？')) return;
    const session = epoch;
    busy = true;
    render();
    let unused = [];
    if (script.length === 1 && src.length > 1 && script[0]) {
      say('正在把整段逐字稿对应到每一页…');
      const alignment = await alignTranscript(src, script[0], (data, prompt) => {
        if (epoch !== session) throw Error('账号已切换');
        return api.ask(data, prompt);
      });
      script.splice(0, 1, ...alignment.aligned);
      unused = alignment.unused;
    }
    const rows = await Promise.all(
      src.map(async (source, i) => ({
        source,
        script: script[i] || '',
        image: files[i] ? await image(files[i]) : null,
      })),
    );
    if (epoch !== session) throw Error('账号已切换，已停止制课');
    busy = false;
    book = {
      unused,
      id: crypto.randomUUID(),
      lang: $('lang').value,
      title: $('title').value.trim(),
      pages: rows,
    };
    await run(rows.map((_, i) => i));
  } catch (e) {
    busy = false;
    render();
    say(e.message);
  }
};
$('filter').onclick = () => {
  flagged = !flagged;
  $('filter').textContent = flagged ? '查看全部' : '只看待检查';
  render();
};
$('preview').onclick = async () => {
  try {
    const data = studentEdition({ ...book, id: crypto.randomUUID() });
    await draft(data.id, data);
    say('已在本机保存试课版本。');
    const href = 'index.html?draft=' + data.id + '&practice=1';
    const link = elem($('state'), 'a', '打开本机试课 ↗');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.click();
  } catch (e) {
    say(e.message);
  }
};
$('save').onclick = () => download(book, '-教师工作稿');
$('deliver').onclick = () => download(studentEdition({ ...book, id: crypto.randomUUID() }), '-学生课本');
function download(data, suffix) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = book.title + suffix + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
$('load').onchange = async () => {
  try {
    const b = JSON.parse(await $('load').files[0].text());
    if (b.format === 'language-book/1') {
      const lesson = studentEdition(b);
      await draft(lesson.id, lesson);
      location.href = 'index.html?draft=' + lesson.id;
      return;
    }
    if (
      !['en-US', 'ja-JP'].includes(b.lang) ||
      typeof b.title !== 'string' ||
      !Array.isArray(b.pages) ||
      !b.pages.length ||
      b.pages.some(
        (r) =>
          typeof r.source !== 'string' ||
          !r.source.trim() ||
          typeof r.script !== 'string' ||
          (r.image && !/^data:image\/(png|jpeg|webp);base64,/.test(r.image)),
      )
    )
      throw Error('请导入制课台导出的 JSON');
    if (!Array.isArray(b.unused)) b.unused = [];
    for (const row of b.pages) if (!validReview(row.review)) delete row.review;
    if (book && !confirm('载入会替换当前工作稿。继续打开？')) return;
    book = b;
    $('title').value = b.title;
    $('lang').value = b.lang;
    $('source').value = b.pages.map((r) => r.source).join('\n---\n');
    $('script').value = b.pages.map((r) => r.script).join('\n---\n');
    $('images').value = $('ppt').value = '';
    render();
    say('已载入本地教案。');
  } catch (e) {
    say(e.message);
  }
};
function validReview(r) {
  return (
    typeof r?.answer === 'string' &&
    !!r.answer.trim() &&
    typeof r.gap === 'string' &&
    Array.isArray(r.issues) &&
    r.issues.every((x) => typeof x === 'string')
  );
}
$('check').onclick = async () => {
  if (!online) return say('请先登录 AIChat');
  const session = epoch;
  busy = true;
  render();
  try {
    const todo = book.pages.map((row, i) => ({ row, no: i + 1 })).filter((x) => !x.row.checked);
    if (!todo.length) return say('全部页已核对。若要复查，可以先撤销对应页的标记。');
    for (let i = 0; i < todo.length; i += 3) {
      const batch = todo.slice(i, i + 3);
      say('正在试答与审校第 ' + batch.map((x) => x.no).join('、') + ' 页…');
      const result = await api.ask(
        {
          activity: 'author',
          lang: book.lang,
          pages: batch.map(({ row, no }) => ({
            no,
            source: row.source,
            transcript: row.script,
            shortAnswerOnly: shortAnswerOnly(row),
            plan: row.plan,
          })),
        },
        editorPrompt,
      );
      if (epoch !== session) throw Error('登录状态变化，审校已停止。');
      for (const { row, no } of batch) {
        const items = result?.pages?.filter?.((item) => item?.no === no);
        if (items?.length !== 1 || !validReview(items[0]))
          throw Error('未收到第 ' + no + ' 页有效审校意见，请复核本页。');
        row.review = items[0];
      }
      render();
    }
    say('审校完成。可按建议修改教案或重新生成单页。请人工确认原文与教学效果。');
  } catch (e) {
    say(e.message);
  } finally {
    busy = false;
    render();
  }
};
