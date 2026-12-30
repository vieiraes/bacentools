// Changelog do BacenTools para quem usa o site. A versão do topo é a do package.json (um teste confere):
// ao subir a versão, acrescente aqui o que mudou, em linguagem de usuário.

export type TipoNovidade = 'novo' | 'regras' | 'melhoria' | 'correcao';

export const ROTULO_TIPO: Record<TipoNovidade, string> = {
  novo: 'Novo',
  regras: 'Regras do BCB',
  melhoria: 'Melhoria',
  correcao: 'Correção',
};

/** Quem contribuiu: usuário do GitHub e número da issue ou do pull request */
export interface Contribuicao { nome: string; numero: number }
export interface Novidade { tipo: TipoNovidade; texto: string; link?: string }
export interface Versao { versao: string; data: string; titulo: string; itens: Novidade[]; contribuicoes?: Contribuicao[] }

export const VERSOES: Versao[] = [
  {
    versao: '0.3.2',
    data: '2026-12-30',
    titulo: 'Página inicial que recolhe e contato pelo WhatsApp',
    itens: [
      { tipo: 'novo', texto: 'Página inicial: recolha e expanda as seções Reforma Tributária, Pix e SPB/TED.' },
      { tipo: 'melhoria', texto: 'Contato direto pelo WhatsApp na página Sobre, no lugar do formulário de e-mail.', link: '/sobre/#contato' },
    ],
  },
  {
    versao: '0.3.1',
    data: '2026-12-29',
    titulo: 'Split payment em destaque nas mensagens do SPB',
    itens: [
      { tipo: 'melhoria', texto: 'Mensagens STR0008 e STR0008R2: o grupo do split payment aparece em destaque, com a regra de preenchimento.', link: '/spb/mensagens/#STR0008' },
    ],
    contribuicoes: [{ nome: 'pedro-joaquim244', numero: 15 }, { nome: 'RosApr', numero: 17 }],
  },
  {
    versao: '0.3.0',
    data: '2026-12-29',
    titulo: 'Seção nova: Reforma Tributária',
    itens: [
      { tipo: 'novo', texto: 'Reforma Tributária explicada em linguagem simples, com o adiamento da cobrança para 1º/03/2027 e o que ainda falta definir.', link: '/reforma-tributaria/' },
      { tipo: 'novo', texto: 'Linha do tempo interativa de 2026 a 2033: o que muda em cada ano e o que isso pede dos sistemas.', link: '/reforma-tributaria/#linha-do-tempo' },
      { tipo: 'novo', texto: 'Calculadora da CBS e do IBS de uma venda, com alíquotas reduzidas e crédito das compras.', link: '/reforma-tributaria/#aliquotas' },
      { tipo: 'melhoria', texto: 'O menu e a página inicial têm uma área própria da Reforma Tributária, com o split payment dentro.' },
    ],
  },
  {
    versao: '0.2.3',
    data: '2026-12-29',
    titulo: 'Split payment atualizado com os manuais de dezembro',
    itens: [
      { tipo: 'regras', texto: 'Split payment conferido com o Manual de Operações 1.1.0 (Receita Federal e CGIBS, 21/12/2026). A fórmula da calculadora não mudou.', link: '/split-payment/' },
      { tipo: 'novo', texto: 'Split payment: do pagamento ao repasse, com os horários de corte de cada meio de pagamento.', link: '/split-payment/#repasse' },
      { tipo: 'novo', texto: 'Split payment: o que acontece com o tributo quando o pagamento é devolvido.', link: '/split-payment/#devolucoes' },
      { tipo: 'novo', texto: 'Split payment: lista dos documentos oficiais, com a versão e o que saiu em dezembro.', link: '/split-payment/#documentos' },
      { tipo: 'novo', texto: 'Página inicial: "O que há de novo", com as últimas mudanças do site, no lugar do cadastro de e-mail.' },
    ],
  },
  {
    versao: '0.2.2',
    data: '2026-12-29',
    titulo: 'Novidades do BCB de dezembro: certificados, Manual de Padrões 2.11.0, UX 8.0, limites noturnos e Catálogo 5.14',
    itens: [
      { tipo: 'regras', texto: 'O que muda em 2027: troca dos certificados digitais do BCB no SPI, no DICT e no ARQ (ativar em produção até 08/01/2027).', link: '/mudancas-pix/#certificados-bcb-spi-dict' },
      { tipo: 'regras', texto: 'O que muda em 2027: Manual de Padrões para Iniciação do Pix 2.11.0, com novos status e webhooks das cobranças e o split tributário na API Pix, obrigatórios em 01/02/2027.', link: '/mudancas-pix/#padroes-2-11-0' },
      { tipo: 'regras', texto: 'O que muda em 2027: limite para usar o dinheiro recebido à noite, no fim de semana e no feriado (Resolução BCB nº 639/2026), a partir de 01/03/2027.', link: '/mudancas-pix/#limites-periodo-noturno' },
      { tipo: 'regras', texto: 'O que muda em 2027: Requisitos Mínimos para a Experiência do Usuário 8.0 (crédito no Pix, conta-salário e cobrança híbrida), a partir de 01/07/2027.', link: '/mudancas-pix/#ux-8-0' },
      { tipo: 'regras', texto: 'O que muda em 2027: calendário da versão 5.14 do Catálogo de Serviços do SFN, com produção em 26/06/2027 (STR e TED) e 27/06/2027 (SPI).', link: '/mudancas-pix/#catalogo-sfn-5-14' },
      { tipo: 'regras', texto: 'Split payment: a API Pix deixa de ser versão candidata e passa a ter prazo de implementação (01/02/2027).', link: '/split-payment/' },
      { tipo: 'correcao', texto: 'Link do Dicionário de Domínios trocado para a versão de 24/12/2026: a de 18/12 saiu do ar no site do BCB. Os valores dos domínios da TED não mudaram.', link: '/spb/links/' },
      { tipo: 'regras', texto: 'Gerador e decodificador de QR Code Pix conferidos com o Manual de Padrões 2.11.0: o BR Code não mudou.', link: '/decodificador-pix/' },
      { tipo: 'melhoria', texto: 'A página inicial mostra a data da última atualização do site.' },
    ],
  },
  {
    versao: '0.2.1',
    data: '2026-12-22',
    titulo: 'Dicionário de Domínios de 18/12 e dados atualizados',
    itens: [
      { tipo: 'regras', texto: 'Link do Dicionário de Domínios do Catálogo do SFN trocado para a versão de 18/12/2026 (a anterior saiu do ar no site do BCB). Os valores dos domínios da TED não mudaram.', link: '/spb/links/' },
      { tipo: 'melhoria', texto: 'Links oficiais: cada documento com versão mostra a data em que conferimos no BCB que ela é a vigente.', link: '/links-pix/' },
      { tipo: 'regras', texto: 'Links oficiais: descrição do Manual de Segurança do SFN, Volume II, mais precisa (certificados, origem de acesso e revogação, conferidos no documento).', link: '/spb/links/' },
      { tipo: 'melhoria', texto: 'Quem contribui pelo GitHub agora aparece com crédito nesta página.' },
      { tipo: 'melhoria', texto: 'Bancos e participantes do Pix com a cópia mais recente dos dados do BCB.' },
    ],
    contribuicoes: [{ nome: 'victorvlr', numero: 3 }],
  },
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
    contribuicoes: [{ nome: 'victorvlr', numero: 3 }],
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
