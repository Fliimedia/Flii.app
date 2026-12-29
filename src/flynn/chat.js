// Chatinterface van flii.app/chat: Flynn, het gesprek en het invoerveld.
import { uil } from './flynn.js';
import { Stem } from './stem.js';

const css = `
:host{all:initial;color-scheme:light}
*{box-sizing:border-box;min-width:0}
.w{--bg:#f3f1eb;--ink:#1a1917;--dim:#6b6860;--line:rgba(26,25,23,.14);--user:#e6e2d8;--hov:rgba(26,25,23,.07);--red:#e7255a;
  --serif:ui-serif,"Iowan Old Style",Charter,Georgia,"Times New Roman",serif;
  font:16px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
[hidden]{display:none!important}
canvas{display:block;width:100%;pointer-events:none}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0;margin:0}
button:focus-visible,textarea:focus-visible{outline:2px solid var(--red);outline-offset:2px}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block}
h1{font:400 clamp(28px,4.6vw,40px)/1.15 var(--serif);letter-spacing:-.015em;margin:0;text-align:center;text-wrap:balance}
.i{width:40px;height:40px;flex:none;border-radius:10px;display:grid;place-items:center;color:var(--dim);transition:background .15s,color .15s}
.i:hover{background:var(--hov);color:var(--ink)}

/* gesprek */
.log{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(26,25,23,.2) transparent;position:relative}
.t{display:flex;flex-direction:column;padding-bottom:22px}
.ik{align-self:flex-end;max-width:85%;display:flex;flex-direction:column;align-items:flex-end}
.ik p{margin:0;background:var(--user);padding:10px 16px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.ik.wijzig{align-self:stretch;max-width:none;align-items:stretch}
.ik textarea{font:inherit;color:inherit;width:100%;resize:none;border:1px solid var(--line);border-radius:14px;background:#fff;padding:12px 16px;min-height:84px}.ik textarea:focus-visible{outline:0;border-color:rgba(26,25,23,.45)}
.rij{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
.k{height:40px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:#fff;font-size:15px}.k:hover{background:#faf9f6}
.k.vol{background:var(--ink);color:#fff;border-color:var(--ink)}.k.vol:hover{background:#35332f}
.uil{font:17px/1.65 var(--serif);white-space:pre-wrap;overflow-wrap:anywhere;padding-top:6px}
.uil .n{animation:in .35s ease-out}@keyframes in{from{opacity:0}}
.act{display:flex;gap:0;margin:4px 0 0 -10px;opacity:0;transition:opacity .15s}
.ik .act{margin:2px -4px -10px 0}
.act .i{width:36px;height:36px}.act svg{width:17px;height:17px}
.t:hover .act,.t:focus-within .act,.t:last-child .uil~.act{opacity:1}
@media(hover:none){.act{opacity:1}}
.denk{display:flex;align-items:center;gap:11px;padding-top:14px;font-size:15px}
.denk i{width:11px;height:11px;border-radius:50%;background:var(--red);animation:pul 1.25s ease-in-out infinite}
@keyframes pul{0%,100%{transform:scale(.62)}50%{transform:scale(1.08)}}
.denk span{background:linear-gradient(90deg,#8b877d 35%,#1a1917 50%,#8b877d 65%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:glans 1.9s linear infinite}
@keyframes glans{from{background-position:130% 0}to{background-position:-30% 0}}
.fout{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;border:1px solid rgba(217,33,26,.35);background:#fff;border-radius:14px;padding:10px 10px 10px 16px;font-size:15px}
.fout span{flex:1 1 180px}

/* invoer */
.voet{position:relative}
form{margin:0;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:0 4px 20px rgba(26,25,23,.05);transition:border-color .15s,box-shadow .15s;cursor:text}
form:hover{border-color:rgba(26,25,23,.24)}form:focus-within{border-color:rgba(26,25,23,.3);box-shadow:0 4px 24px rgba(26,25,23,.09)}
form textarea{display:block;width:100%;font:inherit;color:inherit;border:0;outline:0!important;background:none;resize:none;padding:16px 18px 4px;height:46px;max-height:200px;overflow-y:auto}
form textarea::placeholder{color:#77736a;opacity:1}
.balk{display:flex;align-items:center;gap:2px;padding:6px 8px 8px}.balk b{flex:1}
.pr{height:40px;padding:0 15px 0 11px;border-radius:10px;border:1px solid var(--line);display:flex;align-items:center;gap:7px;font-size:15px;font-weight:600;transition:background .15s}.pr:hover{background:#faf9f6}.pr svg{width:18px;height:18px}
.pr.aan{background:var(--ink);border-color:var(--ink);color:#fff;padding:0 15px}.pr.aan:hover{background:#35332f}
.stand{font-size:15px;color:var(--dim);padding:0 8px;display:flex;align-items:center;gap:9px}.stand:not(:empty)::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--red);animation:pul 1.25s ease-in-out infinite}
.uil+.uil{padding-top:10px}.uil a{color:inherit;text-underline-offset:3px}
.thuis{position:absolute;top:14px;right:18px;z-index:4;font:800 20px 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.03em;color:var(--ink);text-decoration:none;padding:6px 2px}.thuis span{color:var(--red)}
@media(max-width:420px){.pr:not(.aan) span{display:none}.pr:not(.aan){width:40px;padding:0;justify-content:center}}
.go{background:var(--red);color:#fff;margin-left:4px}.go:hover{background:#c81848;color:#fff}
.go:disabled{background:rgba(231,37,90,.34);color:#fff;cursor:default}
.go.stop{background:var(--ink)}.go.stop svg{fill:currentColor;width:16px;height:16px}
.leeg small{margin-top:14px}.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:14px}
.chips button{height:40px;padding:0 15px;border:1px solid var(--line);border-radius:10px;font-size:15px;color:#45423b;transition:background .15s}.chips button:hover{background:#fff;color:var(--ink)}
small{display:block;text-wrap:balance;text-align:center;font-size:13px;color:var(--dim);margin-top:8px}
.neer{position:absolute;left:50%;top:-52px;margin-left:-20px;background:#fff;border:1px solid var(--line);border-radius:50%;box-shadow:0 2px 10px rgba(26,25,23,.1);z-index:3}.neer:hover{background:#faf9f6}

/* volledig scherm */
.pagina{height:100dvh;background:var(--bg);position:relative;overflow:hidden}
.pagina .kop{position:absolute;top:10px;left:10px;z-index:4}
.pagina.leeg{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:56px 16px 16px}
.pagina.leeg canvas{height:min(50dvh,470px);min-height:150px;flex-shrink:1;margin:6px 0 -24px;position:relative;z-index:2}
.pagina.leeg .voet{width:min(100%,672px)}
.pagina.leeg .log,.pagina.leeg .kop{display:none}
.pagina.praat h1,.praat .chips{display:none}.pagina.praat{padding-bottom:env(safe-area-inset-bottom)}
.pagina.praat{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr)}
.pagina.praat canvas{height:clamp(130px,25dvh,230px);-webkit-mask:linear-gradient(#000 82%,transparent);mask:linear-gradient(#000 82%,transparent)}
.pagina.praat .log{padding:18px max(16px,calc((100% - 672px)/2)) 0}
.pagina.praat .voet{width:min(100% - 24px,696px);margin:0 auto;padding-bottom:10px}
@media(min-width:1000px){
  .pagina.praat{grid-template:minmax(0,1fr) auto/minmax(280px,38%) minmax(0,1fr)}
  .pagina.praat canvas{grid-area:1/1/3/2;align-self:end;height:min(74dvh,640px);-webkit-mask:none;mask:none}
  .pagina.praat .log{grid-area:1/2;padding:36px max(20px,calc(100% - 692px)) 0 20px}
  .pagina.praat .voet{grid-area:2/2;width:min(100% - 40px,672px);margin:0 20px}
}

@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.denk span{color:var(--dim);background:none}}`;

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic = {
  go: svg('<path d="M12 19V5M5.500 11.500 12 5l6.500 6.500"/>'), stop: svg('<rect x="5" y="5" width="14" height="14" rx="2.500"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'), nieuw: svg('<path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5M18.500 3.500a1.900 1.900 0 0 1 2.700 2.700L13 14.400 9.500 15l.6-3.500z"/>'),
  kopie: svg('<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 8.500V6.500A2.500 2.500 0 0 0 13 4H6.500A2.500 2.500 0 0 0 4 6.500V13a2.500 2.500 0 0 0 2.500 2.500h2"/>'),
  ok: svg('<path d="M5 12.500 10 17.500 19.500 7"/>'), weer: svg('<path d="M20 11.500A8 8 0 1 0 18 17.300M20 5.500v6h-6"/>'),
  pen: svg('<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3.500 3.500L8.500 19z"/>'), neer: svg('<path d="M12 5v14M5.500 12.500 12 19l6.500-6.500"/>'),
};
const knop = (naam, cls, label) => `<button type="button" class="${cls}" aria-label="${label}" title="${label}">${ic[naam]}</button>`;

