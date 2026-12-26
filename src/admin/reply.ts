// Odpověď zákazníkovi: formulář se šablonami a živým náhledem.
// Náhled i odeslaný e-mail skládá stejná funkce replyEmail (api/_email.js), takže se nemohou rozejít.
import { REPLIES, replyEmail } from '../../api/_email.js';
import { live, save, sendReply, type Row } from './store';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const SIGN_KEY = 'at-admin-podpis';
const uuid = () => crypto.randomUUID?.() ?? '';
type Kind = 'bookings' | 'inquiries';
type Tpl = { label: string; title: string; subject: string; text: string; term?: string; quote?: boolean; car?: boolean; map?: boolean };
const T = REPLIES as Record<string, Tpl>;

// Stav, na který se záznam po odeslání přepne: [hodnota, popis zaškrtávátka]
function nextStatus(kind: Kind, tpl: string): [string, string] | null {
  if (kind === 'inquiries') return tpl === 'hotovo' ? ['hotovo', 'Po odeslání označit poptávku jako hotovou'] : ['odpovezeno', 'Po odeslání označit poptávku jako zodpovězenou'];
  if (tpl === 'potvrzeni') return ['potvrzena', 'Po odeslání označit rezervaci jako potvrzenou'];
  if (tpl === 'hotovo') return ['hotovo', 'Po odeslání označit rezervaci jako hotovou'];
  return null;
}

