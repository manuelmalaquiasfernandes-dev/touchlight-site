import { FormEvent, useEffect, useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';

interface ContactSectionProps {
  prefillMessage: string;
  prefillToken: number;
}

async function copyTextToClipboard(value: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Continua para o fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ContactSection({ prefillMessage, prefillToken }: ContactSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [lastMailtoUrl, setLastMailtoUrl] = useState<string | null>(null);
  const [lastBodyText, setLastBodyText] = useState<string>('');

  useEffect(() => {
    if (prefillToken > 0 && prefillMessage) {
      setMessage(prefillMessage);
      setErrors((prev) => ({ ...prev, message: undefined }));
      setLastMailtoUrl(null);
    }
  }, [prefillMessage, prefillToken]);

  const handleCopyEmail = async () => {
    const success = await copyTextToClipboard(TOUCHLIGHT_CONFIG.email);
    if (success) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  const handleCopySummary = async () => {
    if (!lastBodyText) return;
    const success = await copyTextToClipboard(lastBodyText);
    if (success) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedOrg = organization.trim();
    const trimmedMessage = message.trim();

    const nextErrors: { name?: string; message?: string } = {};
    if (!trimmedName) {
      nextErrors.name = 'Por favor, indique o seu nome.';
    }
    if (!trimmedMessage) {
      nextErrors.message = 'Por favor, escreva a sua mensagem.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const subject = trimmedOrg
      ? `Contacto TouchLight — ${trimmedName} (${trimmedOrg})`
      : `Contacto TouchLight — ${trimmedName}`;

    const bodyLines: string[] = [`Nome: ${trimmedName}`];
    if (trimmedOrg) {
      bodyLines.push(`Escola / Empresa / Banda: ${trimmedOrg}`);
    }
    bodyLines.push('', 'Mensagem:', trimmedMessage);

    const body = bodyLines.join('\n');
    const mailtoUrl = `mailto:${TOUCHLIGHT_CONFIG.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setLastMailtoUrl(mailtoUrl);
    setLastBodyText(body);

    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <section id="contacto" className="py-16 sm:py-22 lg:py-28">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs font-medium text-[#f59e0b] tracking-wide mb-3">
            03. Contacto
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-[-0.02em] leading-[1.15] text-balance">
            Pedir orçamento ou falar com a equipa TouchLight
          </h2>
          <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-neutral-300 leading-relaxed">
            Envie-nos uma mensagem para pedir orçamento da interface DMX512 USB-C, solicitar
            acesso às versões mais recentes ou tirar dúvidas técnicas.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-stretch">
          {/* Cartão em Destaque com E-mail */}
          <div className="lg:col-span-5 bg-[#0f131b] border border-white/[0.09] rounded-xl p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#f59e0b] mb-3">
                E-mail Oficial
              </p>

              <a
                href={`mailto:${TOUCHLIGHT_CONFIG.email}`}
                className="block text-lg sm:text-2xl font-semibold text-white hover:text-[#f59e0b] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
              >
                {TOUCHLIGHT_CONFIG.email}
              </a>

              <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                Resposta direta para pedidos de interface USB-C, demonstrações presenciais ou
                remotas e apoio na configuração do seu sistema de iluminação.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 min-h-[46px] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] ${
                    copiedEmail
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#080a0f]'
                  }`}
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Copiar E-mail
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${TOUCHLIGHT_CONFIG.email}`}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 min-h-[46px] text-sm font-medium text-neutral-100 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  <Mail className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                  Abrir E-mail
                </a>
              </div>
            </div>

            <div className="mt-7 sm:mt-8 pt-6 border-t border-white/[0.07] space-y-2.5 text-sm text-neutral-400">
              <p className="text-xs font-medium text-neutral-300">
                Em que podemos ajudar:
              </p>
              <ul className="space-y-2 text-[13px] text-neutral-400">
                <li>Orçamento da Interface DMX512 USB-C (2 Universos)</li>
                <li>Instalações para escolas, auditórios, teatros e bandas</li>
                <li>Acesso ao TouchLight.exe (Windows) e App Android USB-C</li>
              </ul>
            </div>
          </div>

          {/* Formulário Simples (mailto) */}
          <div className="lg:col-span-7 bg-[#0f131b] border border-white/[0.09] rounded-xl p-5 sm:p-7 lg:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-neutral-200 mb-2"
                >
                  Nome <span className="text-[#f59e0b]" aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="O seu nome"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className="w-full px-4 py-3 text-base sm:text-sm text-white placeholder:text-neutral-500 bg-[#080a0f] border border-white/[0.12] rounded-lg focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b] transition-colors"
                />
                {errors.name && (
                  <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-red-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <label
                    htmlFor="contact-org"
                    className="block text-sm font-medium text-neutral-200"
                  >
                    Escola / Empresa / Banda
                  </label>
                  <span className="text-xs text-neutral-500">Opcional</span>
                </div>
                <input
                  id="contact-org"
                  name="organization"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Ex.: Escola, Auditório, Banda ou Empresa de Eventos"
                  className="w-full px-4 py-3 text-base sm:text-sm text-white placeholder:text-neutral-500 bg-[#080a0f] border border-white/[0.12] rounded-lg focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-neutral-200 mb-2"
                >
                  Mensagem <span className="text-[#f59e0b]" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Escreva o seu pedido de orçamento, dúvida técnica ou pedido de acesso..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full px-4 py-3 text-base sm:text-sm text-white placeholder:text-neutral-500 bg-[#080a0f] border border-white/[0.12] rounded-lg focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b] transition-colors resize-y min-h-[128px]"
                />
                {errors.message && (
                  <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-4">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[48px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f131b]"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Enviar por E-mail
                </button>

                <span className="text-xs text-neutral-500 text-center sm:text-left">
                  Abre a sua aplicação de e-mail com os dados preenchidos.
                </span>
              </div>

              {lastMailtoUrl && (
                <div
                  role="status"
                  className="rounded-lg bg-white/[0.03] border border-white/[0.09] p-4 text-xs sm:text-[13px] text-neutral-300 space-y-2.5"
                >
                  <p>
                    O cliente de e-mail foi aberto com a mensagem pronta para{' '}
                    <span className="text-white font-medium break-all">{TOUCHLIGHT_CONFIG.email}</span>.
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={lastMailtoUrl}
                      className="text-[#f59e0b] hover:text-[#fbbf24] font-medium underline underline-offset-4"
                    >
                      Abrir novamente no cliente de e-mail
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary()}
                      className="text-neutral-300 hover:text-white font-medium underline underline-offset-4"
                    >
                      {copiedSummary ? 'Texto copiado!' : 'Copiar texto da mensagem'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
