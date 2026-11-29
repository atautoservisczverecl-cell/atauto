# A.T. Autoservis – web

Astro 5 (statický web) + Vercel funkce v `api/` + administrace na `/administrace/` (Supabase).

- `npm install`, `npm run dev`, `npm run build`
- Databáze: `supabase/schema.sql`
- Proměnné prostředí (Vercel): RESEND_API_KEY (povinné), INQUIRY_TO, INQUIRY_FROM, DEPLOY_HOOK_URL. Kontrola odesílání: /stav-odesilani/
