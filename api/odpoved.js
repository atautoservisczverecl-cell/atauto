// Vercel funkce: odeslání odpovědi zákazníkovi z administrace (jen přihlášený správce).
// Proměnné: RESEND_API_KEY, volitelně CONFIRM_FROM (odesílatel)
import { REPLIES, replyEmail } from './_email.js';
import { SUPABASE_URL, requireAdmin } from './_admin.js';

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const pairs = (v) => (Array.isArray(v) ? v : []).slice(0, 30).filter(Array.isArray).map((r) => [str(r[0], 200), str(r[1], 300)]);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const admin = await requireAdmin(req);
    if (admin.error) return res.status(admin.status).json({ error: admin.error });
    if (!process.env.RESEND_API_KEY) return res.status(500).json({ error: 'Odesílání e-mailů není nastavené (RESEND_API_KEY).' });

    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const to = str(b.to, 200), subject = str(b.subject, 200).replace(/[\r\n]+/g, ' ');
    const template = Object.hasOwn(REPLIES, b.template) ? b.template : 'vlastni';
    const text = str(b.text, 10000);
    if (!EMAIL.test(to)) return res.status(400).json({ error: 'E-mail zákazníka není správně.' });
    if (!subject || !text) return res.status(400).json({ error: 'Vyplňte předmět a text zprávy.' });

    const mail = replyEmail({ template, text, sign: str(b.sign, 120), date: str(b.date, 10), time: str(b.time, 5), items: pairs(b.items), vehicle: pairs(b.vehicle), car: !!b.car, map: !!b.map });
    const headers = { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' };
    if (UUID.test(b.key || '')) headers['Idempotency-Key'] = `odpoved-${b.key}`; // opakované kliknutí nepošle e-mail dvakrát
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers,
      body: JSON.stringify({ from: process.env.CONFIRM_FROM || 'A.T. AUTOSERVIS <info@atautoservis.cz>', to: [to], reply_to: 'info@atautoservis.cz', subject, html: mail.html, text: mail.text }),
    });
    if (!r.ok) { console.error('resend reply', r.status, (await r.text()).slice(0, 300)); return res.status(502).json({ error: 'E-mail se nepodařilo odeslat. Zkuste to znovu nebo zákazníkovi zavolejte.' }); }

    // Historie odeslaných zpráv; e-mail už odešel, takže chyba zápisu se jen ohlásí.
    let logged = false;
    try {
      const row = { to_email: to, subject, body: mail.text, template, booking_id: UUID.test(b.booking_id || '') ? b.booking_id : null, inquiry_id: UUID.test(b.inquiry_id || '') ? b.inquiry_id : null };
      const l = await fetch(`${SUPABASE_URL}/rest/v1/messages`, { method: 'POST', signal: AbortSignal.timeout(4000), headers: { ...admin.headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
      logged = l.ok; if (!l.ok) console.error('message log', l.status, (await l.text()).slice(0, 300));
    } catch (e) { console.error('message log', e); }
    return res.status(200).json({ ok: true, logged });
  } catch (e) {
    console.error(e); return res.status(500).json({ error: 'E-mail se nepodařilo odeslat.' });
  }
}
