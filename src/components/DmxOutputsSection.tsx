import { Cable, Split } from 'lucide-react';

export function DmxOutputsSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8" aria-labelledby="dmx-outputs-title">
      <div className="rounded-2xl border border-white/10 bg-[#11151d]/90 p-6 sm:p-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-amber-400">Ligação DMX</p>
        <h2 id="dmx-outputs-title" className="text-2xl font-bold text-white sm:text-3xl">Escolhe como usar as duas saídas XLR</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-300">Adapta o TouchLight ao teu setup: duas linhas independentes ou o mesmo sinal nas duas saídas.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-white/10 bg-[#0b0e14] p-5">
            <Cable aria-hidden="true" className="mb-3 h-6 w-6 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">Dois universos</h3>
            <p className="mt-2 text-base leading-6 text-slate-300">Cada XLR pode transportar um universo DMX diferente, para controlar mais equipamentos em linhas separadas.</p>
          </article>
          <article className="rounded-xl border border-white/10 bg-[#0b0e14] p-5">
            <Split aria-hidden="true" className="mb-3 h-6 w-6 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">Modo splitter</h3>
            <p className="mt-2 text-base leading-6 text-slate-300">As duas saídas XLR repetem o universo 1 para distribuir o mesmo sinal por duas linhas.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
