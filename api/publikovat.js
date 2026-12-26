// Vercel funkce: tlačítko „Publikovat změny na web“ v administraci.
// Ověří přihlášeného správce v Supabase (jeho vlastním přihlášením) a spustí nové sestavení webu (Deploy Hook).
// Proměnné: PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, DEPLOY_HOOK_URL
import { SUPABASE_URL as url, SUPABASE_KEY as key, requireAdmin } from './_admin.js';

export default async function handler(req, res) {
  if (req.method === 'GET' && String(req.url || '').includes('check=1')) {
    // Diagnostika administrace (bez tajných údajů): /stav-administrace/
    res.setHeader('Cache-Control', 'no-store');
    const out = { databaze: url, deployHook: process.env.DEPLOY_HOOK_URL ? 'nastaven' : 'CHYBÍ', tabulky: {}, cas: new Date().toISOString() };
    for (const t of ['admins', 'menu_items', 'pages', 'services', 'gallery_photos', 'bookings', 'blocked_days', 'page_events', 'inquiries', 'messages']) {
      try { const r = await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` } }); out.tabulky[t] = r.ok ? 'OK' : r.status === 404 ? 'CHYBÍ' : `chyba ${r.status}`; }
      catch (e) { out.tabulky[t] = 'nedostupné'; }
    }
    try { const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } }); const j = await r.json(); out.prihlaseniEmailem = j?.external?.email ? 'zapnuto' : 'vypnuto'; out.registraceVypnuta = !!j?.disable_signup; } catch {}
    return res.status(200).json(out);
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!process.env.DEPLOY_HOOK_URL) return res.status(500).json({ error: 'Chybí Deploy Hook ve Vercelu (DEPLOY_HOOK_URL).' });
  const admin = await requireAdmin(req);
  if (admin.error) return res.status(admin.status).json({ error: admin.error });
  const h = await fetch(process.env.DEPLOY_HOOK_URL, { method: 'POST' });
  if (!h.ok) return res.status(502).json({ error: 'Spuštění publikování se nepovedlo.' });
  return res.status(200).json({ ok: true });
}
