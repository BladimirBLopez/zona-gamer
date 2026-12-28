import { productDetailCards } from './product-details';

export const cleanFeature = (value) => String(value ?? '').trim().replace(/^(?:[\u2022*•●▪–-]\s*)+/, '').trim();
const normalize = (value) => cleanFeature(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[.!。]+$/, '').replace(/\s+/g, ' ').trim();

const priorities = [
  { label: 'Capacidad máxima', aliases: ['capacidad maxima', 'capacidad maxima de peso', 'peso maximo', 'soporta'], icon: 'scale' },
  { label: 'Tapizado', aliases: ['tapizado', 'material de tapizado'], icon: 'layers' },
  { label: 'Reclinación', aliases: ['reclinacion'], icon: 'rotate' },
  { label: 'Reposabrazos', aliases: ['reposabrazos', 'brazos'], icon: 'move' },
  { label: 'Resolución', aliases: ['resolucion'], icon: 'monitor' },
  { label: 'Brillo', aliases: ['brillo'], icon: 'sun' },
  { label: 'Conexión', aliases: ['conexion', 'conectividad'], icon: 'wifi' },
  { label: 'Sistema', aliases: ['sistema'], icon: 'cpu' },
  { label: 'Batería', aliases: ['bateria'], icon: 'battery' },
  { label: 'Peso', aliases: ['peso'], icon: 'scale' },
  { label: 'Dimensiones', aliases: ['dimensiones', 'dimensiones del tablero'], icon: 'maximize' },
  { label: 'Material', aliases: ['material'], icon: 'layers' },
];

function knownLabel(label) {
  return priorities.find((item) => item.aliases.includes(normalize(label)));
}

function splitFeature(feature) {
  const match = cleanFeature(feature).match(/^([^:]{1,40}):\s*(.+)$/);
  return match ? [match[1].trim(), match[2].trim().replace(/[.!。]+$/, '')] : null;
}

function pairKey(label, value) {
  return `${normalize(knownLabel(label)?.label || label)}|${normalize(value)}`;
}

// Derived highlights are display-only. Original product data remains unchanged.
export function productPresentation(product) {
  const features = Array.isArray(product.features) ? product.features.filter((f) => typeof f === 'string').map(cleanFeature).filter(Boolean) : [];
  const cards = productDetailCards(product);
  const highlighted = cards.slice(0, 4);
  const used = new Set(cards.map(([label, value]) => pairKey(label, value)));

  if (highlighted.length < 4) {
    const candidates = features.map(splitFeature).filter(Boolean)
      .map(([label, value]) => ({ label, value, known: knownLabel(label) }))
      .filter(({ value, known }) => known && value.length <= 90);
    candidates.sort((a, b) => priorities.indexOf(a.known) - priorities.indexOf(b.known));
    for (const { value, known } of candidates) {
      if (highlighted.length >= 4) break;
      const key = pairKey(known.label, value);
      if (used.has(key) || highlighted.some(([label]) => normalize(label) === normalize(known.label))) continue;
      highlighted.push([known.label, value, known.icon]);
      used.add(key);
    }
  }

  const remaining = features.filter((feature) => {
    const pair = splitFeature(feature);
    return !pair || !used.has(pairKey(...pair));
  });
  return { highlighted, additionalCards: cards.slice(4), features: remaining };
}
