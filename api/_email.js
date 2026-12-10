// Firemní vzhled e-mailů odesílaných webem (soubor s "_" Vercel nepublikuje jako funkci).
const SITE = 'https://www.atautoservis.cz';
const LOGO = `${SITE}/img/ui/logo-tagline-w.png`;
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

function layout({ preheader, title, intro, table, cta, footerNote }) {
  return `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden">
  <tr><td style="background:${RED};padding:22px 28px;border-bottom:4px solid ${DARK}">
    <a href="${SITE}" style="text-decoration:none"><img src="${LOGO}" width="240" alt="A.T. AUTOSERVIS – automatické převodovky" style="display:block;width:240px;max-width:100%;height:auto;border:0;color:#ffffff;${FONT};font-size:20px;font-weight:bold"></a>
  </td></tr>
  <tr><td style="padding:28px 28px 8px">
    <h1 style="${FONT};font-size:22px;line-height:1.3;color:${TEXT};margin:0 0 12px">${esc(title)}</h1>
    <p style="${FONT};font-size:15px;line-height:1.6;color:${TEXT};margin:0 0 18px">${intro}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${table}</table>
  </td></tr>
  ${cta ? `<tr><td style="padding:20px 28px 4px">${cta}</td></tr>` : ''}
  <tr><td style="padding:22px 28px 26px"><p style="${FONT};font-size:13px;line-height:1.6;color:${MUTED};margin:0">${footerNote}</p></td></tr>
  <tr><td style="background:${RED};padding:20px 28px;${FONT};font-size:13px;line-height:1.7;color:#ffe3e1">
    <strong style="color:#ffffff">A.T. AUTOSERVIS</strong> · specialista na automatické převodovky od roku 1991<br>
    Nádražní 272, 253 01 Hostivice · Po–Pá 8:30–17:30<br>
    <a href="tel:+420721004440" style="color:#ffffff;text-decoration:none">+420 721 004 440</a> ·
    <a href="mailto:info@atautoservis.cz" style="color:#ffffff;text-decoration:none">info@atautoservis.cz</a> ·
    <a href="${SITE}" style="color:#ffffff;text-decoration:none">www.atautoservis.cz</a><br>
    <span style="color:#ffd0cc">A.T. AUTO SERVICE s.r.o. · IČO 25669338</span>
  </td></tr>
</table></td></tr></table></body></html>`;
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
