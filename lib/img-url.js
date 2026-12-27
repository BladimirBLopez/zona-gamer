export function optImg(url, w = 600) {
  if (typeof url !== 'string') return url;
  if (!url.startsWith('https://res.cloudinary.com/')) return url;
  const marker = '/image/upload/';
  const i = url.indexOf(marker);
  if (i === -1) return url;
  const at = i + marker.length;
  // Si ya trae la optimizacion, se reemplaza para respetar el ancho pedido
  const rest = url.slice(at).replace(/^f_auto,q_auto(,c_limit)?,w_\d+\//, '');
  return url.slice(0, at) + 'f_auto,q_auto,c_limit,w_' + w + '/' + rest;
}
