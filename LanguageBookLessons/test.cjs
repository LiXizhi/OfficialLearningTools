const { chromium } = require(
  process.env.PLAYWRIGHT_PATH || '../../../.test-runtime/node/node_modules/playwright',
);
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(3000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/AIChat.html?*', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: `<script>
 const send=(type,payload)=>parent.postMessage({channel:'aichat.external-tool.v1',type,...payload},location.origin)
 addEventListener('message',e=>{const m=e.data;if(m.type==='tool:llm-request'){
 const d=JSON.parse(m.messages[1].content)
 if(d.activity==='question')return send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({reply:'This is a sample.',zh:'这是一个例子。'})})
 if(d.latest?.answer.includes('nap room') || d.latest?.answer==='Yes.')return send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({reply:'Do you take a nap there?',zh:'你会在那里午睡吗？',met:['where'],next:'',extend:true,detail:'nap room',fix:['has nap room','has a nap room','单数可数名词需要冠词']})})
 if(d.role && m.messages[0].content.includes('日语 N2'))return send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({reply:'さくらさん、こんにちは。趣味は何ですか？',zh:'你好，小樱。你的爱好是什么？',achieved:true})})
 if(d.activity==='read')return send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({focus:m.messages[0].content.includes('one concrete stress')?'stress':'meaning'})})
 setTimeout(()=>send('host:llm-result',{requestId:m.requestId,text:JSON.stringify({reply:'What else do you need?',zh:'你还需要什么？',met:['priority','use','opinion','respond','line1'],advance:false})}),d.latest?.answer.includes('delay')?500:20)
 }})
 send('host:ready',{capabilities:['llm']})
 send('host:auth-changed',{userId:77,token:'fixture'})
 </script>`,
      }),
    );
    await p.addInitScript(() => {
      window.KeepworkSDK = class {
        speechRTC = {
          createSession: () => ({
            stop: async () => {},
            synthesize: async (text, options) => {
              window.lastSpeech = { text, voice: options.voiceType };
              return { audioUrl: 'blob:fixture' };
            },
          }),
        };
      };
      window.Audio = class {
        async play() {
          setTimeout(() => this.onended?.(), 50);
        }
        pause() {}
      };

      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          cancel() {},
          speak(u) {
            setTimeout(() => u.onend?.(), 50);
          },
        },
      });
      window.SpeechRecognition = class {
        start() {
          window.rec = this;
          this.onstart();
        }
        abort() {}
      };
      window.give = (t) => {
        const r = [{ transcript: t }];
        r.isFinal = true;
        window.rec.onresult({ resultIndex: 0, results: [r] });
      };
    });
    await p.goto(
      process.env.BOOK_URL ||
        'http://127.0.0.1:3000/official/apps/tools/AIChat/tools/OfficialLearningTools/LanguageBookLessons/index.html',
    );
    const click = (s) => p.locator(s).click();
    const read = (s) => p.locator(s).innerText();
    const say = async (t) => {
      await p.fill('input', t);
      await click('#send');
    };
    await p.getByText('开启 AI 私教').waitFor();
    assert.equal(await read('#begin'), '开始上课');
    assert.equal(await p.locator('#paper').getAttribute('data-rendered'), 'P0');
    if (process.env.STABLE_LAYOUT) {
      await click('#connect');
      for (const [width, height] of [
        [375, 667],
        [390, 844],
        [432, 768],
        [820, 1180],
        [1280, 800],
        [844, 390],
      ]) {
        await p.setViewportSize({ width, height });
        const positions = await p.evaluate(async () => {
          const ids = ['paper', 'mic', 'send', 'status', 'play'];
          if (matchMedia('(max-width:850px) and (orientation:portrait)').matches)
            ids.push('begin', 'help', 'askTutor');
          const measure = () =>
            ids.map((id) => {
              const { x, y, width, height } = document.getElementById(id).getBoundingClientRect();
              return [x, y, width, height];
            });
          const results = [];
          for (const count of [1, 18, 0, 5]) {
            for (const selector of ['#line', '.assist', '#guide', '#status'])
              document.querySelector(selector).textContent = 'Tell me more. 说说看。'.repeat(count);
            await new Promise(requestAnimationFrame);
            results.push(measure());
          }
          return results;
        });
        for (const snapshot of positions) {
          assert.deepEqual(snapshot, positions[0], width + 'x' + height);
          if (snapshot.length === 8) {
            const [a, b, c] = snapshot.slice(5);
            assert.ok(
              a[1] === b[1] && b[1] === c[1] && a[0] + a[2] <= b[0] && b[0] + b[2] <= c[0],
              JSON.stringify(snapshot),
            );
          }
          for (const [x, y, w, h] of snapshot)
            assert.ok(
              x >= 0 && y >= 0 && x + w <= width + 1 && y + h <= height + 1,
              JSON.stringify({ width, height, x, y, w, h }),
            );
        }
        console.log('PASS stable layout', width, height);
      }
      return;
    }
    if (process.env.COACH_TEST) {
      const setting = async (key) => {
        await click('#teacher');
        await p.locator('#freeShare').press(key);
        await click('#preferences .prefTitle button');
      };
      await setting('Home');
      await p.reload();
      await p.getByText('开启 AI 私教').waitFor();
      await click('#connect');
      await click('#askTutor');
      await p.fill('textarea', 'Can you give an example?');
      await p.getByText('提问', { exact: true }).click();
      await p.getByText(/This is a sample/).waitFor();
      await click('#panel .close');
      assert.equal(await read('#score'), '0%');
      const answer = async (text) => {
        await say(text);
        await p.waitForSelector('#send:enabled');
      };
      const detail = 'I work in an office that has nap room.';
      await answer(detail);
      assert.equal(await read('#begin'), '下一页');
      assert.doesNotMatch(await read('#line'), /nap there/);
      const score = await read('#score');
      await setting('End');
      await answer(detail);
      assert.equal(await read('#mode'), '自由交流');
      assert.equal(await read('#score'), score);
      assert.equal(await read('#begin'), '继续聊');
      await answer('Yes.');
      assert.equal(await read('#begin'), '下一页');
      await click('#review');
      assert.match(await read('#content'), /has a nap room/);
      assert.deepEqual(errors, []);
      console.log('PASS coaching');
      return;
    }
    const jump = async (no) => {
      await click('#review');
      await p
        .locator('.row')
        .nth(no - 1)
        .click();
      await p.waitForSelector('#paper[data-rendered=P' + (no - 1) + ']:not(.turning)');
    };
    if (new URL(p.url()).searchParams.get('lesson') === 'ja') {
      for (let n = 1; n <= 16; n++) {
        if (n > 1) await click('#next');
        await p.waitForSelector('#paper[data-rendered=P' + (n - 1) + ']:not(.turning)');
        await p.waitForFunction(() => document.querySelector('#slide').naturalWidth === 1600);
        assert.equal(
          await p.getAttribute('#slide', 'src'),
          './slides/n2-' + String(n).padStart(2, '0') + '.jpg',
        );
        if ([4, 8, 13].includes(n)) {
          await click('#roleHint');
          assert.equal(await p.locator('#ideas button').count(), 2);
          await p.keyboard.press('Escape');
        }
      }
      await jump(1);
      await p.hover('#line');
      assert.match(await read('#translation'), /称呼/);
      await click('#connect');
      await say('さくらと呼んでください。');
      await p.getByText('下一页', { exact: true }).waitFor();
      assert.equal(await read('h1'), 'はじめまして');
      assert.equal(await read('#line'), 'さくらさん、こんにちは。');
      assert.equal(await p.evaluate(() => window.lastSpeech.voice), 'multi_zh_male_youyoujunzi_moon_bigtts');
      await jump(3);
      await click('#mic');
      await p.waitForSelector('#mic.on');
      assert.equal(await p.evaluate(() => rec.lang), 'ja-JP');
      await p.evaluate(() => give('かれはこくひりゅうがくせいとしてにほんへきた'));
      await p.waitForSelector('#mic.on');
      await p.evaluate(() => give('ともだちとしてちゅういしておきます'));
      await p
        .getByText(/二つとも読めましたね/)
        .first()
        .waitFor();
      assert.match(await read('#progress'), /2\/2/);
      await jump(10);
      await click('#mic');
      await p.waitForSelector('#mic.on');
      await p.evaluate(() => give('子供の教育という点から見ると 豊かすぎる 生活は必ずしもいいとは言えない'));
      await p.waitForSelector('#mic.on');
      await p.evaluate(() => give('あの様子から見て彼は昨晩 飲み過ぎたようだ'));
      await p
        .getByText(/二つとも読めましたね/)
        .first()
        .waitFor();
      assert.match(await read('#progress'), /2\/2/);
      await jump(4);
      await p.waitForFunction(() => window.lastSpeech.voice === 'multi_female_gaolengyujie_moon_bigtts');
      await jump(5);
      const choose = async (i) => p.locator('#choices button').nth(i).click();
      await choose(0);
      assert.match(await read('#guide'), /再试一次/);
      await choose(1);
      assert.match(await read('#progress'), /1\/2/);
      await p.reload();
      await p.getByText('开启 AI 私教').waitFor();
      assert.match(await read('#line'), /成長/);
      await choose(0);
      assert.match(await read('#progress'), /2\/2/);
      await p.setViewportSize({ width: 390, height: 844 });
      await jump(15);
      for (const i of [1, 0, 0, 0, 0]) await choose(i);
      assert.match(await read('#progress'), /5\/5/);
      assert.equal(await read('h1'), '練習・五問');
      await p.setViewportSize({ width: 1280, height: 800 });
      await click('.brand a');
      await p.getByText('开启 AI 私教').waitFor();
      assert.equal(await read('#score'), '0%');
      assert.deepEqual(errors, []);
      console.log(
        'PASS N2: all 16 pages, Japanese tutor fixture, kana reading, roles, retry, resume, mobile quiz and English isolation',
      );
      return;
    }
    for (let no = 1; no <= 10; no++) {
      if (no > 1) await click('#next');
      await p.waitForSelector('#paper[data-rendered=P' + (no - 1) + ']:not(.turning)');
      await p.waitForFunction(() => document.querySelector('#slide').naturalWidth >= 1500);
      assert.equal(
        await p.locator('#slide').getAttribute('src'),
        './slides/l8-' + String(no).padStart(2, '0') + '.jpg',
      );
      assert.ok((await p.locator('.room').count()) >= 2);
      if (no === 2) {
        await click('#source');
        assert.ok((await p.locator('#content .pill').count()) >= 18);
        await click('#panel .close');
      }
      if (no === 9 || no === 6) {
        await click('#roleHint');
        assert.match(await read('#ideas'), no === 9 ? /Jessica/ : /Jenna/);
        await click('#ideas button:first-child');
        assert.equal(await p.inputValue('input'), '');
        assert.equal(await read('#score'), '0%');
        await p.keyboard.press('Escape');
      }
    }
    await click('[data-id=focus]');
    assert.match(await read('#line'), /ability to work/);
    await jump(4);
    await p.locator('#question').hover();
    assert.match(await read('#translation'), /哪些设施/);
    await p.locator('[data-id=coffee]').hover();
    assert.equal(await read('#translation'), '咖啡区');
    await click('#begin');
    assert.match(await read('#line'), /What kind of facilities/);
    await click('#teacher');
    await click('[data-id=sounds]');
    await click('[data-id=fast]');
    await click('[data-id=detail]');
    assert.equal(await p.getAttribute('[data-id=fast]', 'aria-pressed'), 'false');
    await click('#preferences .prefTitle button');
    await click('#connect');
    await click('#source');
    assert.ok(await p.locator('#content img').evaluate((i) => i.complete && i.naturalWidth >= 1500));
    await p.getByText('支线 · 选出前三项').click();
    await click('[data-id=coffee]');
    assert.match(await read('#progress'), /1\/6/);
    await p.mouse.move(800, 450);
    await p.mouse.down();
    await p.mouse.move(800, 150, { steps: 10 });
    await p.mouse.up();
    assert.match(await read('#progress'), /1\/6/);
    await click('#scroll');
    await click('[data-id=lounge]');
    await click('[data-id=meeting]');
    assert.match(await read('#line'), /coffee area first/);
    await click('#next');
    await click('[data-task=read]');
    await say('Jenna and Mark work for the same company.');
    assert.match(await read('#progress'), /0\/2/);
    for (let i = 0; i < 2; i++) {
      if (!i) await click('#mic');
      await p.waitForSelector('#mic.on');
      await p.evaluate(() => give(document.querySelector('#line').textContent));
    }
    assert.match(await read('#progress'), /2\/2/);
    await p.getByText(/要强调搬家的时间/).waitFor();
    assert.equal(await read('#begin'), '下一页');
    await click('#next');
    await click('[data-task=talk]');
    await say('I like this new office because we can have lunch here.');
    await p.waitForSelector('#send:enabled');
    assert.equal(await read('#score'), '26%');
    await p.locator('#line').hover();
    assert.equal(await read('#translation'), '你还需要什么？');
    await click('[data-task=read]');
    await click('[data-task=talk]');
    assert.equal(await read('#line'), 'What else do you need?');
    await say('It also needs a place to relax.');
    await p.waitForSelector('#send:enabled');
    assert.equal(await read('#score'), '32%');
    assert.match(await read('#line'), /Thanks for the chat/);
    await p.reload();
    await p.getByText('开启 AI 私教').waitFor();
    assert.equal(await read('h1'), 'Lunch break');
    assert.match(await read('#line'), /Thanks for the chat/);
    await click('#prev');
    await click('#prev');
    assert.match(await read('#progress'), /3\/6/);
    assert.match(await read('#scroll'), /回到/);
    await click('#review');
    await p.getByText('重新开始', { exact: true }).click();
    await p.getByText('确定重新开始').click();
    assert.equal(await read('#score'), '0%');
    await jump(4);
    await click('#connect');
    await say('delay this response');
    await click('#next');
    await p.waitForFunction(() => document.querySelector('#score').textContent === '11%');
    assert.equal(await read('h1'), 'A new office');
    assert.equal(await read('#line'), 'Jenna and Mark work for the same company.');
    assert.equal(await read('#score'), '11%');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.mouse.move(240, 300);
    await p.mouse.down();
    await p.mouse.move(110, 306, { steps: 8 });
    await p.mouse.up();
    assert.equal(await read('h1'), 'Lunch break');
    await p.setViewportSize({ width: 1280, height: 800 });
    await click('#review');
    await p.getByText('重新开始', { exact: true }).click();
    await p.getByText('确定重新开始').click();
    await jump(4);
    await click('#begin');
    await p.waitForSelector('[data-id=coffee].spotlight');
    assert.match(await read('#progress'), /0\/6/);
    await click('[data-id=meeting]');
    assert.equal(await p.locator('.spotlight').count(), 0);
    for (const t of ['The meeting room', 'Because I work with others', 'We discuss projects there'])
      await say(t);
    assert.equal(await read('#begin'), '下一页');
    await p.waitForTimeout(3100);
    assert.equal(await read('h1'), 'Office facilities');
    await click('#begin');
    await p.waitForSelector('#paper[data-rendered=P4]:not(.turning)');
    await click('#mic');
    for (let i = 0; i < 2; i++) {
      await p.waitForSelector('#mic.on');
      await p.evaluate(() => give(document.querySelector('#line').textContent));
    }
    await p.waitForTimeout(3500);
    assert.equal(await read('h1'), 'A new office');
    await click('#begin');
    await p.waitForSelector('#paper[data-rendered=P5]:not(.turning)', { timeout: 6500 });
    assert.match(await read('#line'), /Mark/);
    for (const t of ['Hi Jenna', 'I like it', 'We have a lounge']) await say(t);
    await p.waitForTimeout(3300);
    assert.equal(await p.locator('#panel').isVisible(), false);
    await click('#begin');
    await p.waitForSelector('#paper[data-rendered=P6]:not(.turning)');
    await jump(9);
    await click('[data-task=talk]');
    await say('I need a two month lease.');
    await click('#roleHint');
    assert.match(await read('#ideas'), /choose|prefer/);
    await p.keyboard.press('Escape');
    await jump(10);
    await click('#review');
    assert.equal(await read('#score'), '11%');
    // A sample-book save predating the seven new pages must keep its original work.
    await p.addInitScript(() => {
      if (window.top !== window) return;
      const k = 'paper:be-l8-workplace:v1:77';
      const old = JSON.parse(localStorage.getItem(k));
      old.current = 5;
      for (const no of [1, 2, 3, 7, 8, 9, 10]) delete old.pages[no];
      localStorage.setItem(k, JSON.stringify(old));
    });
    await p.reload();
    await p.getByText('开启 AI 私教').waitFor();
    assert.equal(await read('h1'), 'A new office');
    assert.equal(await read('#score'), '11%');
    await click('#review');
    assert.equal(await p.locator('.row').count(), 10);
    assert.deepEqual(errors, []);
    console.log('PASS: explore, pan, repeat, AI goals, resume, restart, delayed reply, mobile swipe');
  } finally {
    await browser.close();
  }
})();
