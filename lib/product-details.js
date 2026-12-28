const icons = new Set(['monitor', 'sun', 'maximize', 'cpu', 'wifi', 'battery', 'sliders', 'scale', 'rotate', 'move', 'layers']);

export function productDetailCards(product = {}) {
  if (Array.isArray(product.cards)) {
    return product.cards.filter((row) => Array.isArray(row) && row[0] && row[1])
      .map(([label, value, icon]) => [String(label), String(value), icons.has(icon) ? icon : '']);
  }
  const specs = product.specs || {};
  return [
    ['Peso máximo', specs.soporta, 'scale'],
    ['Reclinación', specs.reclina, 'rotate'],
    ['Reposabrazos', specs.brazos, 'move'],
    ['Material', product.material, 'layers'],
  ].filter(([, value]) => value).map(([label, value, icon]) => [label, String(value), icon]);
}

export function parseProductDetailCards(input) {
  if (!Array.isArray(input) || input.length > 12) return null;
  const result = [];
  for (const row of input) {
    if (!Array.isArray(row) || row.length < 2 || row.length > 3 ||
      typeof row[0] !== 'string' || typeof row[1] !== 'string' ||
      !row[0].trim() || !row[1].trim() || row[0].trim().length > 80 || row[1].trim().length > 200 ||
      (row[2] != null && row[2] !== '' && !icons.has(row[2]))) return null;
    result.push([row[0].trim(), row[1].trim(), row[2] || '']);
  }
  return result;
}
