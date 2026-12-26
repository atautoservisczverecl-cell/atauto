// Firemní vzhled e-mailů odesílaných webem (soubor s "_" Vercel nepublikuje jako funkci).
const SITE = 'https://www.atautoservis.cz';
const LOGO = `${SITE}/img/ui/logo-email.png`;
const RED = '#d9271d', DARK = '#1b1d20', TEXT = '#22252a', MUTED = '#6b7078', LINE = '#e6e7ea', BG = '#f2f3f5';
const FONT = "font-family:Arial,Helvetica,sans-serif";

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const LABELS = {
  services: 'Služby', date: 'Preferovaný den', time: 'Čas příjezdu', wait: 'Během servisu',
  name: 'Jméno', phone: 'Telefon', email: 'E-mail',
  brand: 'Značka', model: 'Model', year: 'Rok výroby', engine: 'Motor', km: 'Najeto km', vin: 'VIN',
  gearbox: 'Převodovka', gearbox_code: 'Kód převodovky', symptoms: 'Projevy závady', message: 'Zpráva', page: 'Odesláno ze stránky',
};
const HIDDEN = new Set(['form']);
const DAYS = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];

export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return iso || '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return `${DAYS[d.getUTCDay()]} ${+m[3]}. ${+m[2]}. ${m[1]}`;
}

function rows(fields, keys) {
  return keys.filter((k) => fields[k]).map((k) => {
    const v = k === 'date' ? formatDate(fields[k]) : fields[k];
    return `<tr><td style="${FONT};font-size:13px;color:${MUTED};padding:9px 16px 9px 0;border-bottom:1px solid ${LINE};vertical-align:top;white-space:nowrap">${esc(LABELS[k] || k)}</td>` +
      `<td style="${FONT};font-size:15px;color:${TEXT};padding:9px 0;border-bottom:1px solid ${LINE};vertical-align:top">${esc(v).replace(/\n/g, '<br>')}</td></tr>`;
  }).join('');
}

const FOOTER = `<tr><td style="background:${DARK};padding:22px 28px;${FONT};font-size:14px;line-height:1.75;color:#c9cdd2">
    <strong style="color:#ffffff">A.T. AUTOSERVIS</strong><br>Specialista na automatické převodovky od roku 1991<br>
    Nádražní 272, 253 01 Hostivice, Po–Pá 8:30–17:30<br>
    <a href="tel:+420721004440" style="color:#ffffff">+420 721 004 440</a> &nbsp;
    <a href="mailto:info@atautoservis.cz" style="color:#ffffff">info@atautoservis.cz</a><br>
    <a href="${SITE}" style="color:#ffffff">www.atautoservis.cz</a><br>
    <span style="font-size:13px;color:#a6acb3">A.T. AUTO SERVICE s.r.o., IČO 25669338</span>
  </td></tr>`;

function shell({ preheader, title, content, logo = LOGO }) {
  return `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden">
  <tr><td style="background:${RED};padding:24px 28px">
    <a href="${SITE}" style="text-decoration:none"><img src="${logo}" width="320" alt="A.T. AUTOSERVIS – specialista na automatické převodovky" style="display:block;width:320px;max-width:100%;height:auto;border:0;color:#ffffff;${FONT};font-size:20px;font-weight:bold"></a>
  </td></tr>
  ${content}
  ${FOOTER}
</table></td></tr></table></body></html>`;
}

function layout({ preheader, title, intro, table, cta, footerNote }) {
  return shell({ preheader, title, content: `<tr><td style="padding:28px 28px 8px">
    <h1 style="${FONT};font-size:22px;line-height:1.3;color:${TEXT};margin:0 0 12px">${esc(title)}</h1>
    <p style="${FONT};font-size:15px;line-height:1.6;color:${TEXT};margin:0 0 18px">${intro}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table}</table>
  </td></tr>
  ${cta ? `<tr><td style="padding:20px 28px 4px">${cta}</td></tr>` : ''}
  <tr><td style="padding:22px 28px 26px"><p style="${FONT};font-size:13px;line-height:1.6;color:${MUTED};margin:0">${footerNote}</p></td></tr>` });
}

const button = (href, label) => `<a href="${href}" style="display:inline-block;background:${RED};color:#ffffff;${FONT};font-size:15px;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:6px">${esc(label)}</a>`;

const BOOKING_KEYS = ['services', 'date', 'time', 'wait', 'brand', 'model', 'year', 'engine', 'km', 'vin', 'message'];
const INQUIRY_KEYS = ['brand', 'model', 'year', 'engine', 'km', 'gearbox', 'gearbox_code', 'symptoms', 'message'];
const CONTACT_KEYS = ['name', 'phone', 'email'];

