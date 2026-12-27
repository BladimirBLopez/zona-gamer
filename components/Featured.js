'use client';
import { useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';
import Reveal from './Reveal';

const featuredIds = [19, 40, 33, 34, 20, 39, 41, 44];
export default function Featured({ products }) {
  const list = featuredIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', loop: true }, [
    Autoplay({ delay: 4000, stopOnInteraction: true }),
  ]);
  const prev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const next = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <section className="panel mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <Reveal className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Selección</p>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Productos <span className="text-accent">destacados</span></h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={prev} aria-label="Anterior" className="glass flex h-10 w-10 items-center justify-center rounded-xl transition hover:border-accent/50 active:scale-95">
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={next} aria-label="Siguiente" className="glass flex h-10 w-10 items-center justify-center rounded-xl transition hover:border-accent/50 active:scale-95">
            <ChevronRight size={20} />
          </button>
        </div>
      </Reveal>

      <div className="mt-6 overflow-hidden" ref={emblaRef}>
        <div className="-ml-3 flex">
          {list.map((p) => (
            <div key={p.id} className="min-w-0 shrink-0 grow-0 basis-[62%] pl-3 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
