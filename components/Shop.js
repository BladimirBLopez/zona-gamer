'use client';
import Link from 'next/link';
import Hero from './Hero';
import Anuncio from './Anuncio';
import Presupuesto from './Presupuesto';
import TrustBar from './TrustBar';
import Mundos from './Mundos';
import Marcas from './Marcas';
import Featured from './Featured';
import HomeCategories from './HomeCategories';

export default function Shop({ products }) {
  return (
    <>
      <Anuncio />
      <Hero products={products} />
      <TrustBar />
      <Mundos products={products} />
      <HomeCategories products={products} />
      <Featured products={products} />
      <Presupuesto products={products} />
      <Marcas products={products} />

      <div className="mx-auto max-w-7xl px-4 pb-12 text-center">
        <Link
          href="/catalogo"
          className="inline-flex items-center justify-center rounded-xl bg-accent px-7 py-3 font-bold text-white transition hover:opacity-90"
        >
          Explorar todos los productos →
        </Link>
      </div>
    </>
  );
}
