// The validated AIChat bridge supplies the current account in memory only.
let sdkReady,
  generation = 0,
  active,
  credential = '';
export function authorizeSpeech(value) {
  if (credential === value) return;
  stopTeacher();
  credential = value;
  if (sdkReady) sdkReady.then((sdk) => (sdk.token = credential)).catch(() => {});
}
async function load() {
  if (!window.KeepworkSDK) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.keepwork.com/sdk/keepworkSDK.iife.js?v=01e8d48320f8';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  const sdk = new window.KeepworkSDK({ timeout: 30000 });
  sdk.token = credential;
  return sdk;
}
export function stopTeacher() {
  generation++;
  active?.dispose();
  active = null;
}

export function teacherBusy() {
  return !!active?.confirmed;
}

// Speculative speech never reaches the speakers until the final, graded text matches.
export function prepareTeacher(text, role) {
  if (!credential || !text || active) return;
  start(text, role);
}
export function speakTeacher(text, role, ended, failed) {
  if (active?.confirmed || active?.text !== text || active?.role !== role) {
    stopTeacher();
    start(text, role);
  }
  active.confirm(ended, failed);
}

function start(text, role) {
  const id = generation;
  let audio, url, session, timeout, onEnd, onError, media, source, streamUrl;
  let complete = false,
    broken = false,
    playing = false;
  const queue = [];
  const current = () => id === generation;
  function dispose() {
    clearTimeout(timeout);
    if (audio) {
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
    }
    for (const src of [url, streamUrl]) if (src?.startsWith('blob:')) URL.revokeObjectURL(src);
    session?.stop({ finish: false, closeConnection: false })?.catch?.(() => {});
  }
  function finish(callback) {
    if (!current()) return;
    stopTeacher();
    callback?.();
  }
  function fail() {
    if (!current()) return;
    broken = true;
    if (active.confirmed) finish(onError);
    else stopTeacher();
  }
  function play() {
    if (!current() || !active.confirmed || playing) return;
    if (broken) return fail();
    if (!streamUrl && !url) return;
    playing = true;
    audio ||= new Audio(url);
    audio.onended = () => finish(onEnd);
    audio.onplaying = () => {
      clearTimeout(timeout);
      // Bound a stalled stream even if it already played the first MP3 frames.
      timeout = setTimeout(fail, Math.max(30000, text.length * 450));
    };
    audio.onerror = () => (streamUrl ? fallback() : fail());
    const player = audio;
    player.play().catch(() => {
      if (current() && player === audio) fail();
    });
  }
  function fallback() {
    if (!current() || !streamUrl) return;
    if (audio?.currentTime > 0) return fail(); // Never replay a partially spoken sentence.
    if (audio) {
      audio.onerror = audio.onended = audio.onplaying = null;
      audio.pause();
    }
    URL.revokeObjectURL(streamUrl);
    audio = media = source = streamUrl = null;
    queue.length = 0;
    playing = false;
    if (complete) url ? play() : fail();
  }
  function pump() {
    if (!current() || !source || source.updating || media.readyState !== 'open') return;
    try {
      if (queue.length) source.appendBuffer(queue.shift());
      else if (complete) media.endOfStream();
    } catch {
      fallback();
    }
  }
  function chunk({ bytes, format }) {
    if (!current() || complete || format !== 'mp3' || !bytes?.length) return;
    if (!streamUrl) {
      if (bypass) return;
      bypass = true;
      try {
        media = new MediaSource();
        streamUrl = URL.createObjectURL(media);
        audio = new Audio(streamUrl);
        audio.preload = 'auto';
        media.onsourceopen = () => {
          if (!current() || !media || source) return;
          try {
            source = media.addSourceBuffer('audio/mpeg');
            source.onupdateend = pump;
            source.onerror = fallback;
            pump();
          } catch {
            fallback();
          }
        };
      } catch {
        fallback();
        return;
      }
    }
    queue.push(bytes.slice());
    pump();
    play();
  }
  let bypass = !globalThis.MediaSource?.isTypeSupported?.('audio/mpeg');
  active = {
    text,
    role,
    dispose,
    confirmed: false,
    confirm(ended, failed) {
      this.confirmed = true;
      onEnd = ended;
      onError = failed;
      play();
    },
  };
  timeout = setTimeout(fail, 18000);
  async function produce() {
    const sdk = await (sdkReady ??= load().catch((err) => {
      sdkReady = null;
      throw err;
    }));
    if (id !== generation) return;
    const voiceType =
      role === '佐藤'
        ? 'multi_female_gaolengyujie_moon_bigtts'
        : ['先生', '田中'].includes(role)
          ? 'multi_zh_male_youyoujunzi_moon_bigtts'
          : ['Jenna', 'Jessica'].includes(role)
            ? 'zh_female_vv_uranus_bigtts'
            : 'zh_male_m191_uranus_bigtts';
    session = sdk.speechRTC.createSession({
      voiceType,
      audioFormat: 'mp3',
      autoPlay: false,
      enableSubtitle: false,
    });
    if (!bypass) session.on?.('audioChunk', chunk);
    const result = await session.synthesize(text, { voiceType, close: true, closeConnection: false });
    url = result?.audioUrl;
    if (!current()) {
      if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      return;
    }
    complete = true;
    if (!streamUrl && !url) return fail();
    pump();
    play();
  }
  produce().catch(fail);
}