// vraag(geschiedenis, opTekst, signal) => { text }; praat(geschiedenis, { onTekst, onStaat, onEinde }) => gesprek
export function mount(host, { vraag, groet, voorbeelden = [], log = [], opLog, onder: voettekst, praat, stopt = () => {} }) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  const kop = `<div class="kop">${knop('nieuw', 'i nieuw', 'Nieuw gesprek')}<b></b></div>`;
  const midden = `<div class="log" role="log" aria-label="Gesprek" tabindex="-1"></div>
    <div class="voet">${knop('neer', 'i neer', 'Naar beneden')}<form><textarea id="vraag" rows="1" aria-label="Je vraag" placeholder="Stel een vraag" maxlength="1500" enterkeyhint="send"></textarea>
    <div class="balk"><span class="stand" role="status"></span><b></b><button type="button" class="k demp" aria-pressed="false" hidden>Demp</button><button type="button" class="pr">${ic.mic}<span>Praat</span></button><button class="i go"></button></div></form>
    <div class="chips"></div><small></small></div>`;
  root.innerHTML = `<style>${css}</style><div class="w pagina">${kop}<a class="thuis" href="https://flii.nl" aria-label="Naar flii.nl">flii<span>.</span></a><h1></h1><canvas role="img" aria-label="Flynn"></canvas>${midden}</div>`;
  const $ = (s) => root.querySelector(s), w = $('.w'), cv = $('canvas'), list = $('.log'), inp = $('form textarea'), go = $('.go'), pr = $('.pr'), demp = $('.demp'), stand = $('.stand'), neer = $('.neer');
  const maak = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  $('h1').textContent = groet; $('small').textContent = voettekst;
  for (const v of voorbeelden) { const b = maak('button'); b.type = 'button'; b.textContent = v; b.onclick = () => stuur(v); $('.chips').append(b); }

  let flynn = null;
  try { flynn = uil(cv, { klein: 300 }); } catch (e) { console.warn('Geen WebGL', e); cv.style.display = 'none'; }
  const stem = flynn ? flynn.stem : new Stem({ mouth() {}, onFrame(f) { setInterval(() => f(.05), 50); } });
  stem.set(false);

  /* houding */
  let run = null, live = null, liveNr = 0;
  const staat = () => { const leeg = !log.length && !run; w.classList.toggle('leeg', leeg); w.classList.toggle('praat', !leeg); };

  /* invoer */
  function knopstand() {
    const stop = !!run;
    if (go.classList.contains('stop') !== stop || !go.innerHTML) { go.classList.toggle('stop', stop); go.innerHTML = stop ? ic.stop : ic.go; go.title = stop ? 'Stoppen' : 'Versturen'; go.setAttribute('aria-label', go.title); }
    go.disabled = !stop && !inp.value.trim();
  }
  const groei = () => { inp.style.height = 'auto'; inp.style.height = Math.max(46, Math.min(200, inp.scrollHeight)) + 'px'; knopstand(); };
  inp.oninput = () => { flynn?.typt(); groei(); };
  const enter = (doe) => (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doe(); } };
  inp.onkeydown = enter(() => { if (!run && inp.value.trim()) stuur(inp.value); });
  $('form').onsubmit = (e) => { e.preventDefault(); if (run) stop(); else if (inp.value.trim()) stuur(inp.value); };
  $('form').onclick = (e) => { if (!e.target.closest('button')) inp.focus(); };

  /* praten met Flynn */
  function liveUit() {
    liveNr++; const x = live; live = null; flynn?.luister(null); if (x?.stop) x.stop();
    pr.classList.remove('aan'); pr.innerHTML = ic.mic + '<span>Praat</span>'; stand.textContent = ''; demp.hidden = true;
  }
  pr.onclick = async () => {
    if (live) return liveUit();
    stop(); stopt();
    const nr = ++liveNr; let gedempt = false; live = {};
    pr.classList.add('aan'); pr.innerHTML = '<span>Stop</span>'; stand.textContent = 'Verbinden';
    list.querySelectorAll('.melding').forEach((x) => x.remove());
    const zeg = (y) => { stand.textContent = y === 'praat' ? 'Flynn praat' : gedempt ? 'Microfoon uit' : 'Flynn luistert'; };
    try {
      const x = await praat(log, {
        onTekst(wie, tekst) {
          if (nr !== liveNr) return;
          const z = log[log.length - 1]; if (z && z.role === wie && z.content === tekst) return;
          log.push({ role: wie, content: tekst }); voegtoe(log.length - 1); staat();
          list.scrollTo({ top: list.scrollHeight, behavior: rust ? 'auto' : 'smooth' }); opLog?.(log);
        },
        onStaat(y) { if (nr === liveNr) zeg(y); },
        onEinde() { if (nr === liveNr) liveUit(); },
      });
      if (nr !== liveNr) return x.stop();
      live = x; flynn?.luister(x.sessie); if (stand.textContent === 'Verbinden') zeg('luistert');
      demp.hidden = false; demp.textContent = 'Demp'; demp.setAttribute('aria-pressed', 'false');
      demp.onclick = () => { gedempt = !gedempt; x.sessie.setMicMuted(gedempt); demp.textContent = gedempt ? 'Demp uit' : 'Demp'; demp.setAttribute('aria-pressed', String(gedempt)); zeg('luistert'); };
    } catch (e) {
      console.error('flynn', e); if (nr !== liveNr) return; liveUit();
      const f = maak('div', 'fout melding', '<span role="alert"></span>');
      f.firstChild.textContent = e?.name === 'NotAllowedError' ? 'Geef je browser toestemming voor de microfoon om met Flynn te praten. Typen kan ook.' : e?.name === 'NotFoundError' ? 'Er is geen microfoon gevonden. Typen kan wel.' : 'Het lukt nu niet om met Flynn te praten. Typen kan wel.';
      $('.voet').insertBefore(f, $('form')); f.style.marginBottom = '10px'; setTimeout(() => f.remove(), 9000);
    }
  };

  /* scrollen */
  const onder = () => list.scrollHeight - list.scrollTop - list.clientHeight < 60;
  const pijl = () => { neer.hidden = onder() || w.classList.contains('leeg'); };
  list.addEventListener('scroll', pijl, { passive: true });
  neer.onclick = () => list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  const rust = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* gesprek tekenen */
  const vulTekst = (d, tekst) => { // e-mailadres klikbaar, de rest blijft gewone tekst
    d.replaceChildren(...tekst.split(/([\w.]+@flii\.nl)/).map((x) => { if (!/^[\w.]+@flii\.nl$/.test(x)) return x; const a = document.createElement('a'); a.href = 'mailto:' + x; a.textContent = x; return a; }));
  };
  function voegtoe(i) {
    const m = log[i];
    for (const x of list.children) x.style.minHeight = '';
    if (m.role === 'user') return beurt(i);
    let t = list.lastElementChild; if (!t) { t = maak('div', 't'); list.append(t); }
    t.querySelector('.uil~.act')?.remove();
    const d = maak('div', 'uil'); vulTekst(d, m.content); t.append(d);
    acties(t, log[i - 1]?.role === 'user' ? i - 1 : -1, m.content);
  }
  function beurt(i) { // vraag op plek i in het logboek
    const t = maak('div', 't'), u = maak('div', 'ik', '<p></p>'); u.firstChild.textContent = log[i].content;
    const a = maak('div', 'act', knop('kopie', 'i kopie', 'Kopiëren') + knop('pen', 'i pen', 'Bewerken')); u.append(a); t.append(u);
    kopieer(a.querySelector('.kopie'), () => log[i].content);
    a.querySelector('.pen').onclick = () => {
      if (run) return;
      const oud = [...u.childNodes], v = maak('textarea'), r = maak('div', 'rij', '<button type="button" class="k">Annuleren</button><button type="button" class="k vol">Versturen</button>');
      v.value = log[i].content; v.setAttribute('aria-label', 'Vraag bewerken'); v.maxLength = 1500;
      const weg = () => { u.classList.remove('wijzig'); u.replaceChildren(...oud); }, ok = () => { const n = v.value.trim(); if (n && !run) { if (live) liveUit(); log.length = i; teken(); stuur(n, true); } };
      u.classList.add('wijzig'); u.replaceChildren(v, r); v.focus();
      r.firstChild.onclick = weg; r.lastChild.onclick = ok; v.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); weg(); } else enter(ok)(e); };
    };
    list.append(t); return t;
  }
  function kopieer(b, tekst) {
    b.onclick = async () => { try { await navigator.clipboard.writeText(tekst()); b.innerHTML = ic.ok; setTimeout(() => { b.innerHTML = ic.kopie; }, 1500); } catch {} };
  }
  function acties(t, i, tekst) {
    const a = maak('div', 'act', knop('kopie', 'i kopie', 'Kopiëren') + (i < 0 ? '' : knop('weer', 'i weer', 'Opnieuw proberen')));
    kopieer(a.querySelector('.kopie'), () => tekst);
    if (i >= 0) a.querySelector('.weer').onclick = () => { if (run) return; if (live) liveUit(); const q = log[i].content; log.length = i; teken(); stuur(q, true); };
    t.append(a);
  }
  function teken() {
    list.replaceChildren();
    log.forEach((m, i) => voegtoe(i));
    staat(); list.scrollTop = list.scrollHeight; pijl();
  }

  /* zinnen voor de stem: 'flii.app' telt niet als einde van een zin */
  const zin = /[^.!?\n]*(?:[.!?](?!\s)[^.!?\n]*)*(?:[.!?]+(?=\s)|\n)/y;
  function zinnen(t, van = 0, klaar = true) {
    const uit = []; let m; zin.lastIndex = van;
    while ((m = zin.exec(t)) && m[0]) { if (m[0].trim()) uit.push(m[0].trim()); van = zin.lastIndex; }
    if (klaar && t.slice(van).trim()) { uit.push(t.slice(van).trim()); van = t.length; }
    uit.tot = van; return uit;
  }

  function stop() { stem.stop(); run?.stop(); knopstand(); }

  async function stuur(q, opnieuw = false) {
    q = q.trim(); if (!q || run) return;
    if (!opnieuw) inp.value = '';
    if (live) { // in een gesproken gesprek antwoordt Flynn hardop
      if (!live.stuur) { inp.value = q; return; }
      log.push({ role: 'user', content: q }); voegtoe(log.length - 1); staat(); groei(); live.stuur(q);
      list.scrollTo({ top: list.scrollHeight }); return;
    }
    stem.stop();
    const ac = new AbortController(), i = log.length, mijn = run = { stop() { ac.abort(); this.af?.(); } };
    log.push({ role: 'user', content: q }); flynn?.denk(true); staat(); groei();
    const t = beurt(i), d = maak('div', 'uil'), denk = maak('div', 'denk', '<i></i><span>Even nadenken</span>');
    t.append(denk); list.setAttribute('aria-busy', 'true');
    // nieuwe vraag schuift naar boven, antwoord groeit eronder
    t.style.minHeight = list.clientHeight - 8 + 'px';
    list.scrollTo({ top: t.offsetTop - 14, behavior: rust || i === 0 ? 'auto' : 'smooth' });

    // tekst vloeiend laten binnenkomen, ook als het antwoord in een keer arriveert
    let doel = '', n = 0, klaar = false, gezegd = 0, bezigTekst = null;
    const typ = new Promise((af) => {
      mijn.af = af; let last = performance.now(), tegoed = 0;
      const stap = () => {
        if (run !== mijn || ac.signal.aborted) return af();
        const nu = performance.now(); tegoed += (nu - last) * Math.max(.09, (doel.length - n) / 700); last = nu;
        if (n < doel.length && tegoed >= 1) {
          let tot = Math.min(doel.length, n + Math.floor(tegoed)); tegoed = 0;
          const sp = doel.indexOf(' ', tot); tot = sp < 0 ? doel.length : sp + 1; // hele woorden
          if (denk.isConnected) denk.replaceWith(d);
          const s = maak('span', 'n'); s.textContent = doel.slice(n, tot); d.append(s); n = tot; pijl();
        }
        if (klaar && n >= doel.length) return af();
        setTimeout(stap, 24);
      };
      stap();
    });
    const zeg = (tekst, eind) => { const z = zinnen(tekst, gezegd, eind); gezegd = z.tot; z.forEach((x) => stem.add(x)); };
    let fout = null;
    try {
      const r = await vraag(log.slice(-12), (x) => { if (ac.signal.aborted) return; doel = x; zeg(x, false); }, ac.signal);
      if (!ac.signal.aborted) {
        doel = r.text || doel; if (!doel.trim()) throw new Error('leeg antwoord');
        flynn?.denk(false); zeg(doel, true);
      }
    } catch (e) { if (!ac.signal.aborted) { fout = e; console.warn(e); } }
    klaar = true; if (fout) mijn.af(); else await typ;
    if (run !== mijn) return;
    const tekst = (ac.signal.aborted ? doel.slice(0, n) : doel).trim();
    run = null; flynn?.denk(false); list.removeAttribute('aria-busy'); denk.remove();
    if (fout) {
      stem.stop(); log.length = i; d.remove();
      const f = maak('div', 'fout', '<span role="alert"></span><button type="button" class="k">Opnieuw proberen</button>');
      f.firstChild.textContent = fout?.code === 'rate_limited' ? 'Er zijn nu te veel vragen tegelijk. Wacht even en probeer het opnieuw.' : 'Het antwoord kwam niet door.';
      t.querySelector('.ik .act').remove(); f.lastChild.onclick = () => { if (!run) { t.remove(); stuur(q, true); } }; t.append(f);
    } else {
      if (tekst) { log.push({ role: 'assistant', content: tekst }); vulTekst(d, tekst); } else { log.push({ role: 'assistant', content: 'Gestopt.' }); d.textContent = 'Gestopt.'; }
      t.append(d); acties(t, i, d.textContent);
    }
    knopstand(); pijl(); opLog?.(log);
  }

  $('.nieuw').onclick = () => { const r = run; run = null; r?.stop(); if (live) liveUit(); stopt(); flynn?.denk(false); list.removeAttribute('aria-busy'); stem.stop(); log.length = 0; teken(); knopstand(); inp.focus(); opLog?.(log); };

  { root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (live) liveUit(); stop(); } }); if (matchMedia('(hover:hover)').matches) inp.focus(); }

  teken(); knopstand();
  return { flynn, log, inp };
}
