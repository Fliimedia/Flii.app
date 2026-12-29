// Stem en lipsync. Zet tekst om in mondstanden per klank en houdt die gelijk met het geluid.
const LONG = { aa: [1, 0], ee: [.46, 0], oo: [.52, 1], uu: [.3, 1], ie: [.32, 0], oe: [.34, 1], eu: [.46, .9], ui: [.66, .5], ij: [.68, .1], ei: [.68, .1], ou: [.8, .6], au: [.85, .5], ch: [.3, 0], ng: [.24, 0], sj: [.24, .7] };
const ONE = { a: [.9, 0], e: [.55, 0], i: [.42, 0], o: [.66, .75], u: [.42, .7], y: [.36, 0], m: [0, .1], b: [0, .1], p: [0, .1], f: [.1, .1], v: [.12, .1], w: [.16, .5] };
const VOWEL = /[aeiouy]/;

export function timeline(text) {
  const s = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, (m) => m), ev = [];
  let t = 60;
  const add = (o, r, d, i) => { ev.push({ t, d, o, r, i }); t += d; };
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2), c = s[i];
    if (LONG[two]) { add(...LONG[two], VOWEL.test(c) ? 135 : 85, i); i++; }
    else if (ONE[c]) add(...ONE[c], VOWEL.test(c) ? 92 : 68, i);
    else if (/[a-z]/.test(c)) add(.24, 0, 58, i);
    else if (/\d/.test(c)) { add(.6, 0, 130, i); add(.2, .2, 120, i); }
    else if (/[.!?](?=\s|$)/.test(s.slice(i, i + 2)) && /[.!?]/.test(c)) add(0, 0, 330, i);
    else if (/[,;:]/.test(c)) add(0, 0, 190, i);
    else if (/\s/.test(c)) add(.1, 0, 34, i);
  }
  return { ev, dur: t };
}

function sampleAt(tl, ms) {
  const e = tl.ev; let a = 0, b = e.length - 1;
  if (b < 0 || ms > tl.dur) return [0, 0];
  while (a < b) { const m = (a + b + 1) >> 1; if (e[m].t <= ms) a = m; else b = m - 1; }
  return [e[a].o, e[a].r];
}

// Exacte tijden per letter (ElevenLabs) in plaats van een schatting.
function aligned(text, al) {
  const tl = timeline(text), st = al.character_start_times_seconds, en = al.character_end_times_seconds;
  tl.ev.forEach((e) => { const k = Math.min(e.i, st.length - 1); e.t = st[k] * 1000; });
  tl.dur = en[en.length - 1] * 1000;
  return tl;
}

export class Stem {
  constructor(owl, { tts = null, browser = false } = {}) {
    Object.assign(this, { owl, tts, browser, on: true, q: [], cur: null, ms: 0, pace: 1, n: 0, gen: 0 });
    this.audio = null;
    owl?.onFrame((dt) => this.tick(dt * 1000));
    if (tts) this.bind(tts);
  }
  get busy() { return !!this.cur || this.q.length > 0; }
  bind(tts) {
    this.tts = tts;
    tts.onLine(({ id }) => {
      const k = this.q.findIndex((x) => x.id === id);
      if (k < 0) return;
      if (this.cur && this.heard > 900) this.pace = Math.min(1.6, Math.max(.6, this.pace * .5 + .5 * this.heard / this.cur.tl.dur));
      this.q.splice(0, k); this.begin(this.q.shift(), 'tts');
    });
    tts.onPosition(({ ms }) => { if (this.cur?.via === 'tts') { this.heard = ms; const v = ms / this.pace; if (Math.abs(v - this.ms) > 90) this.ms = v; } });
    tts.onState(({ state, reason }) => { if (state === 'idle' && this.cur?.via === 'tts' && reason !== 'completed') this.halt(); else if (state === 'idle' && this.cur?.via === 'tts') this.cur.ending = true; });
  }
  begin(item, via) { this.cur = item; item.via = via; this.ms = 0; this.heard = 0; this.idle = 0; }
  // Een zin achteraan in de rij zetten.
  add(text) {
    const item = { id: 's' + ++this.n, text, tl: timeline(text) };
    this.q.push(item); this.wait = 0;
    if (this.on && this.tts) this.tts.add([{ text, id: item.id }]).catch(() => { item.mute = true; });
    else if (this.on && this.browser && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text), g = this.gen;
      u.lang = 'nl-NL'; const v = speechSynthesis.getVoices().filter((x) => /^nl/i.test(x.lang)); u.voice = v.find((x) => /natural|google|premium|enhanced/i.test(x.name)) || v[0] || null;
      u.onstart = () => { if (g !== this.gen) return; this.q = this.q.filter((x) => x !== item); this.begin(item, 'browser'); };
      u.onboundary = (e) => { if (this.cur === item) { const k = item.tl.ev.find((x) => x.i >= e.charIndex); if (k) this.ms = k.t; } };
      u.onend = () => { if (this.cur === item) { this.cur = null; } };
      u.onerror = () => { if (this.cur === item) this.cur = null; item.mute = true; };
      speechSynthesis.speak(u);
    } else item.mute = true;
  }
  // Kant-en-klare audio met tijden per letter.
  unlock() { this.audio ||= new Audio(); this.audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; this.audio.play().catch(() => {}); }
  async play(text, b64, al) {
    const item = { text, tl: al ? aligned(text, al) : timeline(text) }, a = (this.audio ||= new Audio());
    a.src = 'data:audio/mpeg;base64,' + b64;
    a.onended = () => { if (this.cur === item) this.cur = null; };
    await a.play(); this.begin(item, 'audio');
  }
  tick(dt) {
    if (!this.cur && this.q.length) {
      // geluid uit of niet beschikbaar: de uil praat dan zonder stem
      this.wait += dt;
      if (this.q[0].mute || this.wait > 9000) this.begin(this.q.shift(), 'stil');
    }
    const c = this.cur;
    if (!c) return this.owl.mouth(0, 0);
    this.ms = c.via === 'audio' ? this.audio.currentTime * 1000 : this.ms + dt / (c.via === 'tts' ? this.pace : 1);
    const [o, r] = sampleAt(c.tl, this.ms + 45);
    this.owl.mouth(o, r);
    if (c.via === 'stil' && this.ms > c.tl.dur) this.cur = null;
    if (c.via === 'tts' && (c.ending || this.ms > c.tl.dur + 6000)) this.cur = null;
    if (c.via === 'browser' && this.ms > c.tl.dur * 1.8 + 3000) this.cur = null;
  }
  halt() {
    this.gen++; this.q = []; this.cur = null;
    this.audio?.pause();
    if (this.browser && 'speechSynthesis' in window) speechSynthesis.cancel();
  }
  stop() { this.halt(); try { this.tts?.stop(); } catch {} }
  set(on) { this.on = on; if (!on) this.stop(); }
}
