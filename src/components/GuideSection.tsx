export function GuideSection() {
  const steps = [
    { title: '1. Preparar o show', body: 'Cria um novo show ou abre um ficheiro guardado. No Patch, confirma o perfil, o universo e a morada de cada equipamento.' },
    { title: '2. Verificar a prontidão', body: 'Abre Diagnóstico na consola. Se duas moradas partilharem canais, confirma se os equipamentos devem responder juntos. Se não, altera uma morada no Patch. O diagnóstico não envia DMX.' },
    { title: '3. Associar um tablet', body: 'Liga o PC principal à interface DMX e abre Partilha LAN e ativa a partilha. No tablet, abre Associar dispositivo, procura e escolhe o PC. Para usar cabo USB como rede, os dispositivos precisam de suporte a partilha de Internet por USB e de conseguir comunicar na mesma rede.' },
    { title: '4. Guardar e testar', body: 'Guarda o show antes de desligar. Confirma no local a ligação física e a resposta dos equipamentos com segurança. O diagnóstico de moradas não verifica cabos nem luminárias.' },
  ];
  return (
    <section id="guia" className="scroll-mt-20 border-t border-white/10 py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <p className="text-sm text-amber-400">Guia rápido</p>
        <h2 className="mt-2 text-3xl font-bold text-white">Começar com o TouchLight</h2>
        <p className="mt-3 text-neutral-300">Abre cada passo quando precisares de ajuda.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            { file: 'diagnostico', title: 'Verificar as moradas' },
            { file: 'associar-tablet', title: 'Associar um tablet' },
          ].map(video => (
            <article key={video.file} className="overflow-hidden rounded-lg border border-white/15 bg-[#0f131b]">
              <video controls playsInline preload="none" className="w-full aspect-video"
                poster={'./tutorials/' + video.file + '.png'}
                aria-label={video.title + ' · guia ilustrado'}>
                <source src={'./tutorials/' + video.file + '.mp4'} type="video/mp4" />
                O vídeo não está disponível neste navegador. Consulta os passos abaixo.
              </video>
              <h3 className="p-3 font-semibold text-amber-300">{video.title}</h3>
            </article>
          ))}
        </div>
        <div className="mt-6 space-y-3">
          {steps.map(step => (
            <details key={step.title} className="rounded-lg border border-white/15 bg-[#0f131b] p-4">
              <summary className="cursor-pointer font-semibold text-amber-300">{step.title}</summary>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">{step.body}</p>
            </details>
          ))}
        </div>
        <h3 className="mt-9 text-xl font-semibold text-white">Compatibilidade</h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-300">Windows e macOS podem alojar a consola desktop quando a respetiva versão está instalada. No iPhone e iPad, o acesso pelo navegador à consola do PC depende da rede e das permissões do sistema. Não contes com acesso USB DMX direto pelo Safari. Confirma a disponibilidade dos instaladores na secção de downloads.</p>
      </div>
    </section>
  );
}

