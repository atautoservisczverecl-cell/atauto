// Výměna oleje v automatické převodovce podle značky vozu.
// Ceny: orientační ceník dynamické výměny oleje A.T. Autoservis (vč. DPH, potvrdil Kos 19.12.2026).
// Převodovky: běžně používané typy u dané značky, uvádíme jako příklady. Přesný typ se vždy ověřuje podle VIN.
export type OilBrand = {
  slug: string; name: string; price: string;
  gearboxes: { name: string; note: string; href?: string }[];
  links?: { href: string; label: string }[];
  note?: string;
};

const db = (s: string) => `/problematicke-automaticke-prevodovky/${s}/`;

export const oilBrands: OilBrand[] = [
  { slug: 'alfa-romeo', name: 'Alfa Romeo', price: '8 695–15 695',
    gearboxes: [
      { name: 'ZF 8HP', note: 'klasický osmistupňový automat (Giulia, Stelvio)', href: db('zf-8hp') },
      { name: 'TCT', note: 'dvouspojková převodovka se suchými spojkami (Giulietta, MiTo)' },
      { name: 'Selespeed', note: 'robotizovaná převodovka starších modelů' },
    ] },
  { slug: 'audi', name: 'Audi', price: '7 390–19 990',
    gearboxes: [
      { name: 'S tronic DQ200, DQ250, DQ381', note: 'dvouspojkové převodovky u motorů napříč (A1, A3, Q2, Q3)', href: db('dsg-dq381') },
      { name: 'S tronic DL501 (0B5)', note: 'sedmistupňová dvouspojka u podélných motorů (A4, A5, A6, Q5)', href: db('audi-s-tronic-dl501') },
      { name: 'Tiptronic ZF 6HP, 8HP', note: 'klasické automaty s měničem (A4–A8, Q5, Q7)', href: db('zf-8hp') },
      { name: 'Multitronic 01J, 0AW', note: 'bezstupňová převodovka s řetězem (A4, A6)', href: db('audi-multitronic-01j') },
    ],
    links: [{ href: '/typy-prevodovek/multitronic/', label: 'Oprava Multitronic' }] },
  { slug: 'bmw', name: 'BMW', price: '8 490–19 800',
    gearboxes: [
      { name: 'ZF 6HP', note: 'šestistupňový automat (řady 1, 3, 5, X3, X5 zhruba do roku 2012)', href: db('zf-6hp') },
      { name: 'ZF 8HP', note: 'osmistupňový automat ve většině současných modelů', href: db('zf-8hp') },
      { name: 'Aisin 6 a 8st.', note: 'automaty u modelů s předním pohonem (X1, řada 2 Active Tourer)' },
      { name: 'DCT (Getrag)', note: 'dvouspojka sportovních modelů M' },
    ],
    links: [{ href: '/znacky/zf/', label: 'Oprava převodovek ZF' }] },
  { slug: 'cadillac', name: 'Cadillac', price: '8 780–14 290',
    gearboxes: [
      { name: 'GM Hydra-Matic 6L, 8L, 10L', note: 'klasické automaty s měničem' },
    ] },
  { slug: 'citroen', name: 'Citroën', price: '7 695–12 195',
    gearboxes: [
      { name: 'AL4 / DP0', note: 'čtyřstupňový automat starších modelů' },
      { name: 'Aisin EAT6, EAT8', note: 'šesti a osmistupňové automaty (C4, C5, Berlingo)' },
      { name: 'ETG, EGS', note: 'robotizované převodovky' },
    ],
    links: [{ href: '/znacky/aisin/', label: 'Oprava převodovek Aisin' }] },
  { slug: 'fiat', name: 'Fiat', price: '6 695–12 240',
    gearboxes: [
      { name: 'Dualogic', note: 'robotizovaná převodovka (500, Punto, Panda)' },
      { name: 'DDCT', note: 'dvouspojková převodovka se suchými spojkami' },
      { name: 'ZF 9HP', note: 'devítistupňový automat (500X)' },
    ],
    links: [{ href: '/typy-prevodovek/automatizovane-manualni/', label: 'Robotizované převodovky' }] },
  { slug: 'ford', name: 'Ford', price: '9 495–12 995',
    gearboxes: [
      { name: 'PowerShift DPS6 (6DCT250)', note: 'dvouspojka se suchými spojkami (Focus, Fiesta)', href: db('ford-powershift-dps6') },
      { name: 'PowerShift MPS6 (6DCT450)', note: 'dvouspojka s mokrými spojkami (Mondeo, Kuga, S-Max, Galaxy)' },
      { name: '6F35, 8F', note: 'klasické automaty s měničem (Kuga, Mondeo, Edge)' },
      { name: '10R', note: 'desetistupňový automat (Ranger, Mustang)' },
    ],
    links: [{ href: '/znacky/ford-powershift/', label: 'Oprava Ford PowerShift' }] },
  { slug: 'honda', name: 'Honda', price: '12 000',
    gearboxes: [
      { name: 'Automaty Honda', note: 'pěti a šestistupňové automaty vlastní konstrukce' },
      { name: 'CVT', note: 'bezstupňová převodovka (Jazz, HR-V, Civic, CR-V)' },
    ],
    links: [{ href: '/typy-prevodovek/cvt/', label: 'Oprava CVT převodovky' }] },
  { slug: 'hyundai', name: 'Hyundai', price: '8 200–12 400',
    gearboxes: [
      { name: 'Automaty 6 a 8st.', note: 'klasické automaty s měničem (i30, Tucson, Santa Fe)' },
      { name: '7DCT', note: 'sedmistupňová dvouspojková převodovka' },
      { name: 'IVT', note: 'bezstupňová převodovka' },
    ] },
  { slug: 'chevrolet', name: 'Chevrolet', price: '8 200–14 550',
    gearboxes: [
      { name: 'GM 6T40, 6T45', note: 'šestistupňové automaty (Cruze, Captiva, Orlando)' },
      { name: 'GM 6L, 8L, 10L', note: 'automaty amerických modelů (Camaro, Tahoe)' },
    ] },
  { slug: 'chrysler', name: 'Chrysler', price: '12 000',
    gearboxes: [
      { name: 'Ultradrive 62TE', note: 'šestistupňový automat (Grand Voyager)' },
      { name: '845RE / ZF 8HP', note: 'osmistupňový automat (300C)', href: db('zf-8hp') },
      { name: 'W5A580', note: 'pětistupňový automat Mercedes (starší 300C)' },
    ] },
  { slug: 'jaguar', name: 'Jaguar', price: '7 590–21 990',
    gearboxes: [
      { name: 'ZF 6HP', note: 'šestistupňový automat starších modelů (XF, XJ, S-Type)', href: db('zf-6hp') },
      { name: 'ZF 8HP', note: 'osmistupňový automat (XF, XE, F-Pace, XJ)', href: db('zf-8hp') },
      { name: 'ZF 9HP', note: 'devítistupňový automat (E-Pace)' },
    ],
    links: [{ href: '/znacky/zf/', label: 'Oprava převodovek ZF' }] },
  { slug: 'jeep', name: 'Jeep', price: '9 490–12 190',
    gearboxes: [
      { name: 'ZF 8HP (845RE)', note: 'osmistupňový automat (Grand Cherokee, Wrangler)', href: db('zf-8hp') },
      { name: 'ZF 9HP', note: 'devítistupňový automat (Cherokee, Compass, Renegade)' },
    ] },
  { slug: 'kia', name: 'Kia', price: '8 195–13 500',
    gearboxes: [
      { name: 'Automaty 6 a 8st.', note: 'klasické automaty s měničem (Ceed, Sportage, Sorento)' },
      { name: '7DCT', note: 'sedmistupňová dvouspojková převodovka' },
      { name: 'IVT', note: 'bezstupňová převodovka' },
    ] },
  { slug: 'land-rover', name: 'Land Rover', price: '11 130–18 240',
    gearboxes: [
      { name: 'ZF 6HP', note: 'šestistupňový automat (Discovery 3 a 4, Range Rover Sport)', href: db('zf-6hp') },
      { name: 'ZF 8HP', note: 'osmistupňový automat (Range Rover, Discovery 5, Defender)', href: db('zf-8hp') },
      { name: 'ZF 9HP', note: 'devítistupňový automat (Evoque, Discovery Sport)' },
    ],
    links: [{ href: '/znacky/zf/', label: 'Oprava převodovek ZF' }] },
  { slug: 'mazda', name: 'Mazda', price: '9 490–12 190',
    gearboxes: [
      { name: 'Skyactiv-Drive', note: 'šestistupňový automat (Mazda 2, 3, 6, CX-3, CX-5)' },
      { name: 'Starší automaty', note: 'čtyř a pětistupňové automaty předchozích generací' },
    ] },
  { slug: 'mercedes-benz', name: 'Mercedes-Benz', price: '7 390–16 490',
    gearboxes: [
      { name: '5G-Tronic 722.6', note: 'pětistupňový automat starších modelů' },
      { name: '7G-Tronic 722.9', note: 'sedmistupňový automat (C, E, ML, Sprinter, Vito)', href: db('mercedes-7g-tronic-722-9') },
      { name: '9G-Tronic 725.0', note: 'devítistupňový automat současných modelů' },
      { name: '7G-DCT, 8G-DCT', note: 'dvouspojkové převodovky (A, B, CLA, GLA)' },
      { name: 'Autotronic 722.8', note: 'CVT (A, B)' },
    ],
    links: [{ href: '/znacky/mercedes-benz/', label: 'Oprava převodovky Mercedes-Benz' }] },
  { slug: 'suzuki', name: 'Suzuki', price: '8 690–11 030',
    gearboxes: [
      { name: 'Aisin', note: 'klasické automaty (Vitara, S-Cross, Grand Vitara)' },
      { name: 'CVT', note: 'bezstupňová převodovka (Swift, Baleno)' },
      { name: 'AGS', note: 'robotizovaná převodovka (Celerio, Ignis)' },
    ],
    links: [{ href: '/znacky/aisin/', label: 'Oprava převodovek Aisin' }] },
  { slug: 'skoda', name: 'Škoda', price: '6 800–9 670',
    gearboxes: [
      { name: 'DSG DQ200 (0AM, 0CW)', note: 'sedmistupňová suchá DSG (Fabia, Scala, Octavia, Karoq)', href: db('dsg-dq200') },
      { name: 'DSG DQ250 (02E)', note: 'šestistupňová mokrá DSG (Octavia, Superb, Yeti, Kodiaq)', href: db('dsg-dq250') },
      { name: 'DSG DQ381 (0GC)', note: 'sedmistupňová mokrá DSG (Octavia, Superb, Karoq, Kodiaq)', href: db('dsg-dq381') },
      { name: 'DSG DQ500', note: 'sedmistupňová mokrá DSG pro silnější motory' },
      { name: 'Aisin 09G', note: 'šestistupňový automat (Octavia II, Yeti, Roomster)' },
    ],
    links: [{ href: '/typy-prevodovek/dsg/', label: 'Oprava DSG' }, { href: '/znacky/dsg-dq381/', label: 'Mechatronika DQ381' }] },
  { slug: 'toyota', name: 'Toyota', price: '7 695–14 500',
    gearboxes: [
      { name: 'Aisin', note: 'klasické automaty (Avensis, RAV4, Land Cruiser)' },
      { name: 'Multidrive S (CVT)', note: 'bezstupňová převodovka (Auris, Corolla, RAV4)' },
      { name: 'e-CVT', note: 'planetová převodovka hybridů' },
      { name: 'MMT', note: 'robotizovaná převodovka starších modelů' },
    ],
    links: [{ href: '/znacky/toyota/', label: 'Oprava převodovek Toyota' }] },
  { slug: 'volkswagen', name: 'Volkswagen', price: '4 090–13 390',
    gearboxes: [
      { name: 'DSG DQ200 (0AM, 0CW)', note: 'sedmistupňová suchá DSG (Polo, Golf, T-Roc)', href: db('dsg-dq200') },
      { name: 'DSG DQ250 (02E)', note: 'šestistupňová mokrá DSG (Golf, Passat, Tiguan)', href: db('dsg-dq250') },
      { name: 'DSG DQ381 (0GC)', note: 'sedmistupňová mokrá DSG (Golf, Passat, Tiguan)', href: db('dsg-dq381') },
      { name: 'DSG DQ500', note: 'sedmistupňová mokrá DSG (Transporter, Tiguan, Passat)' },
      { name: 'Aisin 09G, 09K', note: 'klasické automaty (Touran, Tiguan, Transporter)' },
      { name: 'ZF 8HP', note: 'osmistupňový automat (Amarok, Touareg)', href: db('zf-8hp') },
    ],
    links: [{ href: '/typy-prevodovek/dsg/', label: 'Oprava DSG' }] },
  { slug: 'volvo', name: 'Volvo', price: '10 600–12 160',
    gearboxes: [
      { name: 'Aisin TF-80SC', note: 'šestistupňový automat Geartronic (S60, V70, XC60, XC90)' },
      { name: 'Aisin TG-81SC', note: 'osmistupňový automat novějších modelů' },
      { name: 'PowerShift 6DCT450', note: 'dvouspojková převodovka s mokrými spojkami (V40, S60, V60)' },
    ],
    links: [{ href: '/znacky/aisin/', label: 'Oprava převodovek Aisin' }] },
];

export const oilBrandHref = (slug: string) => `/vymena-oleje-automaticka-prevodovka/${slug}/`;
