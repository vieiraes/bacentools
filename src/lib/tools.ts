// Registro único das ferramentas: menu, página inicial e sitemap leem daqui.
export interface Tool {
  path: string;
  title: string;
  short: string;
  description: string;
  icon: 'bank' | 'pix' | 'docs' | 'bucket' | 'flow' | 'qr' | 'qrAdd' | 'id' | 'link' | 'ted' | 'calendar' | 'cnpj' | 'split' | 'reforma';
  source: string;
  /** Ferramentas avulsas ficam num menu da barra do topo, com este nome curto */
  menu?: string;
  /** Área do site: Pix (padrão), Reforma Tributária ou SPB/TED, que têm menu e seção próprios */
  secao?: 'pix' | 'reforma' | 'spb';
}

export const TOOLS: Tool[] = [
  {
    path: '/bancos/',
    title: 'Bancos',
    short: 'Bancos',
    description: 'Busque instituições por nome, código COMPE ou ISPB, com logo e sede.',
    icon: 'bank',
    source: 'BrasilAPI (dados do BCB)',
  },
  {
    path: '/participantes-pix/',
    title: 'Participantes do Pix',
    short: 'Participantes Pix',
    description: 'Todas as instituições no Pix: modalidade, participação direta ou indireta e início da operação.',
    icon: 'pix',
    source: 'BrasilAPI (dados do BCB)',
  },
  {
    path: '/informes/',
    title: 'Informes SPI e STR',
    short: 'Informes',
    description: 'Os informes operacionais do SPI (Pix) e do STR publicados pelo Banco Central, com o PDF.',
    icon: 'docs',
    source: 'Banco Central do Brasil',
  },
  {
    path: '/cenarios-pix/',
    title: 'Cenários e erros do Pix',
    short: 'Erros do Pix',
    description: 'Veja o Pix passar pelo SPI e o que acontece em cada erro: quem rejeita, com qual código e o que mostrar ao usuário, com a fonte oficial do BCB.',
    icon: 'flow',
    source: 'Catálogo de Mensagens do SPI e manuais do Pix (BCB)',
  },
  {
    path: '/gerador-pix/',
    title: 'Gerador de QR Code Pix',
    short: 'Gerar QR Pix',
    description: 'Monte um QR Code Pix estático com chave, valor e txid: gera o Pix Copia e Cola e a imagem, conferidos pelas regras do Manual de Padrões do BCB.',
    icon: 'qrAdd',
    menu: 'Gerador de QR Code Pix',
    source: 'Manual de Padrões para Iniciação do Pix 2.11.0 (BCB)',
  },
  {
    path: '/decodificador-pix/',
    title: 'Decodificador de QR Code Pix',
    short: 'QR Code Pix',
    description: 'Cole um Pix Copia e Cola e veja chave, valor, txid, URL e CRC, com cada campo conferido contra o Manual de Padrões do BCB.',
    icon: 'qr',
    menu: 'Decodificador Pix (QR Code)',
    source: 'Manual de Padrões para Iniciação do Pix 2.11.0 (BCB)',
  },
  {
    path: '/identificadores-pix/',
    title: 'Decodificador de EndToEndId e UUID',
    short: 'EndToEndId',
    description: 'Descubra quem gerou um EndToEndId ou RtrId de devolução, quando (UTC e Brasília) e se o formato está certo. Também lê UUID, inclusive a data do v7.',
    icon: 'id',
    menu: 'Decodificador UUID v7 e EndToEndId',
    source: 'Catálogo de Mensagens do SPI 5.13.2 (BCB) e RFC 9562',
  },
  {
    path: '/links-pix/',
    title: 'Links oficiais do Pix',
    short: 'Links oficiais',
    description: 'Regulamento, manuais, instruções normativas, API Pix, especificação do DICT e estatísticas: os documentos oficiais do BCB num lugar só, com a versão vigente.',
    icon: 'link',
    menu: 'Links oficiais do Pix',
    source: 'Página "Normas sobre o Pix" do Banco Central',
  },
  {
    path: '/mudancas-pix/',
    title: 'O que muda no Pix em 2027',
    short: 'Mudanças 2027',
    description: 'As regras do Pix e do DICT já publicadas pelo BCB e a data em que passam a valer: cobrança híbrida, crédito no Pix, requisitos de UX 7.4, split tributário e o que mudou há pouco.',
    icon: 'calendar',
    menu: 'O que muda em 2027',
    source: 'Resoluções BCB 587, 597 e 603/2026 e manuais do Pix (BCB)',
  },
  {
    path: '/reforma-tributaria/',
    title: 'Reforma Tributária',
    short: 'Reforma Tributária',
    description: 'O que muda com a CBS, o IBS e o Imposto Seletivo, em linguagem simples: linha do tempo de 2026 a 2033, alíquotas, créditos, notas fiscais e o que muda no Pix, na TED e no boleto.',
    icon: 'reforma',
    menu: 'Entenda a reforma',
    secao: 'reforma',
    source: 'EC 132/2023, LC 214/2025, Receita Federal, CGIBS e Senado',
  },
  {
    path: '/split-payment/',
    title: 'Split payment da Reforma Tributária',
    short: 'Split payment',
    description: 'Como a CBS e o IBS saem do pagamento entre empresas no Pix, na TED e no boleto: os dois modelos, a calculadora do valor segregado e o validador do bloco de tributo da pacs.008 e da pain.013.',
    icon: 'split',
    menu: 'Split payment (CBS e IBS)',
    secao: 'reforma',
    source: 'Manual de Operações do Split Payment 1.1.0 (CGIBS) e Catálogo de Mensagens do SPI 5.13.2 (BCB)',
  },
  {
    path: '/cnpj-alfanumerico/',
    title: 'Gerador e validador de CNPJ alfanumérico',
    short: 'CNPJ alfanumérico',
    description: 'Gere CNPJs alfanuméricos ou numéricos válidos para teste e valide qualquer CNPJ, com o cálculo do dígito verificador passo a passo.',
    icon: 'cnpj',
    menu: 'CNPJ alfanumérico',
    source: 'Receita Federal (IN RFB nº 2.229/2024)',
  },
  {
    path: '/simulador-dict/',
    title: 'Simulador de fichas do DICT',
    short: 'Simulador DICT',
    description: 'Veja o balde de fichas (token bucket) das consultas de chave Pix: 200, 400, 404, 429 e devolução por pagamento.',
    icon: 'bucket',
    source: 'Especificação da API do DICT 2.13.0',
  },
];

