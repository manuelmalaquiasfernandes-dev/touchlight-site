import { ArrowUpRight, Boxes, Mic2, Music2, Speaker, Workflow } from 'lucide-react';

const categories = [
  { title: 'Músicos em palco', count: '11 modelos', detail: 'Guitarristas, baterista, baixista, teclista, DJ e instrumentistas.', icon: Music2, color: 'text-amber-300', border: 'border-amber-400/40', glow: 'from-amber-400/15' },
  { title: 'Voz e microfones', count: '3 modelos', detail: 'Vocalistas, guitarra com voz e microfone com suporte.', icon: Mic2, color: 'text-fuchsia-300', border: 'border-fuchsia-400/40', glow: 'from-fuchsia-400/15' },
  { title: 'Som profissional', count: '5 modelos', detail: 'Colunas, subwoofer, line array e monitores de chão.', icon: Speaker, color: 'text-cyan-300', border: 'border-cyan-400/40', glow: 'from-cyan-400/15' },
  { title: 'Estruturas de palco', count: '6 modelos', detail: 'Truss, estrados, torre, flight case e barreiras.', icon: Workflow, color: 'text-emerald-300', border: 'border-emerald-400/40', glow: 'from-emerald-400/15' },
  { title: 'Instrumentos e DJ', count: '5 modelos', detail: 'Mesa de DJ, saxofone, trompete, violino e violoncelo.', icon: Boxes, color: 'text-violet-300', border: 'border-violet-400/40', glow: 'from-violet-400/15' },
  { title: 'Rigging', count: '6 modelos', detail: 'Truss circular, totem, cubo, motor, escada e guarda-corpos.', icon: Workflow, color: 'text-sky-300', border: 'border-sky-400/40', glow: 'from-sky-400/15' },
  { title: 'Vídeo e cenografia', count: '5 modelos', detail: 'Ecrã LED, cortina, arco cenográfico, bola de espelhos e tela de projeção.', icon: Boxes, color: 'text-rose-300', border: 'border-rose-400/40', glow: 'from-rose-400/15' },
  { title: 'Efeitos especiais', count: '4 modelos', detail: 'Máquinas de fumo, faíscas, CO₂ e chamas para planear o cenário.', icon: Music2, color: 'text-orange-300', border: 'border-orange-400/40', glow: 'from-orange-400/15' },
  { title: 'Backline e FOH', count: '5 modelos', detail: 'Amplificadores, régie de luz, mesa de som e rack técnico.', icon: Speaker, color: 'text-lime-300', border: 'border-lime-400/40', glow: 'from-lime-400/15' },
  { title: 'Eventos e público', count: '7 modelos', detail: 'Bailarina, oradora, participante, púlpito, mesa de gala, cadeiras e câmara de broadcast.', icon: Mic2, color: 'text-indigo-300', border: 'border-indigo-400/40', glow: 'from-indigo-400/15' },
] as const;

export function StageLibrarySection() {
  return <section id="modelos-palco" className="relative border-b border-white/10 py-16 sm:py-24 bg-[radial-gradient(ellipse_at_18%_20%,rgba(29,78,107,0.18),transparent_48%),radial-gradient(ellipse_at_82%_75%,rgba(104,58,139,0.13),transparent_45%)]">
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">BIBLIOTECA DE PALCO 3D</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div><h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Constrói o teu palco</h2><p className="mt-3 max-w-2xl text-neutral-300">57 modelos 3D GLB e objetos paramétricos de palco (coro em estrado ou chão, músicos, microfones ajustáveis e truss) para compor o cenário do espetáculo.</p></div>
        <a href="#testar" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-4 text-sm font-semibold text-cyan-100 hover:bg-cyan-400/20">Explorar na demonstração <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ title, count, detail, icon: Icon, color, border, glow }) => <article key={title} className={`rounded-xl border ${border} bg-gradient-to-br ${glow} via-[#131a25] to-[#0d1119] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.16)]`}>
          <Icon className={color} size={24} aria-hidden="true" /><h3 className="mt-5 text-lg font-semibold text-white">{title}</h3><p className={`mt-1 text-xs font-medium ${color}`}>{count}</p><p className="mt-3 text-sm leading-6 text-neutral-300">{detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}
