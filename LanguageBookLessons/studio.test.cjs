const { chromium } = require(
  process.env.PLAYWRIGHT_PATH || '../../../.test-runtime/node/node_modules/playwright',
);
const assert = require('node:assert/strict');
const url = new URL(
  'studio.html',
  process.env.BOOK_URL ||
    'http://127.0.0.1:3001/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageBookLessons/index.html',
);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const ctx = await browser.newContext(),
      p = await ctx.newPage(),
      errors = [];
    ctx.on('page', (page) => page.on('pageerror', (e) => errors.push(e.message)));
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(8000);
    await ctx.route('**/AIChat.html?*', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: `<script>
 const send=(type,payload)=>parent.postMessage({channel:'aichat.external-tool.v1',type,...payload},location.origin);
 addEventListener('message',e=>{
 const m=e.data;
 if(m.type!=='tool:llm-request')return;
 const d=JSON.parse(m.messages[1].content);
 if(d.pages)return send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({pages:d.pages.map(p=>({no:p.no,answer:'At home.',gap:'无',issues:[]}))})});
 const plan={title:['Work','工作'],quote:[d.page===1&&!d.corrections?'wrong':d.source.split('\\n')[0],'工作地点'],mode:d.page===1?'talk':'role',guide:'说说工作地点',open:['Where do you work?','在哪工作？'],role:'老师',scene:'学校大门',note:'示例',items:[['富士相框','Photo','相片','I have a photo.','我有一张照片。'],['项目白板','Board','白板','Look at the board.','看白板。']],goals:[['说出地点','Where?','哪里？']],hints:[['At …','在……'],['I work …','我工作……']],close:['Thank you.','谢谢。']};
 if(d.terms)d.terms.forEach((t,i)=>plan.items[i][1]=t);if(d.opening)plan.open[0]=d.opening;
 send('host:llm-result',{requestId:m.requestId,text:JSON.stringify(plan)});
 });
 send('host:ready',{capabilities:['llm']});send('host:auth-changed',{userId:77,token:'fixture'});
 </script>`,
      }),
    );
    await p.goto(url.href);
    await p.getByText('AI 私教已连接').waitFor();
    if (process.env.PPTX) {
      await p.locator('#ppt').setInputFiles(process.env.PPTX);
      await p.locator('#state').filter({ hasText: '已读取' }).waitFor();
      console.log(await p.locator('#state').textContent());
      assert.ok((await p.locator('#source').inputValue()).length);
    }
    await p.click('#sample');
    await p.click('#make');
    await p.locator('#count').filter({ hasText: '0 页异常' }).waitFor();
    assert.equal(await p.locator('article').count(), 2);
    await p.click('#check');
    await p.getByText('试答　At home.').first().waitFor();
    assert.ok(await p.locator('#deliver').isDisabled());
    await p.getByText('本页已核对').first().click();
    await p.click('#filter');
    assert.equal(await p.locator('article').count(), 1);
    await p.getByText('本页已核对').last().click();
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#deliver')]);
    const path = await download.path();
    const raw = require('node:fs').readFileSync(path, 'utf8');
    assert.doesNotMatch(raw, /Teacher:|Student:|"script"|"review"|"instruction"/);
    assert.equal(JSON.parse(raw).pages.length, 2);
    const [lesson] = await Promise.all([ctx.waitForEvent('page', { timeout: 6000 }), p.click('#preview')]);
    lesson.setDefaultTimeout(7000);
    await lesson.locator('h1').filter({ hasText: 'Work' }).waitFor();
    assert.equal(await lesson.locator('.room').count(), 2);
    await lesson.locator('#source').click();
    assert.match(await lesson.locator('#content').innerText(), /At home/);
    await lesson.keyboard.press('Escape');
    await lesson.click('#next');
    await lesson.getByText(/PPT 02/).waitFor();
    await lesson.click('[data-task=talk]');
    await lesson.click('#roleHint');
    assert.equal(await lesson.locator('#ideas button').count(), 2);
    await lesson.click('#roleHint');
    await lesson.click('#review');
    const [pick] = await Promise.all([
      lesson.waitForEvent('filechooser'),
      lesson.getByText('打开学生课本').click(),
    ]);
    await pick.setFiles(path);
    await lesson.waitForURL('**/index.html?draft=' + JSON.parse(raw).id);
    await lesson.getByText(/PPT 01/).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS authoring, page repair, review filter, 3D preview, original text and role hints');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
