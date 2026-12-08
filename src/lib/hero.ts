import fs from 'node:fs';
import path from 'node:path';

// Mobilní varianta hero fotky pro rychlé LCP: -wide.webp = ořez 16:9 (1000 px na šířku), přesně to, co mobil zobrazí.
const exists = (src: string) => fs.existsSync(path.join(process.cwd(), 'public', src));
export const mobileMedia = '(max-width: 899px)';

export function heroSources(src: string) {
  const wide = src.replace(/\.webp$/, '-wide.webp');
  return { mobile: wide !== src && exists(wide) ? wide : undefined, mobileMedia };
}
