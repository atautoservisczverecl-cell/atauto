// Datový model odborné databáze převodovek (/problematicke-automaticke-prevodovky/).
// Stejné schéma používá kolekce obsahu (src/content/prevodovky/*.json) i administrace (tabulka `prevodovky` v Supabase).
import { z } from 'astro/zod';

export const CATEGORIES = {
  'dsg': 'DSG / S tronic',
  'powershift': 'PowerShift',
  'cvt': 'Multitronic / CVT',
  'zf': 'ZF',
  'aisin': 'Aisin',
  'mercedes': 'Mercedes-Benz',
  'hyundai-kia': 'Hyundai / Kia DCT',
  'renault-edc': 'Renault EDC',
  'ostatni': 'Ostatní automatické převodovky',
} as const;
export type Category = keyof typeof CATEGORIES;

// Konstrukce pro filtr na rozcestníku
export const CONSTRUCTIONS = {
  'dct': 'DSG / DCT (dvouspojková)',
  'cvt': 'CVT (bezstupňová)',
  'at': 'Klasický automat s měničem',
} as const;
export type Construction = keyof typeof CONSTRUCTIONS;

export const FAULT_AREAS = {
  mechatronika: 'Mechatronika a řízení',
  spojky: 'Spojky',
  hydraulika: 'Hydraulika a tlak oleje',
  elektronika: 'Elektronika a snímače',
  mechanika: 'Mechanické části',
  menic: 'Měnič točivého momentu',
  olej: 'Olej a mazání',
  tesneni: 'Těsnění a netěsnosti',
  software: 'Software a adaptace',
} as const;

// Míra doložení informace – na stránce se zobrazuje u každé závady
export const BASIS = {
  oficialni: { label: 'Oficiálně doloženo', note: 'svolávací akce, servisní kampaň nebo dokument výrobce' },
  servisni: { label: 'Opakovaná servisní zkušenost', note: 'popisováno odbornými a servisními zdroji, nejde o statistiku poruchovosti' },
  obecne: { label: 'Obecné doporučení', note: 'platí pro tento typ konstrukce obecně' },
} as const;

export const SOURCE_TYPES = {
  oficialni: 'Oficiální dokument výrobce',
  svolavaci: 'Svolávací akce / úřad',
  technicky: 'Technický materiál',
  odborny: 'Odborný článek / tisk',
  souhrnny: 'Souhrnný přehled',
} as const;

const image = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string(),
  kind: z.enum(['celek', 'detail', 'schema', 'vuz', 'dilna', 'priznak']).default('celek'),
  w: z.number(),
  h: z.number(),
  author: z.string().optional(),
  source: z.string(),
  sourceUrl: z.string().optional(),
  license: z.string(),
  licenseUrl: z.string().optional(),
});

export const transmissionSchema = z.object({
  status: z.enum(['publikovano', 'koncept']).default('koncept'),
  name: z.string(),
  fullName: z.string(),
  codes: z.array(z.string()).default([]),
  manufacturer: z.string(),
  group: z.string().optional(),
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
  construction: z.enum(Object.keys(CONSTRUCTIONS) as [Construction, ...Construction[]]),
  gears: z.string(),
  clutch: z.string().optional(),
  years: z.string(),
  summary: z.string(),
  intro: z.string(),
  principle: z.string(),
  specs: z.array(z.object({ label: z.string(), value: z.string(), source: z.string().optional() })).default([]),
  cars: z.array(z.object({
    make: z.string(), model: z.string(), gen: z.string().default(''), years: z.string().default(''),
    engines: z.string().default(''), drive: z.string().default(''), source: z.string().optional(),
  })).default([]),
  carsNote: z.string().default(''),
  faults: z.array(z.object({
    title: z.string(), area: z.enum(Object.keys(FAULT_AREAS) as [keyof typeof FAULT_AREAS, ...(keyof typeof FAULT_AREAS)[]]),
    text: z.string(), basis: z.enum(['oficialni', 'servisni', 'obecne']), sources: z.array(z.string()).default([]),
  })).default([]),
  symptoms: z.array(z.object({ title: z.string(), text: z.string(), icon: z.string().default('warn') })).default([]),
  repairs: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
  advice: z.array(z.string()).default([]),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  images: z.array(image).default([]),
  sources: z.array(z.object({
    id: z.string(), title: z.string(), publisher: z.string(), url: z.string().optional(),
    type: z.enum(['oficialni', 'svolavaci', 'technicky', 'odborny', 'souhrnny']), note: z.string().optional(),
  })).default([]),
  seo: z.object({ title: z.string(), description: z.string(), h1: z.string(), keywords: z.array(z.string()).default([]) }),
  cta: z.string().optional(),
  related: z.array(z.string()).default([]),
  serviceLinks: z.array(z.object({ href: z.string(), label: z.string() })).default([]),
  author: z.string().default('Redakce A.T. Autoservis'),
  reviewer: z.string().default(''),
  created: z.string(),
  updated: z.string(),
});
export type Transmission = z.infer<typeof transmissionSchema> & { slug: string };

// Převodovky, které chceme zpracovat, ale zatím nemají ověřený obsah – na rozcestníku bez odkazu (žádné prázdné URL).
export const planned: { name: string; codes: string; category: Category }[] = [
  { name: 'DSG DQ500', codes: '0BH, 0BT', category: 'dsg' },
  { name: 'Audi Multitronic 0AW', codes: '0AW', category: 'cvt' },
  { name: 'Ford PowerShift MPS6', codes: '6DCT450', category: 'powershift' },
  { name: 'Mercedes-Benz 5G-Tronic', codes: '722.6', category: 'mercedes' },
  { name: 'Mercedes-Benz Autotronic', codes: '722.8', category: 'mercedes' },
  { name: 'Aisin AW55-50SN / AW55-51SN', codes: '', category: 'aisin' },
  { name: 'Aisin TF-80SC / TF-81SC', codes: '', category: 'aisin' },
  { name: 'Aisin TF-60SN (VW 09G)', codes: '09G', category: 'aisin' },
  { name: 'Jatco JF016E / JF017E', codes: '', category: 'cvt' },
  { name: 'GM 6T40 / 6T45 / 6T70', codes: '', category: 'ostatni' },
  { name: 'PSA / Renault AL4 / DP0', codes: '', category: 'ostatni' },
  { name: 'Renault EDC', codes: '', category: 'renault-edc' },
  { name: 'Hyundai / Kia 6DCT a 7DCT', codes: '', category: 'hyundai-kia' },
  { name: 'Toyota / Lexus U660E', codes: 'U660E', category: 'ostatni' },
  { name: 'Subaru Lineartronic', codes: '', category: 'cvt' },
];
