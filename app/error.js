'use client';

export default function GlobalError({ reset }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center bg-[#07070a] px-6 text-center text-white">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#fb466c]">
        Zona Gamer
      </p>
      <h1 className="mt-4 text-3xl font-bold">No pudimos cargar la tienda</h1>
      <p className="mt-3 text-gray-400">
        Ocurrió un problema al consultar la información. Intenta nuevamente en unos momentos.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-7 rounded-xl bg-[#fb466c] px-5 py-3 font-semibold text-white transition hover:bg-[#e8325a]"
      >
        Intentar de nuevo
      </button>
    </main>
  );
}
