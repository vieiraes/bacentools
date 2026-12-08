// Mudanças de regras do Pix e do SPB já publicadas pelo BCB, com a data em que passam a valer.
// Conferido em 08/12/2026 nos textos das normas (API de normativos do site do BCB) e nos PDFs dos manuais
// (versões vigentes e pasta "versoes_futuras"). Cada item cita só o que está escrito na fonte.

export const MUDANCAS_CONFERIDAS_EM = '2026-12-08';

export interface FonteMudanca { titulo: string; url: string }

export interface Mudanca {
  id: string;
  /** Data em que passa a valer (AAAA-MM-DD). Ausente = sem data definida. */
  vigencia?: string;
  /** programada: publicada e ainda sem vigência; consulta: versão candidata; vigente: já vale (mudança recente). */
  situacao: 'programada' | 'consulta' | 'vigente';
  area: 'Pix' | 'DICT' | 'SPB';
  titulo: string;
  resumo: string;
  itens: string[];
  /** Quem precisa se preparar. */
  paraQuem: string;
  /** O que ainda não está definido nas fontes. */
  emAberto?: string;
  fontes: FonteMudanca[];
  /** Página do BacenTools sobre o assunto, se houver. */
  ferramenta?: { titulo: string; href: string };
}

const BCB = 'https://www.bcb.gov.br';
const norma = (tipo: 'Resolução BCB' | 'Instrução Normativa BCB', numero: number) =>
  `${BCB}/estabilidadefinanceira/exibenormativo?tipo=${encodeURIComponent(tipo)}&numero=${numero}`;
const FUTURAS = `${BCB}/content/estabilidadefinanceira/pix/Regulamento_Pix/versoes_futuras`;

