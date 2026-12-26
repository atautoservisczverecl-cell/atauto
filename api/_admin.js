// Ověření přihlášeného správce administrace (sdílí publikovat.js a odpoved.js).
export const SUPABASE_URL = 'https://ehakqkhmoacbziwgjniz.supabase.co';
export const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYWtxa2htb2FjYnppd2dqbml6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3OTA3NzUsImV4cCI6MjExMTM2Njc3NX0.MQ07p0H3Kso3aYPH5GK_9dg7X3mJ8pu-JOfmYcXUAaY'; // veřejné údaje, viz src/lib/supabase-config.ts

// Vrátí { headers, user } správce, nebo { status, error }. Ověřuje se jeho vlastním přihlášením v Supabase.
export async function requireAdmin(req) {
  const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return { status: 401, error: 'Přihlaste se prosím znovu.' };
  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` };
  const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers });
  if (!u.ok) return { status: 401, error: 'Přihlaste se prosím znovu.' };
  const user = await u.json();
  // tabulku admins smí číst jen správce (RLS), takže prázdný výsledek = bez oprávnění
  const a = await fetch(`${SUPABASE_URL}/rest/v1/admins?select=user_id&user_id=eq.${encodeURIComponent(user.id)}`, { headers });
  if (!a.ok || !(await a.json()).length) return { status: 403, error: 'Nemáte oprávnění.' };
  return { headers, user };
}
