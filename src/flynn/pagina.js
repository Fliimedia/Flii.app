// flii.app/chat
import { mount } from './chat.js';
import { gesprek } from './flynn.js';

const alsTekst = (l) => l.map((m) => (m.role === 'user' ? 'Bezoeker: ' : 'Flynn: ') + m.content).join('\n');
let sessie = null, bekend = '';
const sluit = () => { const x = sessie; sessie = null; x?.stop(); };
const sleutel = (l) => JSON.stringify(l.slice(-8));

mount(document.getElementById('chat'), {
  groet: 'Hoi, ik ben Flynn. Waar kan ik je mee helpen?',
  voorbeelden: ['Wat doet Flii Media?', 'Past mijn vraag bij jullie?', 'Wie werken er bij Flii?'],
  onder: 'Flynn is een AI en spreekt met een kopie van Stens stem. Gesprekken bewaren we 30 dagen als tekst.',
  stopt: sluit,
  async vraag(log, opTekst, signal) {
    const eerder = log.slice(0, -1), q = log[log.length - 1].content;
    // Na bewerken, opnieuw proberen of stoppen klopt het geheugen van de sessie niet meer.
    if (sessie && bekend !== sleutel(eerder)) sluit();
    if (!sessie) { const x = await gesprek({ tekst: true, eerder: alsTekst(eerder), onEinde: () => { if (sessie === x) sessie = null; } }); if (signal.aborted) { x.stop(); throw new Error('gestopt'); } sessie = x; }
    signal.addEventListener('abort', sluit, { once: true });
    try {
      const text = await sessie.vraag(q);
      bekend = sleutel([...eerder, { role: 'user', content: q }, { role: 'assistant', content: text }]);
      return { text };
    } catch (e) { sluit(); throw e; } finally { signal.removeEventListener('abort', sluit); }
  },
  praat: (log, on) => gesprek({ eerder: alsTekst(log.slice(-12)), ...on }),
});
