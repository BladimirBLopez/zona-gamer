export default function Marcas({ products }) {
  const brands = [...new Set(products.map((p) => p.brand).filter(Boolean))];
  if (brands.length < 2) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">Marcas en la tienda</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
        {brands.map((b) => (
          <li key={b} className="glass rounded-full px-5 py-2 font-display text-sm font-bold uppercase tracking-widest">{b}</li>
        ))}
      </ul>
    </section>
  );
}
