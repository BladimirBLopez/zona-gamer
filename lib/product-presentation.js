import { productDetailCards } from './product-details';

export const cleanFeature = (value) => String(value ?? '').trim().replace(/^(?:[\u2022*•●▪–-]\s*)+/, '').trim();
const normalize = (value) => cleanFeature(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[.!。]+$/, '').replace(/\s+/g, ' ').trim();
const compact = (value) => normalize(value).replace(/\b(?:de|del|la|el|con|por|hasta|incluye|para)\b/g, ' ').replace(/[^a-z0-9]+/g, '');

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
  { label: 'Lumbar', aliases: ['lumbar', 'soporte lumbar'], icon: 'layers' },
  { label: 'Cervical', aliases: ['cervical', 'reposacabezas'], icon: 'layers' },
  { label: 'Base', aliases: ['base'], icon: 'layers' },
  { label: 'Grosor', aliases: ['grosor'], icon: 'layers' },
  { label: 'Bordes', aliases: ['bordes'], icon: 'layers' },
];

function knownLabel(label) {
  const key = normalize(label);
  return priorities.find((item) => item.aliases.some((alias) => key === alias || key.endsWith(' ' + alias)));
}

function splitFeature(feature) {
  const match = cleanFeature(feature).match(/^([^:]{1,40}):\s*(.+)$/);
  return match ? [match[1].trim(), match[2].trim().replace(/[.!。]+$/, '')] : null;
}

function pairKey(label, value) {
  return `${normalize(knownLabel(label)?.label || label)}|${normalize(value)}`;
}

function featureCoveredByCard(feature, card) {
  const featureKey = compact(feature);
  const cardKey = compact(card[0] + ' ' + card[1]);
  return cardKey.length >= 7 && (featureKey.includes(cardKey) || cardKey.includes(featureKey));
}

function repeatedInDescription(feature, description) {
  const featureKey = compact(feature);
  if (!featureKey || featureKey.length < 8) return false;
  const descriptionKey = compact(description);
  if (descriptionKey.includes(featureKey)) return true;

  const pair = splitFeature(feature);
  if (!pair) return false;
  const known = knownLabel(pair[0]);
  const valueKey = compact(pair[1]);
  if (!known || valueKey.length < 3 || !descriptionKey.includes(valueKey)) return false;
  return known.aliases.some((alias) => descriptionKey.includes(compact(alias)));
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

  const seen = new Set();
  const remaining = features.filter((feature) => {
    const featureKey = compact(feature);
    if (!featureKey || seen.has(featureKey)) return false;
    seen.add(featureKey);
    if (product.description && repeatedInDescription(feature, product.description)) return false;
    if (cards.some((card) => featureCoveredByCard(feature, card))) return false;
    const pair = splitFeature(feature);
    return !pair || !used.has(pairKey(...pair));
  });
  return { highlighted, additionalCards: cards.slice(4), features: remaining };
}