export const MUDANCAS: Mudanca[] = [
  {
    id: 'cobranca-hibrida',
    vigencia: '2027-02-01',
    situacao: 'programada',
    area: 'Pix',
    titulo: 'Cobrança híbrida (Pix + boleto) e novas rejeições pelo PSP do recebedor',
    resumo: 'O Pix Cobrança com vencimento poderá ser apresentado junto com um boleto, e o PSP do recebedor ganha duas hipóteses novas para rejeitar um Pix.',
    itens: [
      'Cobrança híbrida (art. 11-AA): Pix Cobrança com vencimento que também pode ser paga pelo boleto comum ou pelo boleto de cobrança dinâmico não vinculado a ativo financeiro. É facultativa, e o PSP do recebedor precisa ser o emissor do boleto.',
      'Pago pelo boleto: o PSP do recebedor cancela o Pix Cobrança correspondente. Pago pelo Pix: o PSP do recebedor dá baixa do boleto na Base Centralizada (PCR) logo depois da confirmação da liquidação (Manual de Fluxos 2.2, seção 3).',
      'Art. 39, inciso IV (novo): o PSP do recebedor rejeita a ordem do Pix Automático que não bate com os parâmetros da cobrança, exceto quando iniciada por serviço de iniciação de pagamento.',
      'Art. 39, inciso V (novo): o PSP do recebedor rejeita o Pix quando a cobrança híbrida já foi paga pelo boleto ou o boleto dinâmico já foi vinculado a ativo financeiro.',
      'Art. 41-A, § 3º: se o Pix Cobrança for liquidado com a obrigação já paga pelo boleto, o PSP do recebedor devolve o valor inteiro ao pagador, com recursos próprios, em até 24 horas.',
      'Manual de Padrões (Anexo VIII da versão 2.11.0-rc1): novos status da cobrança com vencimento para a cobrança híbrida, com o mesmo prazo.',
      'Manual de Fluxos 2.2: sai do texto a referência ao Pix Agendado recorrente.',
    ],
    paraQuem: 'PSPs que emitem boleto e oferecem Pix Cobrança com vencimento; PSPs recebedores do Pix Automático; times de QA dos fluxos de rejeição e devolução.',
    emAberto: 'O Manual de Fluxos 2.2 não diz qual código de rejeição (pacs.002) o PSP do recebedor usa nas duas hipóteses novas do art. 39.',
    fontes: [
      { titulo: 'Resolução BCB nº 587/2026', url: norma('Resolução BCB', 587) },
      { titulo: 'Manual de Fluxos do Processo de Efetivação do Pix 2.2 (IN BCB nº 777/2026)', url: `${FUTURAS}/III_ManualdeFluxosdoProcessodeEfetivacaodoPix-versao2-2.pdf` },
      { titulo: 'Manual de Padrões para Iniciação do Pix 2.11.0-rc1, Anexo VIII', url: `${FUTURAS}/II_ManualdePadroesparaIniciacaodoPix-versao2-11-rc.pdf` },
    ],
  },
  {
    id: 'marcacao-fraude-comunicacao',
    vigencia: '2027-02-01',
    situacao: 'programada',
    area: 'DICT',
    titulo: 'Aviso ao usuário marcado por fundada suspeita de fraude',
    resumo: 'Quem cria a marcação de fundada suspeita de fraude no DICT passa a ter de avisar o usuário.',
    itens: [
      'Art. 78-HB, parágrafo único: o participante que criar a marcação comunica ao usuário, no mínimo, a data da marcação, a possibilidade de revisão e o canal para esclarecimentos e pedido de revisão.',
    ],
    paraQuem: 'PSPs que criam ou aceitam notificações de infração e marcações de fraude no DICT.',
    fontes: [{ titulo: 'Resolução BCB nº 587/2026', url: norma('Resolução BCB', 587) }],
  },
  {
    id: 'ux-7-4',
    vigencia: '2027-03-01',
    situacao: 'programada',
    area: 'Pix',
    titulo: 'Requisitos Mínimos para a Experiência do Usuário 7.4',
    resumo: 'Novas mensagens e telas obrigatórias nos aplicativos, e o capítulo do autoatendimento do MED reescrito.',
    itens: [
      'Mensagem obrigatória quando o Pix não puder ser feito por marcação de fundada suspeita de fraude transacional (cap. 2, item 10 novo).',
      'Contatos favoritos: guardar a chave Pix usada e alertar o pagador se a identificação do recebedor mudar (cap. 3, item 11 novo; cap. 17, item 11 novo).',
      'Comprovantes: mostrar o nome fantasia da pessoa jurídica recebedora, quando existir, e proibição de propaganda, ofertas e links.',
      'QR Code estático e dinâmico: proibido mostrar a chave Pix entre os dados vindos do DICT e salvar os dados da conta do recebedor.',
      'Pix Automático: campo "Objeto do pagamento" em destaque nas notificações, autorizações, histórico e comprovantes.',
      'Extrato: devoluções do MED identificadas pelo identificador da contestação, também para o usuário debitado.',
      'Capítulo 16 (autoatendimento MED) reformulado: triagem de elegibilidade antes de abrir a recuperação de valores, contestação do Pix Automático, consulta e cancelamento de contestações e comprovantes das devoluções.',
      'Itens renumerados nos capítulos 2, 3, 15 e 17: citações a "req. nº" da versão 7.3 mudam de número.',
    ],
    paraQuem: 'Times de produto, UX e QA dos aplicativos que oferecem Pix.',
    fontes: [{ titulo: 'Requisitos Mínimos para a Experiência do Usuário 7.4 (IN BCB nº 774/2026)', url: `${FUTURAS}/IV_RequisitosMinimosparaExperienciadoUsuario-versao7-4.pdf` }],
  },
  {
    id: 'credito-na-iniciacao',
    vigencia: '2027-07-01',
    situacao: 'programada',
    area: 'Pix',
    titulo: 'Oferta de crédito na hora de fazer o Pix',
    resumo: 'O PSP do pagador poderá oferecer crédito para pagar um Pix, em parcelas, com o recebedor recebendo o valor inteiro na hora.',
    itens: [
      'O recebedor recebe o Pix de forma imediata e integral, qualquer que seja o número de parcelas (art. 15-D).',
      'O crédito é contratado junto com o Pix e só vale se a transação for liquidada; cobre parte ou todo o valor, nunca mais que ele.',
      'Só com autorização prévia do pagador, que passa a valer 24 horas depois e pode ser retirada a qualquer momento (art. 15-F).',
      'Proibido em Pix agendado e em Pix Saque ou Pix Troco (art. 15-J). A oferta é facultativa e só pode ser feita por provedor de conta transacional; o crédito vem de instituição financeira autorizada.',
      'Devolução, inclusive pelo MED, de Pix com crédito: o valor devolvido vai inteiro para antecipar a quitação do crédito (art. 41-A, §§ 4º e 5º).',
      'Aplicativos de pessoa física precisam ter consulta das operações contratadas e um simulador (art. 15-N).',
      'O cheque especial continua podendo ser usado para fazer Pix (art. 7º-A).',
    ],
    paraQuem: 'PSPs do pagador que queiram oferecer crédito no Pix, iniciadores (pelas regras do Open Finance) e times de devolução e MED.',
    emAberto: 'A forma de identificar essas operações de crédito será definida em documento específico que o BCB ainda vai divulgar (art. 15-I).',
    fontes: [{ titulo: 'Resolução BCB nº 603/2026', url: norma('Resolução BCB', 603) }],
  },
  {
    id: 'participacao-e-pix-automatico-salario',
    vigencia: '2027-07-01',
    situacao: 'programada',
    area: 'Pix',
    titulo: 'Dispensa de participação obrigatória e jornadas do Pix Automático na conta-salário',
    resumo: 'Ajustes da Res. BCB nº 587/2026 com vigência em julho de 2027.',
    itens: [
      'Art. 3º, § 15: o BCB poderá dispensar a participação obrigatória no Pix considerando a natureza dos clientes e o modelo de negócios da instituição.',
      'Art. 11-S, § 3º: as jornadas de autorização do Pix Automático das alíneas "c" e "d" do art. 11-Q não se aplicam à conta-salário.',
    ],
    paraQuem: 'Instituições obrigadas a participar do Pix; PSPs que oferecem Pix Automático em conta-salário.',
    fontes: [{ titulo: 'Resolução BCB nº 587/2026', url: norma('Resolução BCB', 587) }],
  },
  {
    id: 'split-tributario',
    ferramenta: { titulo: 'Split payment: calculadora e validador do XML', href: '/split-payment/' },
    situacao: 'consulta',
    area: 'Pix',
    titulo: 'Split payment (Reforma Tributária) no Pix, na TED e no boleto',
    resumo: 'A CBS e o IBS separados automaticamente na liquidação, entre empresas e de forma facultativa. Os campos já estão nas mensagens do SPI e do STR; a data de início ainda não foi oficializada.',
    itens: [
      'Catálogo do SPI: o bloco "tributo" (documento fiscal e um registro para CBSSPLIT e outro para IBSSPLIT) entrou na pacs.008 e no camt.054 na versão 5.12.1 (produção em 28/06/2026) e está na pain.013 da versão 5.13.2.',
      'TED: grupo Split (VlrCBS, VlrIBS e CodDocFis) na STR0008 e na PAG0108 do Catálogo de Serviços do SFN 5.13.',
      'Manual de Operações do Split Payment 1.0.1 (Receita Federal e CGIBS): fase 1 "B2B Opcional", com o modelo Inteligente (Pix estático, TED e TEF, o pagador informa) e o Super Inteligente (Pix dinâmico, Pix Automático e boleto, o recebedor informa e a Plataforma Pública pode corrigir).',
      'Adesão facultativa para quem paga ou cobra, mas adequação obrigatória para todo PSP dos arranjos da fase 1.',
      'API Pix (Manual de Padrões 2.11.0-rc1): estruturas "tributo" e "valor líquido estimado" nas cobranças, com prazo "a definir".',
    ],
    paraQuem: 'PSPs pagadores e recebedores do Pix e da TED, emissores de QR Code dinâmico, boleto e Pix Automático, e times de QA desses fluxos.',
    emAberto: 'Não encontramos ato conjunto da Receita Federal e do CGIBS com a data de início da operação. Datas mês a mês que circulam na imprensa são de planejamento, não de norma.',
    fontes: [
      { titulo: 'Split Payment: Manual de Operações 1.0.1 (CGIBS)', url: 'https://www.cgibs.gov.br/upload/arquivos/202609/24101007-split-payment-manual-de-operacoes-v1-0-1.pdf' },
      { titulo: 'Catálogo de Mensagens do SPI 5.13.2', url: `${BCB}/content/estabilidadefinanceira/cedsfn/Catalogos/spi.5.13.2.zip` },
      { titulo: 'Manual de Padrões para Iniciação do Pix 2.11.0-rc1, Anexo VII', url: `${FUTURAS}/II_ManualdePadroesparaIniciacaodoPix-versao2-11-rc.pdf` },
    ],
  },
  {
    id: 'seguranca-sfn-6-01',
    vigencia: '2026-11-09',
    situacao: 'vigente',
    area: 'SPB',
    titulo: 'Manual de Segurança do SFN 6.01',
    resumo: 'Volumes I (aspectos gerais) e II (segurança do Pix) atualizados; a versão 6.00 saiu do ar.',
    itens: ['Publicado com o Documento de Requisitos Técnicos aprovado em 09/11/2026.'],
    paraQuem: 'Participantes da RSFN, do STR e do SPI.',
    fontes: [{ titulo: 'Comunicação eletrônica de dados no SFN', url: `${BCB}/estabilidadefinanceira/comunicacaodados` }],
  },
  {
    id: 'dict-2-13-0',
    vigencia: '2026-10-26',
    situacao: 'vigente',
    area: 'DICT',
    titulo: 'API do DICT 2.13.0',
    resumo: 'Erro novo para conta-salário, nova razão de reivindicação e regras de contagem mais claras.',
    itens: [
      'Erro AccountTypeInvalid (400): não se cria vínculo nem reivindicação para conta do tipo SLRY (conta-salário).',
      'Razão COURT_ORDER (ordem judicial) no cancelamento de reivindicação; nesse caso, só o doador cancela a de posse.',
      'Regex alfanuméricos: ISPB (^[A-Z0-9]{8}$), CNPJ (^[A-Z0-9]{12}[0-9]{2}$) e número da conta (^[A-Z0-9]{1,20}$).',
      'Contagem de fichas: resposta 400 tira o mesmo que a 200; 5XX não tira nada.',
      'Valor padrão de MonitorAccount no reembolso passou a ser false.',
    ],
    paraQuem: 'PSPs com acesso ao DICT.',
    fontes: [{ titulo: 'Changelog da API do DICT', url: `${BCB}/content/estabilidadefinanceira/pix/changelog.html` }],
  },
  {
    id: 'apostas-quota-fixa',
    vigencia: '2026-09-30',
    situacao: 'vigente',
    area: 'Pix',
    titulo: 'Proibição de Pix para apostas de quota fixa',
    resumo: 'Participantes devem impedir transações destinadas a loterias de aposta de quota fixa.',
    itens: [
      'Art. 32, inciso XI: impedir o processamento, a liquidação e a viabilização dessas transações, exceto as necessárias para encerrar as operações e devolver valores aos apostadores (MP nº 1.394/2026, art. 14).',
    ],
    paraQuem: 'Todos os participantes do Pix.',
    fontes: [{ titulo: 'Resolução BCB nº 597/2026', url: norma('Resolução BCB', 597) }],
  },
];

