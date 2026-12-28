'use client';
import Hero from './Hero';
import Presupuesto from './Presupuesto';
import TrustBar from './TrustBar';
import Marcas from './Marcas';
import Featured from './Featured';
import HomeCategories from './HomeCategories';

export default function Shop({ products }) {
  return (
    <>
      <Hero products={products} />
      <TrustBar />
      <HomeCategories products={products} />
      <Featured products={products} />
      <Presupuesto products={products} />
      <Marcas products={products} />
    </>
  );
}
