// Changelog do BacenTools para quem usa o site. A versão do topo é a do package.json (um teste confere):
// ao subir a versão, acrescente aqui o que mudou, em linguagem de usuário.

export type TipoNovidade = 'novo' | 'regras' | 'melhoria' | 'correcao';

export const ROTULO_TIPO: Record<TipoNovidade, string> = {
  novo: 'Novo',
  regras: 'Regras do BCB',
  melhoria: 'Melhoria',
  correcao: 'Correção',
};

export interface Novidade { tipo: TipoNovidade; texto: string; link?: string }
export interface Versao { versao: string; data: string; titulo: string; itens: Novidade[] }

export const VERSOES: Versao[] = [
  {
    versao: '0.2.0',
    data: '2026-12-08',
    titulo: 'Regras do Pix de 2027, split payment, CNPJ alfanumérico e DICT 2.13.0',
    itens: [
      { tipo: 'novo', texto: 'O que muda no Pix em 2027: as regras já publicadas pelo BCB, com a data e a contagem de dias, em destaque na página inicial.', link: '/mudancas-pix/' },
      { tipo: 'novo', texto: 'Split payment da Reforma Tributária: como a CBS e o IBS saem do pagamento entre empresas, a calculadora do valor segregado e o validador do bloco de tributo da pacs.008 e da pain.013.', link: '/split-payment/' },
      { tipo: 'novo', texto: 'Gerador e validador de CNPJ alfanumérico, com o cálculo do dígito verificador passo a passo.', link: '/cnpj-alfanumerico/' },
      { tipo: 'novo', texto: 'Simulador do DICT: consulta com chave em formato inválido (HTTP 400), que também gasta uma ficha.', link: '/simulador-dict/' },
      { tipo: 'novo', texto: 'Versão do site no rodapé e esta página de novidades.' },
      { tipo: 'regras', texto: 'Catálogo de erros atualizado para a API do DICT 2.13.0: erro AccountTypeInvalid (conta-salário não pode ter chave Pix) e regra de contagem de fichas para respostas 400 e 5XX.', link: '/erros-pix/dict-400-account-type-invalid/' },
      { tipo: 'regras', texto: 'Regulamento Pix conferido com as Resoluções BCB 587, 597 e 603/2026.' },
      { tipo: 'regras', texto: 'Links oficiais: Manual de Segurança do SFN 6.01 (volumes I e II) e API do DICT 2.13.0.', link: '/spb/links/' },
      { tipo: 'regras', texto: 'SPB e TED conferidos com o BCB: mensagens, domínios, erros e grade horária do STR sem mudança (Catálogo 5.13).' },
      { tipo: 'correcao', texto: 'A página não pula mais para o lado ao abrir um menu ou uma lista de seleção.' },
    ],
  },
  {
    versao: '0.1.0',
    data: '2026-10-29',
    titulo: 'O novo BacenTools',
    itens: [
      { tipo: 'novo', texto: 'Bancos, participantes do Pix, informes do SPI e do STR e simulador de fichas do DICT num site só, com cópia diária dos dados do BCB.' },
      { tipo: 'novo', texto: 'Cenários animados e catálogo de erros do Pix com a fonte oficial do BCB, e uma página por código de erro.', link: '/cenarios-pix/' },
      { tipo: 'novo', texto: 'Gerador e decodificador de QR Code Pix e decodificador de EndToEndId e UUID.' },
      { tipo: 'novo', texto: 'Links oficiais do Pix, com verificação semanal automática de links quebrados.', link: '/links-pix/' },
      { tipo: 'novo', texto: 'Área SPB e TED: horário da TED, mensagens do STR campo a campo, domínios, códigos de erro, TED animada e montador de XML.', link: '/spb/' },
      { tipo: 'novo', texto: 'Newsletter "Mudou no Pix" e contato.' },
      { tipo: 'melhoria', texto: 'Contagem de visitas só com consentimento (LGPD) e proteção dos formulários contra abuso.' },
    ],
  },
];
