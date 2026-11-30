// Vercel funkce: tlačítko „Publikovat změny na web“ v administraci.
// Ověří přihlášeného správce v Supabase (jeho vlastním přihlášením) a spustí nové sestavení webu (Deploy Hook).
// Proměnné: PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, DEPLOY_HOOK_URL
export default async function handler(req, res) {
  const url = 'https://ehakqkhmoacbziwgjniz.supabase.co', key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYWtxa2htb2FjYnppd2dqbml6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3OTA3NzUsImV4cCI6MjExMTM2Njc3NX0.MQ07p0H3Kso3aYPH5GK_9dg7X3mJ8pu-JOfmYcXUAaY'; // veřejné údaje, viz src/lib/supabase-config.ts
  if (req.method === 'GET' && String(req.url || '').includes('check=1')) {
    // Diagnostika administrace (bez tajných údajů): /stav-administrace/
    res.setHeader('Cache-Control', 'no-store');
    const out = { databaze: url, deployHook: process.env.DEPLOY_HOOK_URL ? 'nastaven' : 'CHYBÍ', tabulky: {}, cas: new Date().toISOString() };
    for (const t of ['admins', 'menu_items', 'pages', 'services', 'gallery_photos', 'bookings', 'blocked_days', 'page_events']) {
      try { const r = await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` } }); out.tabulky[t] = r.ok ? 'OK' : r.status === 404 ? 'CHYBÍ' : `chyba ${r.status}`; }
      catch (e) { out.tabulky[t] = 'nedostupné'; }
    }
    try { const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } }); const j = await r.json(); out.prihlaseniEmailem = j?.external?.email ? 'zapnuto' : 'vypnuto'; out.registraceVypnuta = !!j?.disable_signup; } catch {}
    return res.status(200).json(out);
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!url || !key) return res.status(500).json({ error: 'Databáze není nastavená.' });
  if (!process.env.DEPLOY_HOOK_URL) return res.status(500).json({ error: 'Chybí Deploy Hook ve Vercelu (DEPLOY_HOOK_URL).' });
  if (!token) return res.status(401).json({ error: 'Přihlaste se prosím znovu.' });
  const h0 = { apikey: key, Authorization: `Bearer ${token}` };
  const u = await fetch(`${url}/auth/v1/user`, { headers: h0 });
  if (!u.ok) return res.status(401).json({ error: 'Přihlaste se prosím znovu.' });
  const user = await u.json();
  // tabulku admins smí číst jen správce (RLS), takže prázdný výsledek = bez oprávnění
  const a = await fetch(`${url}/rest/v1/admins?select=user_id&user_id=eq.${encodeURIComponent(user.id)}`, { headers: h0 });
  if (!a.ok || !(await a.json()).length) return res.status(403).json({ error: 'Nemáte oprávnění.' });
  const h = await fetch(process.env.DEPLOY_HOOK_URL, { method: 'POST' });
  if (!h.ok) return res.status(502).json({ error: 'Spuštění publikování se nepovedlo.' });
  return res.status(200).json({ ok: true });
}