// Área SPB e TED: menu próprio na barra do topo e seção própria na página inicial.
TOOLS.push(
  {
    path: '/spb/',
    title: 'SPB e TED: visão geral',
    short: 'Visão geral',
    description: 'O que é o SPB, o STR e a TED, o horário da TED agora (grade oficial do BCB) e as ferramentas de mensagens, XML e erros do STR.',
    icon: 'ted',
    menu: 'Visão geral e horário da TED',
    secao: 'spb',
    source: 'Banco Central (página do SPB e Grade de horários do SPB)',
  },
  {
    path: '/spb/ted/',
    title: 'Como funciona a TED',
    short: 'TED animada',
    description: 'Veja a TED passar pelo STR e pelo SITRAF: STR0008, respostas R1 e R2, fila por falta de saldo, agendamento, recusa com código de erro e devolução (STR0010).',
    icon: 'flow',
    menu: 'Como funciona a TED (animação)',
    secao: 'spb',
    source: 'Catálogo de Serviços do SFN 5.13 e Grade de horários do SPB',
  },
  {
    path: '/spb/mensagens/',
    title: 'Mensagens da TED',
    short: 'Mensagens',
    description: 'STR0008, STR0010, PAG0108 e PAG0111 campo a campo: tags, obrigatoriedade, formato, grupos "ou", domínios, regras e o envelope BCMSG, direto dos XSD oficiais.',
    icon: 'docs',
    menu: 'Mensagens da TED (STR0008, PAG0108…)',
    secao: 'spb',
    source: 'XSD do Catálogo de Serviços do SFN 5.13',
  },
  {
    path: '/spb/xml/',
    title: 'Montar e validar o XML da TED',
    short: 'XML da TED',
    description: 'Monte a STR0008 ou a STR0010 num formulário gerado do XSD oficial, ou cole um XML: o site confere estrutura, tipos, domínios e regras e diz com qual código o STR recusaria.',
    icon: 'qr',
    menu: 'Montar e validar XML',
    secao: 'spb',
    source: 'XSD e Dicionário de Regras do Catálogo de Serviços do SFN 5.13',
  },
  {
    path: '/spb/dominios/',
    title: 'Finalidades e domínios da TED',
    short: 'Domínios',
    description: 'Os valores vigentes dos campos da TED: finalidade (FinlddCli), código de devolução, situação do lançamento no STR e no SITRAF, tipo de conta e de pessoa.',
    icon: 'docs',
    menu: 'Finalidades e domínios',
    secao: 'spb',
    source: 'Dicionário de Domínios do Catálogo de Serviços do SFN',
  },
  {
    path: '/spb/erros/',
    title: 'Códigos de erro do STR e do SITRAF',
    short: 'Erros',
    description: 'Os códigos vigentes ESTR (STR), EPAG (SITRAF) e EGEN (gerais), com busca, uma página para cada código e como o erro volta na mensagem (sufixo E e CodErro).',
    icon: 'flow',
    menu: 'Códigos de erro (ESTR, EPAG, EGEN)',
    secao: 'spb',
    source: 'Relação de Códigos de Erros do Catálogo de Serviços do SFN',
  },
  {
    path: '/spb/links/',
    title: 'Links oficiais do SPB',
    short: 'Links do SPB',
    description: 'Catálogo de Serviços do SFN (volumes e XSD), Dicionário de Domínios, Relação de Erros, grade de horários, STR e Tesouro: os documentos oficiais do SPB num lugar só.',
    icon: 'link',
    menu: 'Links oficiais do SPB',
    secao: 'spb',
    source: 'Banco Central e Tesouro Nacional',
  },
);

export const secaoDe = (t: Tool) => t.secao ?? 'pix';

export const SITE = {
  name: 'BacenTools',
  url: 'https://bacentools.web.app',
  tagline: 'Ferramentas gratuitas do Pix e do Banco Central para POs, QAs e devs',
  repo: 'https://github.com/vieiraes/bacentools',
};

/** Crédito do projeto (Apache-2.0 + NOTICE): aparece na página Sobre, no rodapé e no JSON-LD. */
export const CRIADOR = {
  nome: 'Bruno Vieira',
  papel: 'QA especialista em meios de pagamento',
  github: 'https://github.com/vieiraes',
  whatsapp: { numero: '5511989001603', mensagem: 'Olá, Bruno! Vim pelo BacenTools e quero falar sobre um projeto.' },
};
