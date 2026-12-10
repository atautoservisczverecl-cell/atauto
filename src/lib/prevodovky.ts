// Načtení databáze převodovek při sestavení webu.
// Základ je v repozitáři (src/content/prevodovky/*.json). Záznamy upravené nebo přidané v administraci
// (tabulka `prevodovky` v Supabase) mají přednost. Na web jdou jen položky ve stavu „publikovano“.
import { getCollection } from 'astro:content';
import { transmissionSchema, type Transmission } from '../data/prevodovky-schema';
import { SUPABASE_URL, SUPABASE_KEY, DEMO } from './supabase-config';

export const HUB = '/problematicke-automaticke-prevodovky/';
export const urlOf = (slug: string) => `${HUB}${slug}/`;

async function fromDb(): Promise<Map<string, unknown>> {
  const out = new Map<string, unknown>();
  if (DEMO || !SUPABASE_URL || !SUPABASE_KEY) return out;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/prevodovky?select=slug,data`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } });
    if (!r.ok) return out; // tabulka ještě neexistuje → použije se obsah z repozitáře
    for (const row of (await r.json()) as { slug: string; data: unknown }[]) out.set(row.slug, row.data);
  } catch { /* bez připojení k databázi se použije obsah z repozitáře */ }
  return out;
}

let cache: Promise<Transmission[]> | undefined;
export function allTransmissions(): Promise<Transmission[]> {
  cache ??= (async () => {
    const files = await getCollection('prevodovky');
    const map = new Map<string, Transmission>(files.map((f) => [f.id, { ...f.data, slug: f.id }]));
    for (const [slug, data] of await fromDb()) {
      const parsed = transmissionSchema.safeParse(data);
      if (parsed.success) map.set(slug, { ...parsed.data, slug });
      else console.warn(`[prevodovky] Záznam „${slug}“ z administrace má neplatná data, použije se verze z repozitáře.`, parsed.error.issues.slice(0, 3));
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'cs'));
  })();
  return cache;
}

export async function publishedTransmissions(): Promise<Transmission[]> {
  return (await allTransmissions()).filter((t) => t.status === 'publikovano');
}

/** Značky aut, ve kterých se převodovka používala (pro filtr a karty). */
export const makesOf = (t: Transmission) => [...new Set(t.cars.map((c) => c.make))];

export const czDate = (iso: string) => {
  const d = new Date(iso);
  return isNaN(+d) ? iso : d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });
};
