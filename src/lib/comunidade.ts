/** Link do canal do WhatsApp (https://whatsapp.com/channel/…). Vazio = o convite não aparece na página inicial. */
export const CANAL_WHATSAPP: string = '';

const SPONSORS = 'https://github.com/sponsors/vieiraes';
/**
 * Convite para apoiar pelo GitHub Sponsors (rodapé e /sobre/#apoiar). Vazio = o convite não aparece.
 * Desligado até o GitHub aprovar o perfil: aí basta trocar por `= SPONSORS`. NEXT_PUBLIC_PREVIA_APOIO=1 liga só para conferir em localhost.
 */
export const LINK_APOIO: string = process.env.NEXT_PUBLIC_PREVIA_APOIO === '1' ? SPONSORS : '';