// E-mail pro dílnu (info@)
export function staffEmail(fields, name) {
  const booking = fields.form === 'rezervace';
  const keys = [...CONTACT_KEYS, ...(booking ? BOOKING_KEYS : INQUIRY_KEYS)];
  const extra = Object.keys(fields).filter((k) => !HIDDEN.has(k) && !keys.includes(k));
  const call = fields.phone ? button(`tel:${fields.phone.replace(/[^\d+]/g, '')}`, `Zavolat ${fields.phone}`) : '';
  return {
    subject: booking
      ? `Rezervace: ${fields.services || ''} – ${formatDate(fields.date)} – ${name}`.replace(/\s+/g, ' ')
      : `Poptávka z webu: ${fields.brand || ''} ${fields.model || ''} – ${name}`.replace(/\s+/g, ' '),
    html: layout({
      preheader: booking ? `${name} · ${formatDate(fields.date)} · ${fields.services || ''}` : `${name} · ${fields.brand || ''} ${fields.model || ''}`,
      title: booking ? 'Nová rezervace termínu' : 'Nová poptávka z webu',
      intro: booking ? 'Zákazník si přes web vybral termín. Ozvěte se mu prosím a termín potvrďte.' : 'Přes web přišla nová poptávka opravy.',
      table: rows(fields, [...keys, ...extra]),
      cta: call,
      footerNote: fields.email ? 'Na tento e-mail můžete rovnou odpovědět, odpověď půjde zákazníkovi.' : 'Zákazník nevyplnil e-mail, ozvěte se mu prosím telefonem.',
    }),
  };
}

// Potvrzení pro zákazníka
export function customerEmail(fields) {
  const booking = fields.form === 'rezervace';
  return {
    subject: booking ? 'Přijali jsme vaši rezervaci – A.T. AUTOSERVIS' : 'Přijali jsme vaši poptávku – A.T. AUTOSERVIS',
    html: layout({
      preheader: booking ? 'Děkujeme, termín vám brzy potvrdíme telefonicky.' : 'Děkujeme, brzy se vám ozveme.',
      title: booking ? 'Děkujeme za rezervaci' : 'Děkujeme za poptávku',
      intro: booking
        ? `Dobrý den,<br>vaši žádost o termín jsme přijali. <strong>Termín zatím není závazný.</strong> Ozveme se vám v pracovní době (Po–Pá 8:30–17:30) a potvrdíme ho telefonicky.`
        : `Dobrý den,<br>vaši poptávku jsme přijali. Prohlédneme ji a ozveme se vám v pracovní době (Po–Pá 8:30–17:30).`,
      table: rows(fields, booking ? ['services', 'date', 'time', 'wait', 'brand', 'model'] : ['brand', 'model', 'year', 'symptoms']),
      cta: button('tel:+420721004440', 'Zavolat 721 004 440'),
      footerNote: 'Pokud potřebujete termín změnit nebo něco doplnit, stačí odpovědět na tento e-mail nebo zavolat. Tento e-mail byl odeslán automaticky z webu www.atautoservis.cz.',
    }),
  };
}

