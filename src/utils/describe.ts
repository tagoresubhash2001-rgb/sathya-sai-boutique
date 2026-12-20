/**
 * Builds a product description and highlights from the product title (and colour/category),
 * using keyword rules. No external AI service is needed, so it works offline and instantly.
 */

type Rule = { keys: string[]; value: string };

const PRODUCT_TYPES: Rule[] = [
  { keys: ['langa voni', 'langavoni', 'half saree', 'half-saree', 'langa'], value: 'langa voni (half saree)' },
  { keys: ['lehenga', 'lehanga'], value: 'lehenga' },
  { keys: ['saree', 'sari', 'saaree'], value: 'saree' },
  { keys: ['frock'], value: 'frock' },
  { keys: ['kurti', 'kurta'], value: 'kurti' },
  { keys: ['gown'], value: 'gown' },
  { keys: ['dress'], value: 'dress' },
  { keys: ['top', 'tops'], value: 'top' },
  { keys: ['shirt'], value: 'shirt' },
  { keys: ['dupatta'], value: 'dupatta' },
  { keys: ['dress material', 'suit'], value: 'dress material' },
  { keys: ['blouse'], value: 'blouse' },
];

const FABRICS: Rule[] = [
  { keys: ['kanchi', 'kanjeevaram', 'kanchipuram'], value: 'Kanchi pattu' },
  { keys: ['uppada'], value: 'Uppada' },
  { keys: ['gadwal'], value: 'Gadwal' },
  { keys: ['banarasi', 'benarasi'], value: 'Banarasi' },
  { keys: ['pochampally', 'ikkat', 'ikat'], value: 'Pochampally ikat' },
  { keys: ['mangalagiri'], value: 'Mangalagiri' },
  { keys: ['venkatagiri'], value: 'Venkatagiri' },
  { keys: ['pattu', 'silk'], value: 'pattu (silk)' },
  { keys: ['georgette'], value: 'georgette' },
  { keys: ['chiffon'], value: 'chiffon' },
  { keys: ['organza'], value: 'organza' },
  { keys: ['crush'], value: 'crush fabric' },
  { keys: ['linen'], value: 'linen' },
  { keys: ['cotton'], value: 'cotton' },
  { keys: ['velvet'], value: 'velvet' },
  { keys: ['net'], value: 'net' },
  { keys: ['rayon'], value: 'rayon' },
  { keys: ['tissue'], value: 'tissue' },
];

const FEATURES: Rule[] = [
  { keys: ['zari', 'jari'], value: 'rich zari work' },
  { keys: ['butta', 'buta', 'buti'], value: 'graceful butta motifs' },
  { keys: ['mango'], value: 'traditional mango designs' },
  { keys: ['elephant'], value: 'elephant motif border' },
  { keys: ['temple'], value: 'temple border' },
  { keys: ['border'], value: 'a contrast border' },
  { keys: ['pallu'], value: 'a rich pallu' },
  { keys: ['maggam', 'aari'], value: 'hand maggam work' },
  { keys: ['embroider'], value: 'fine embroidery' },
  { keys: ['stone', 'kundan'], value: 'stone work' },
  { keys: ['sequin', 'sequence'], value: 'sequin detailing' },
  { keys: ['heavy work', 'work saree', 'work'], value: 'detailed work' },
  { keys: ['stripe'], value: 'woven stripes' },
  { keys: ['print'], value: 'elegant prints' },
  { keys: ['check', 'checks', 'gingham'], value: 'classic checks' },
  { keys: ['floral', 'flower'], value: 'floral patterns' },
  { keys: ['dupatta'], value: 'a matching dupatta' },
  { keys: ['blouse'], value: 'a blouse piece' },
];

const OCCASIONS: Rule[] = [
  { keys: ['bridal', 'bride', 'muhurtham', 'wedding'], value: 'weddings and bridal functions' },
  { keys: ['party'], value: 'parties and evening functions' },
  { keys: ['festive', 'festival', 'pooja', 'puja'], value: 'festivals and poojas' },
  { keys: ['formal', 'office'], value: 'office and formal occasions' },
  { keys: ['casual', 'daily', 'jeans'], value: 'everyday and casual wear' },
];

function found(text: string, rules: Rule[], max = 99): string[] {
  const out: string[] = [];
  for (const r of rules) {
    if (r.keys.some((k) => new RegExp(`\\b${k.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`, 'i').test(text))) {
      if (!out.includes(r.value)) out.push(r.value);
      if (out.length >= max) break;
    }
  }
  return out;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function generateProductDescription(input: {
  title: string;
  colour?: string;
  colours?: string[];
  categoryName?: string;
  sizes?: string[];
}): { description: string; highlights: string[] } {
  const title = (input.title || '').trim();
  const text = `${title} ${input.categoryName || ''}`;
  const type = found(text, PRODUCT_TYPES, 1)[0] || (input.categoryName ? input.categoryName.toLowerCase().replace(/s$/, '') : 'outfit');
  const fabrics = found(title, FABRICS, 2);
  // "pattu (silk)" is redundant when a named pattu weave was found
  let fabricList = fabrics.length > 1 ? fabrics.filter((f) => f !== 'pattu (silk)') : fabrics;
  // "Pattu Style", "Uppada Style": the look of that weave, not the weave itself
  if (/\bstyle\b/i.test(title)) {
    fabricList = fabricList.map((f) => `${f.replace(' (silk)', '')}-style`);
  }
  const features = found(title, FEATURES, 4);
  const occasions = found(text, OCCASIONS, 2);
  const colours = (input.colours && input.colours.length ? input.colours : input.colour ? [input.colour] : []).filter(Boolean);
  const isSaree = type === 'saree';
  const sizes = (input.sizes || []).filter((s) => s && s !== 'Free Size');

  const s1Parts = [
    colours.length === 1 ? colours[0].toLowerCase() : '',
    fabricList.length ? fabricList.join(' ') : '',
    type,
  ].filter(Boolean);
  let s1 = `A beautiful ${s1Parts.join(' ')} from Sree Sathya Sai Silks, Tirupati`;
  s1 += features.length ? `, finished with ${joinList(features)}.` : '.';

  const occasionText = occasions.length ? joinList(occasions) : isSaree ? 'festivals, functions and family celebrations' : 'festive and everyday wear';
  const s2 = `It is a graceful choice for ${occasionText}, and comfortable to wear all day.`;

  const s3 = colours.length > 1 ? `Available in ${joinList(colours.map((c) => c.toLowerCase()))}.` : '';
  const s4 = sizes.length ? `Available in sizes ${sizes.join(', ')}.` : '';
  const s5 = 'Colours may vary slightly from the photos because of lighting and screen settings.';

  const description = [s1, s2, s3, s4, s5].filter(Boolean).join(' ');

  const highlights = [
    fabricList.length ? `Fabric: ${cap(fabricList.join(' / '))}` : '',
    colours.length ? `Colour: ${colours.join(', ')}` : '',
    features.length ? `Design: ${cap(joinList(features))}` : '',
    `Occasion: ${cap(occasionText)}`,
    sizes.length ? `Sizes: ${sizes.join(', ')}` : isSaree ? 'Size: Free size (standard saree length)' : '',
    /silk|pattu|kanchi|uppada|banarasi|gadwal/i.test(title) && !/\bstyle\b/i.test(title) ? 'Care: Dry clean recommended' : 'Care: Gentle hand wash or dry clean',
  ].filter(Boolean);

  return { description, highlights };
}