/** Programadas em ordem de data, depois as sem data (em consulta). */
export const PROGRAMADAS = MUDANCAS.filter((m) => m.situacao !== 'vigente').sort((a, b) => (a.vigencia ?? '9999').localeCompare(b.vigencia ?? '9999'));
/** Já valendo, da mais recente para a mais antiga. */
export const RECENTES = MUDANCAS.filter((m) => m.situacao === 'vigente').sort((a, b) => (b.vigencia ?? '').localeCompare(a.vigencia ?? ''));

/** Dias inteiros de `hoje` até `vigencia` (AAAA-MM-DD), no calendário de Brasília. Negativo = já passou. */
export function diasAte(vigencia: string, hoje: Date): number {
  const brasilia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(hoje); // AAAA-MM-DD
  return Math.round((Date.parse(`${vigencia}T00:00:00Z`) - Date.parse(`${brasilia}T00:00:00Z`)) / 86_400_000);
}

export const dataBR = (iso: string) => iso.split('-').reverse().join('/');

/** As próximas `n` datas com mudança programada e o que entra em cada uma (destaque da página inicial). */
export function proximasDatas(n: number): { vigencia: string; mudancas: Mudanca[] }[] {
  const porData = new Map<string, Mudanca[]>();
  for (const m of PROGRAMADAS) if (m.vigencia) porData.set(m.vigencia, [...(porData.get(m.vigencia) ?? []), m]);
  return [...porData.entries()].slice(0, n).map(([vigencia, mudancas]) => ({ vigencia, mudancas }));
}
