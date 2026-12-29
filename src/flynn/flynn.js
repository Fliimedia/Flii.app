// Flynn, het 3D-model van flii.app. Gebruikt door portaal.js (/client) en pagina.js (/chat).
// Bouwen: npm i --no-save three@0.170.0
//   npx esbuild src/flynn/portaal.js --bundle --minify --format=iife --target=es2020 --outfile=public/chat/flynn3d.v6.js
//   npx esbuild src/flynn/pagina.js --bundle --minify --format=iife --target=es2020 --outfile=public/chat/flynn-chat.v5.js
//
// window.Flynn.uil(canvas, { klein })  tekent Flynn en geeft hem terug
//   uil.denk(aan)      kijkt omhoog en wacht
//   uil.zeg(tekst)     beweegt de mond bij een getypt antwoord, zonder geluid
//   uil.stil()         stopt met praten
//   uil.luister(g)     volgt het geluid van een ElevenLabs-gesprek, null = los
// window.Flynn.gesprek(opties)         start een gesprek; tekst: true = typen zonder microfoon
import { createFlynn } from './vogel.js';
import { Stem } from './stem.js';

const GROET = /^Hoi, ik ben Flynn\b.*Waar kan ik je mee helpen\?$/; // eerste zin van de agent, bij typen niet tonen
const AGENT = 'agent_4501mb16axf0efn8wp3rnxmwzvnp';
const klem = (x) => Math.min(1, Math.max(0, x));

export function uil(canvas, { klein = 260 } = {}) {
  const owl = createFlynn(canvas, { vlieg: true });
  let denkt = false, g = null, typ = -1e5, luid = 0, stilte = 9, piek = 0.25, vorig = 0;
  const gemiddeld = (d, a, b) => { let s = 0; const i = Math.floor(a * d.length), j = Math.max(i + 1, Math.floor(b * d.length)); for (let k = i; k < j; k++) s += d[k]; return s / (j - i) / 255; };
  const kader = () => { const k = canvas.clientHeight < klein ? 'bust' : 'full'; canvas.dataset.kader = k; owl.frame(k); };
  new ResizeObserver(kader).observe(canvas);

  const stem = new Stem({ mouth: (o, r) => { if (!g) owl.mouth(o, r); }, onFrame: (f) => owl.onFrame(f) });
  stem.set(false);
  owl.onFrame((dt) => {
    if (g) {
      // Echte stem: volume opent de snavel, de klankkleur bepaalt rond of breed.
      let v = 0, rond = 0;
      try {
        v = g.getOutputVolume();
        const d = g.getOutputByteFrequencyData();
        if (d && d.length) { const laag = gemiddeld(d, 0, .06), midden = gemiddeld(d, .1, .3); rond = klem((laag - midden * 1.15) * 2.4); }
      } catch { /* gesprek net gesloten */ }
      piek = Math.max(v, piek - dt * 0.05, 0.12); luid = klem(v + 3 * Math.min(1, 1 / (60 * dt)) * (v - vorig)) / piek; vorig = v; // scherper: de meting loopt zelf wat achter
      stilte = v > 0.015 ? 0 : stilte + dt;
      const open = stilte > .12 ? 0 : klem((luid - .55) * 1.5);
      owl.mouth(open, open > .1 ? rond : 0);
    }
    owl.mode = g ? (stilte < .45 ? 'speak' : 'hear') : stem.cur ? 'speak' : denkt ? 'think' : performance.now() - typ < 2500 ? 'listen' : 'idle';
  });
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    owl.look((e.clientX - r.left - r.width / 2) / (innerWidth * .45), -(e.clientY - r.top - r.height * .35) / (innerHeight * .5));
  }, { passive: true });
  return {
    owl, stem,
    denk(aan) { denkt = aan; if (aan) stem.stop(); },
    typt() { typ = performance.now(); },
    zeg(tekst) {
      denkt = false; stem.stop();
      const kaal = tekst.replace(/[*_`#>]/g, '').replace(/^\s*-\s+/gm, '');
      for (const z of kaal.match(/[^.!?\n]+(?:[.!?](?!\s)[^.!?\n]*)*[.!?]*/g) || []) if (z.trim()) stem.add(z.trim());
    },
    stil() { denkt = false; stem.stop(); },
    luister(gesprek) { g = gesprek; denkt = false; stilte = 9; stem.stop(); if (!g) owl.mouth(0, 0); },
  };
}

let lib = null;
const laad = () => lib || (lib = new Promise((ok, nee) => {
  if (window.ElevenLabsClient) return ok(window.ElevenLabsClient);
  const s = document.createElement('script'); s.src = '/chat/el-client.v1450.js';
  s.onload = () => ok(window.ElevenLabsClient); s.onerror = () => { lib = null; nee(new Error('script')); };
  document.head.append(s);
}));

// Zelfde afspraken als /chat: eerst de microfoon, dan webrtc, anders websocket.
export async function gesprek({ tekst: typen = false, eerder = '', onTekst = () => {}, onStaat = () => {}, onEinde = () => {} }) {
  if (!typen) {
    if (!navigator.mediaDevices) throw new DOMException('', 'NotFoundError');
    (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop());
  }
  const L = await laad();
  let klaar = false, sessie = null, wacht = null;
  const einde = () => { if (!klaar) { klaar = true; wacht?.nee(new Error('gesprek gesloten')); onEinde(); } };
  const opties = {
    agentId: AGENT, textOnly: typen, connectionType: typen ? 'websocket' : 'webrtc',
    onMessage(m) {
      const tekst = (m.message || '').trim().replace(/\s+apenstaartje\s+flii\s+punt\s+nl/gi, '@flii.nl');
      const wie = m.source === 'ai' || m.role === 'agent' ? 'assistant' : 'user';
      if (!/[a-z0-9]/i.test(tekst) || (typen && (wie === 'user' || GROET.test(tekst)))) return;
      if (wie === 'assistant') wacht?.ok(tekst);
      onTekst(wie, tekst);
    },
    onModeChange(m) { onStaat(m.mode === 'speaking' ? 'praat' : 'luistert'); },
    onDisconnect: () => { if (sessie) einde(); },
    onError: (e) => console.error('flynn', e),
  };
  try { sessie = await L.Conversation.startSession(opties); }
  catch (e) { if (typen) throw e; opties.connectionType = 'websocket'; sessie = await L.Conversation.startSession(opties); }
  if (eerder) sessie.sendContextualUpdate('Eerder in dit gesprek:\n' + eerder);
  addEventListener('pagehide', () => sessie.endSession());
  return { sessie, stuur: (t) => sessie.sendUserMessage(t),
    vraag: (t) => new Promise((ok, nee) => { // wacht op het eerstvolgende antwoord
      const tijd = setTimeout(() => wacht?.nee(new Error('te laat')), 30000), af = (f) => (x) => { clearTimeout(tijd); wacht = null; f(x); };
      wacht = { ok: af(ok), nee: af(nee) }; sessie.sendUserMessage(t);
    }),
    stop: () => { einde(); return Promise.resolve(sessie.endSession()).catch(() => {}); } };
}