export function composeReply(root: HTMLElement, kind: Kind, row: Row, ui: { toast: (m: string, bad?: boolean) => void; confirm: (m: string, yes: string) => Promise<boolean>; done: () => void }) {
  const car = [row.brand, row.model, row.year].filter(Boolean).join(' ');
  const motor = [row.engine, row.km && `${row.km} km`].filter(Boolean).join(', ');
  const vehicle: [string, string][] = ([
    ['Služba', (row.services || []).join(', ')], ['Vůz', car], ['Motor', motor],
    ['Převodovka', row.gearbox && row.gearbox !== 'Nevím' ? row.gearbox : ''],
  ] as [string, string][]).filter((r) => r[1]);
  const time = /^(\d{1,2}):(\d{2})$/.exec(row.time_window || '');
  let tpl = kind === 'bookings' && row.status === 'nova' ? 'potvrzeni' : 'vlastni';
  let items: [string, string][] = [[(row.services || [])[0] || '', '']];
  let key = uuid(), dirty = false;
  let sign = 'Tým A.T. AUTOSERVIS';
  try { sign = localStorage.getItem(SIGN_KEY) || sign; } catch {}

  root.innerHTML = `
    <div class="vh"><div><h1>Odpovědět zákazníkovi</h1><p>${kind === 'bookings' ? 'Rezervace' : 'Poptávka'}: ${esc([row.name, car, (row.services || []).join(', ')].filter(Boolean).join(', '))}</p></div>
      <button class="b" type="button" id="rp-back">Zpět na ${kind === 'bookings' ? 'rezervace' : 'poptávky'}</button></div>
    <div class="rp">
      <form class="card rp-form" id="rp-form">
        <div class="rp-lab" role="group" aria-label="Šablona odpovědi"><span>Co chcete zákazníkovi napsat</span>
          <div class="rp-tpl">${Object.entries(T).map(([k, t]) => `<button class="b" type="button" data-tpl="${k}">${t.label}</button>`).join('')}</div></div>
        <label>Komu <input type="email" name="to" required value="${esc(row.email || '')}" placeholder="Zákazník e-mail nevyplnil, doplňte ho"></label>
        <label>Předmět <input name="subject" required maxlength="200"></label>
        <div class="f2" id="rp-term"><label>Den <input type="date" name="date" value="${esc(row.confirmed_date || row.date || '')}"></label><label>Čas příjezdu <input type="time" name="time" value="${time ? `${time[1].padStart(2, '0')}:${time[2]}` : ''}"></label></div>
        <div class="rp-lab" id="rp-quote"><span>Položky nabídky (Kč bez DPH)</span><div id="rp-items"></div><button class="b-link" type="button" id="rp-add" style="justify-self:start">Přidat položku</button></div>
        <label>Text zprávy <textarea name="text" required maxlength="10000"></textarea></label>
        <label>Podpis <input name="sign" maxlength="120" value="${esc(sign)}"></label>
        <div class="rp-lab">
          <label class="inline"><input type="checkbox" name="car"> Přidat souhrn vozu a služby</label>
          <label class="inline"><input type="checkbox" name="map"> Přidat adresu dílny a navigaci</label>
          <label class="inline" id="rp-mark"><input type="checkbox" name="mark" checked> <span></span></label>
        </div>
        <div class="dlg-acts"><button class="b" type="button" id="rp-reset">Obnovit šablonu</button><button class="b b-red" type="submit">Odeslat e-mail</button></div>
      </form>
      <section class="rp-prev" aria-label="Náhled e-mailu">
        <div class="rp-bar"><h2>Náhled e-mailu</h2><div class="rp-sw"><button class="b b-sm" type="button" data-w="" aria-pressed="true">Počítač</button><button class="b b-sm" type="button" data-w="m" aria-pressed="false">Mobil</button></div></div>
        <div class="rp-head"><strong id="rp-hs"></strong><span id="rp-ht"></span></div>
        <iframe title="Náhled e-mailu" sandbox="allow-same-origin" height="700"></iframe>
      </section>
    </div>`;
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as E;
  const form = $<HTMLFormElement>('#rp-form'), frame = $<HTMLIFrameElement>('iframe');
  const el = (n: string) => form.elements.namedItem(n) as HTMLInputElement;

  const data = () => ({ template: tpl, text: el('text').value, sign: el('sign').value, date: el('date').value, time: el('time').value, items, vehicle, car: el('car').checked, map: el('map').checked });
  const fit = () => { const d = frame.contentDocument; if (d?.body) { frame.style.height = 'auto'; frame.style.height = `${d.body.scrollHeight}px`; } };
  frame.onload = fit;
  function draw() {
    const t = T[tpl], next = nextStatus(kind, tpl);
    $('#rp-term').hidden = !t.term; $('#rp-quote').hidden = !t.quote; $('#rp-mark').hidden = !next;
    if (next) $('#rp-mark span').textContent = next[1];
    el('date').required = !!t.term;
    root.querySelectorAll<HTMLElement>('[data-tpl]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tpl === tpl)));
    $('#rp-hs').textContent = el('subject').value;
    $('#rp-ht').textContent = `Od: A.T. AUTOSERVIS, info@atautoservis.cz · Komu: ${el('to').value || 'doplňte e-mail'}`;
    frame.srcdoc = replyEmail({ ...data(), logo: new URL('/img/ui/logo-email.png', location.href).href } as any).html;
  }
  function drawItems() {
    $('#rp-items').innerHTML = items.map((i, n) => `<div class="rp-item"><input data-n="${n}" data-k="0" aria-label="Položka ${n + 1}" placeholder="Název" value="${esc(i[0])}"><input data-n="${n}" data-k="1" inputmode="decimal" aria-label="Cena položky ${n + 1}" placeholder="Cena" value="${esc(i[1])}"><button class="b b-sm" type="button" data-del="${n}" aria-label="Odebrat položku ${n + 1}">×</button></div>`).join('');
  }
  function load(k: string) {
    tpl = k; const t = T[k]; dirty = false; key = uuid();
    el('subject').value = t.subject; el('text').value = t.text; el('car').checked = !!t.car; el('map').checked = !!t.map; el('mark').checked = true;
    draw();
  }

  form.oninput = (e) => {
    const i = e.target as HTMLInputElement;
    if (i.dataset.n) items[+i.dataset.n][+i.dataset.k!] = i.value;
    dirty = true; key = uuid(); draw();
  };
  // Přepnutí šablony nesmí bez varování smazat rozepsaný text.
  const change = async (k: string) => { if (dirty && el('text').value !== T[tpl].text && !(await ui.confirm('Rozepsaný text se nahradí šablonou. Pokračovat?', 'Ano, nahradit'))) return; load(k); };
  root.querySelectorAll<HTMLElement>('[data-tpl]').forEach((b) => (b.onclick = () => change(b.dataset.tpl!)));
  $('#rp-reset').onclick = () => change(tpl);
  $('#rp-items').onclick = (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-del]'); if (b) { items.splice(+b.dataset.del!, 1); key = uuid(); drawItems(); draw(); } };
  $('#rp-add').onclick = () => { items.push(['', '']); drawItems(); $<HTMLInputElement>(`[data-n="${items.length - 1}"]`).focus(); };
  root.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => (b.onclick = () => {
    frame.className = b.dataset.w!; root.querySelectorAll('[data-w]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); fit();
  }));
  $('#rp-back').onclick = async () => { if (dirty && !(await ui.confirm('Zahodit rozepsanou odpověď?', 'Ano, zahodit'))) return; ui.done(); };

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (T[tpl].quote && !items.some((i) => i[0].trim() && /\d/.test(i[1]))) return ui.toast('Doplňte aspoň jednu položku s cenou.', true);
    const btn = form.querySelector<HTMLButtonElement>('[type=submit]')!; btn.disabled = true; btn.textContent = 'Odesílám…';
    try {
      const d = data(), next = el('mark').checked ? nextStatus(kind, tpl) : null, to = el('to').value.trim();
      const { logged } = await sendReply({ ...d, to, subject: el('subject').value, key, [kind === 'bookings' ? 'booking_id' : 'inquiry_id']: row.id });
      try { localStorage.setItem(SIGN_KEY, d.sign); } catch {}
      let note = logged ? '' : ' Do historie se ho nepodařilo zapsat.';
      if (next) {
        const patch: Row = { ...row, status: next[0] };
        if (tpl === 'potvrzeni' && kind === 'bookings') { patch.confirmed_date = d.date || null; if (d.time) patch.time_window = d.time.replace(/^0/, ''); }
        try { await save(kind, patch); } catch (err) { console.error(err); note += ' Stav se nepodařilo změnit, upravte ho v detailu.'; }
      }
      ui.toast(live ? `E-mail odeslán na ${to}.${note}` : `Ukázka: na ostrém webu by se e-mail odeslal na ${to}.`);
      ui.done();
    } catch (err) {
      ui.toast((err as Error).message || 'E-mail se nepodařilo odeslat.', true);
      btn.disabled = false; btn.textContent = 'Odeslat e-mail';
    }
  };
  drawItems(); load(tpl); root.scrollIntoView({ block: 'start' });
}
