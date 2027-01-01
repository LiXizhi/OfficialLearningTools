import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeSpeech, prepareTeacher, speakTeacher, stopTeacher, teacherBusy } from './speech.js';
const tick = () => new Promise((r) => setImmediate(r));
const jobs = [],
  played = [];
globalThis.window = {
  KeepworkSDK: class {
    speechRTC = {
      createSession: () => ({
        synthesize(text) {
          return new Promise((resolve) => jobs.push({ text, resolve: () => resolve({ audioUrl: text }) }));
        },
        stop() {},
      }),
    };
  },
};
globalThis.Audio = class {
  constructor(src) {
    this.src = src;
  }
  play() {
    played.push(this.src);
    this.onplaying?.();
    return Promise.resolve();
  }
  pause() {}
};
test('speculative audio stays silent until validated, stale audio never plays', async () => {
  authorizeSpeech('test');
  prepareTeacher('First', 'Alex');
  await tick();
  jobs[0].resolve();
  await tick();
  assert.deepEqual(played, []);
  assert.equal(teacherBusy(), false);
  speakTeacher('First', 'Alex');
  assert.equal(teacherBusy(), true);
  assert.deepEqual(played, ['First']);
  assert.equal(jobs.length, 1);
  stopTeacher();
  prepareTeacher('Wrong question?', 'Alex');
  await tick();
  speakTeacher('Thank you.', 'Alex');
  await tick();
  jobs[1].resolve();
  jobs[2].resolve();
  await tick();
  assert.deepEqual(played, ['First', 'Thank you.']);
  stopTeacher();
  speakTeacher('Old account', '先生');
  await tick();
  authorizeSpeech('');
  jobs[3].resolve();
  await tick();
  assert.equal(teacherBusy(), false);
  assert.deepEqual(played, ['First', 'Thank you.']);
});
