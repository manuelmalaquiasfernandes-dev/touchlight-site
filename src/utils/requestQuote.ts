export const QUOTE_MESSAGE = [
  'Olá,',
  '',
  'Gostaria de pedir um orçamento para o interface TouchLight.',
  '',
  'Empresa ou instituição: ',
  'Local: ',
  'Equipamento ou necessidades: ',
  '',
  'Obrigado.',
].join('\n');

export function prepareQuoteRequest() {
  window.dispatchEvent(new CustomEvent('touchlight:prefill-contact', {
    detail: { message: QUOTE_MESSAGE },
  }));
}