// ---------- odpovědi z administrace (náhled v administraci používá stejnou funkci) ----------
export const REPLIES = {
  potvrzeni: { label: 'Potvrdit termín', title: 'Termín je potvrzený', subject: 'Potvrzení termínu – A.T. AUTOSERVIS', term: 'Váš termín', car: true, map: true,
    text: 'Dobrý den,\n\nděkujeme za rezervaci. Termín pro vás máme potvrzený.\n\nPřijeďte prosím v domluvený čas a vezměte s sebou doklady od vozu. Pokud se vám termín nehodí, odpovězte na tento e-mail nebo zavolejte.' },
  jiny: { label: 'Navrhnout jiný termín', title: 'Navrhujeme jiný termín', subject: 'Návrh jiného termínu – A.T. AUTOSERVIS', term: 'Navrhovaný termín', car: true,
    text: 'Dobrý den,\n\nděkujeme za rezervaci. Den, který jste si vybrali, už máme bohužel plný. Můžeme vám nabídnout tento termín.\n\nHodí se vám? Stačí odpovědět na tento e-mail nebo zavolat.' },
  nabidka: { label: 'Poslat cenu', title: 'Cenová nabídka', subject: 'Cenová nabídka – A.T. AUTOSERVIS', quote: true, car: true,
    text: 'Dobrý den,\n\nposíláme cenu za práci na vašem voze. S opravou začneme až po vašem souhlasu.\n\nPokud s cenou souhlasíte, odpovězte prosím na tento e-mail.' },
  hotovo: { label: 'Vůz je hotový', title: 'Váš vůz je připravený', subject: 'Váš vůz je připravený k vyzvednutí – A.T. AUTOSERVIS', car: true, map: true,
    text: 'Dobrý den,\n\npráce na vašem voze jsou hotové a můžete si ho vyzvednout v pracovní době, Po–Pá 8:30–17:30.\n\nPři předání vám vysvětlíme, co jsme udělali.' },
  vlastni: { label: 'Vlastní zpráva', title: '', subject: 'Odpověď od A.T. AUTOSERVIS', text: 'Dobrý den,\n\n' },
};
const MAP_URL = 'https://maps.app.goo.gl/4oi2L1k2nFpYzSNEA';
export const VAT = 0.21;
export const parsePrice = (v) => { const n = parseFloat(String(v ?? '').replace(/[^\d,.-]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const kc = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0Kč`;

// d: { template, text, sign, date, time, items: [[název, cena]], car, map, vehicle: [[popisek, hodnota]], logo }
export function replyEmail(d) {
  const t = REPLIES[d.template] || REPLIES.vlastni;
  const P = `${FONT};font-size:16px;line-height:1.6;color:${TEXT}`;
  const paras = String(d.text || '').trim().split(/\n{2,}/).filter(Boolean).map((p) => `<p style="${P};margin:0 0 16px">${esc(p).replace(/\n/g, '<br>')}</p>`);
  const tr = (a, b, right) => `<tr><td style="${FONT};font-size:14px;color:${MUTED};padding:10px 16px 10px 0;border-bottom:1px solid ${LINE};vertical-align:top">${esc(a)}</td><td style="${FONT};font-size:15px;color:${TEXT};padding:10px 0;border-bottom:1px solid ${LINE};vertical-align:top${right ? ';text-align:right;white-space:nowrap' : ''}">${esc(b)}</td></tr>`;
  const table = (rowsHtml) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${rowsHtml}</table>`;
  const when = t.term && d.date ? `${formatDate(d.date)}${d.time ? ` v\u00a0${String(d.time).replace(/^0/, '')}` : ''}` : '';
  const term = when ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr><td style="background:${BG};border-radius:8px;padding:18px 20px;${FONT};color:${TEXT}"><span style="font-size:14px;color:${MUTED}">${t.term}</span><br><strong style="font-size:21px;line-height:1.4">${esc(when)}</strong></td></tr></table>` : '';
  const items = t.quote ? (d.items || []).filter((i) => String(i[0] || '').trim() || parsePrice(i[1])) : [];
  const sum = items.reduce((a, i) => a + parsePrice(i[1]), 0);
  const quote = items.length ? table(items.map((i) => tr(i[0], kc(parsePrice(i[1])), true)).join('') + tr('Celkem bez DPH', kc(sum), true) +
    `<tr><td style="${FONT};font-size:16px;font-weight:bold;color:${TEXT};padding:14px 16px 0 0">Celkem s DPH ${Math.round(VAT * 100)} %</td><td style="${FONT};font-size:20px;font-weight:bold;color:${TEXT};padding:14px 0 0;text-align:right;white-space:nowrap">${kc(sum * (1 + VAT))}</td></tr>`) : '';
  const vehicle = d.car ? (d.vehicle || []).filter((r) => r[1]) : [];
  const btn = (href, label, full) => `<a href="${href}" style="display:inline-block;${FONT};font-size:15px;font-weight:bold;text-decoration:none;padding:12px 22px;border:2px solid ${RED};border-radius:6px;margin:0 8px 10px 0;${full ? `background:${RED};color:#ffffff` : `background:#ffffff;color:${RED}`}">${label}</a>`;
  const content = `<tr><td style="padding:30px 28px 10px">
    ${t.title ? `<h1 style="${FONT};font-size:25px;line-height:1.25;color:${TEXT};margin:0 0 16px">${t.title}</h1>` : ''}
    ${paras.slice(0, 2).join('')}${term}${quote}${paras.slice(2).join('')}
    ${vehicle.length ? table(vehicle.map((r) => tr(r[0], r[1])).join('')) : ''}
    ${d.map ? `<p style="${FONT};font-size:15px;line-height:1.6;color:${TEXT};margin:0 0 20px"><strong>Kde nás najdete</strong><br>Nádražní 272, 253 01 Hostivice</p>` : ''}
    <div>${btn('tel:+420721004440', 'Zavolat 721 004 440', true)}${d.map ? btn(MAP_URL, 'Navigovat do dílny') : ''}</div>
    <p style="${P};margin:14px 0 20px">S pozdravem<br><strong>${esc(d.sign || 'Tým A.T. AUTOSERVIS')}</strong></p>
  </td></tr>`;
  const plain = [String(d.text || '').trim(), when && `${t.term}: ${when}`,
    items.length && [...items.map((i) => `${i[0]}: ${kc(parsePrice(i[1]))}`), `Celkem bez DPH: ${kc(sum)}`, `Celkem s DPH: ${kc(sum * (1 + VAT))}`].join('\n'),
    vehicle.map((r) => `${r[0]}: ${r[1]}`).join('\n'), d.map && `Adresa: Nádražní 272, 253 01 Hostivice\n${MAP_URL}`,
    `S pozdravem\n${d.sign || 'Tým A.T. AUTOSERVIS'}\n+420 721 004 440, info@atautoservis.cz, ${SITE}`].filter(Boolean).join('\n\n');
  const first = String(d.text || '').split(/\n{2,}/).slice(1).join(' ').replace(/\s+/g, ' ').slice(0, 110);
  return { html: shell({ preheader: when || first, title: t.title || 'A.T. AUTOSERVIS', content, logo: d.logo }), text: plain };
}
