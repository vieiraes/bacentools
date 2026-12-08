// Split payment da Reforma Tributária (LC 214/2025): cálculo do valor segregado e conferência do bloco <Tax>
// das mensagens do SPI. Fontes: Manual de Operações do Split Payment 1.0.1 (CGIBS, seções 5.1 a 5.3 e 7.1)
// e Catálogo de Mensagens do SPI 5.13.2 (pacs.008.spi.1.16 e pain.013.spi.2.2). Pesquisa em docs/pesquisa/split-payment.md.
import { cnpjValido } from '@/lib/cnpj';

// ---------------------------------------------------------------------------------------------------------
// Valores em centavos (inteiros), para não errar conta com ponto flutuante.

/** "1.234,56", "1234,56", "1234.56" ou "1234" → centavos. null se não for um valor com até 2 casas. */
export function paraCentavos(texto: string): number | null {
  let t = texto.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); // "1.234" é mil duzentos e trinta e quatro
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(t);
  if (!m) return null;
  const c = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(c) ? c : null;
}

/** Centavos → "R$ 1.234,56" */
export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/ /g, ' ');

// ---------------------------------------------------------------------------------------------------------
// Cálculo do valor segregado (modelo Super Inteligente: Pix dinâmico, Pix Automático e boleto)

export interface EntradaTributo {
  /** Valor informado por quem cobra, em centavos */
  informado: number;
  /** Valor corrigido pela Plataforma Pública, se houver */
  corrigido?: number;
  /** Valor em aberto devolvido pela Plataforma Pública, se houver */
  emAberto?: number;
}

export interface CalculoSegregado {
  /** C: o corrigido, se houver; senão o informado */
  referencia: number;
  origemReferencia: 'corrigido' | 'informado';
  /** (Vp / Vt) × C com 5 casas em reais (só para mostrar), ex.: "12,35954" */
  proporcionalExato: string;
  /** true se havia fração abaixo de 5 casas */
  proporcionalDizimaOuMais: boolean;
  /** (Vp / Vt) × C truncado no centavo */
  proporcional: number;
  /** Termos da operação de mínimo */
  termos: { nome: 'proporcional' | 'referencia' | 'emAberto'; valor: number }[];
  /** R: o valor segregado */
  segregado: number;
  /** Termo que deu o mínimo (o primeiro, se empatar) */
  limitadoPor: 'proporcional' | 'referencia' | 'emAberto';
}

/**
 * R = mín((Vp / Vt) × C ; C ; A), truncado no centavo (Manual de Operações 1.0.1, seção 5.2).
 * Sem o Em Aberto, o termo A sai da operação de mínimo. Valores em centavos.
 */
const MIL = BigInt(1000);
const CEM_MIL = BigInt(100000);
const ZERO = BigInt(0);

export function calcularSegregado(valorPago: number, valorOriginal: number, t: EntradaTributo): CalculoSegregado {
  if (!(valorOriginal > 0)) throw new Error('O valor original precisa ser maior que zero');
  const referencia = t.corrigido ?? t.informado;
  const produto = BigInt(valorPago) * BigInt(referencia);
  const vt = BigInt(valorOriginal);
  const proporcional = Number(produto / vt); // divisão inteira de BigInt já trunca
  const comMais3 = (produto * MIL) / vt; // centavos com 3 casas a mais = reais com 5 casas
  const inteiro = comMais3 / CEM_MIL;
  const fracao = (comMais3 % CEM_MIL).toString().padStart(5, '0');
  const termos: CalculoSegregado['termos'] = [
    { nome: 'proporcional', valor: proporcional },
    { nome: 'referencia', valor: referencia },
  ];
  if (t.emAberto !== undefined) termos.push({ nome: 'emAberto', valor: t.emAberto });
  const menor = termos.reduce((a, b) => (b.valor < a.valor ? b : a));
  return {
    referencia,
    origemReferencia: t.corrigido !== undefined ? 'corrigido' : 'informado',
    proporcionalExato: `${inteiro.toLocaleString('pt-BR')},${fracao}`,
    proporcionalDizimaOuMais: (produto * MIL) % vt !== ZERO,
    proporcional,
    termos,
    segregado: menor.valor,
    limitadoPor: menor.nome,
  };
}

// ---------------------------------------------------------------------------------------------------------
// Conferência do bloco <Tax> da pacs.008 e da pain.013

/** Qualquer DOMParser (o do navegador ou o @xmldom/xmldom nos testes). */
export interface ParserXml { parseFromString(texto: string, tipo: string): Document }

export type MensagemSplit = 'pacs.008' | 'pain.013';
export type TipoTributo = 'CBSSPLIT' | 'IBSSPLIT';
export const TIPOS_TRIBUTO: TipoTributo[] = ['CBSSPLIT', 'IBSSPLIT'];
export const ROTULO_TRIBUTO: Record<TipoTributo, string> = { CBSSPLIT: 'CBS', IBSSPLIT: 'IBS' };

/** Formas de iniciação em que o pagador informa o tributo na pacs.008 (Catálogo do SPI 5.13.2). */
export const FORMAS_PAGADOR = ['MANU', 'DICT', 'QRES', 'APES'];
/** Formas em que quem informa é o recebedor, pela cobrança (pain.013 / API Pix): a pacs.008 não leva o bloco. */
export const FORMAS_RECEBEDOR = ['QRDN', 'APDN', 'AUTO'];

export interface Achado { nivel: 'erro' | 'aviso'; mensagem: string; transacao?: number }

export interface RegistroLido { tipo: string; categoria: string; valor: number | null; moeda: string | null }

export interface TransacaoLida {
  /** 1, 2…: a ordem da transação na mensagem */
  numero: number;
  valor: number | null;
  formaIniciacao?: string;
  pagador?: string;
  recebedor?: string;
  /** Só na pain.013 (UltmtDbtr) */
  devedor?: string;
  tax?: {
    docFiscal?: string;
    registros: RegistroLido[];
    /** Valor de cada tributo que entra na soma (na pain.013, o COR se houver) */
    considerados: Partial<Record<TipoTributo, number>>;
    soma: number;
  };
}

export interface ValidacaoTax {
  ok: boolean;
  mensagem?: MensagemSplit;
  transacoes: TransacaoLida[];
  achados: Achado[];
}

const elementos = (no: Element) => Array.from(no.childNodes).filter((n): n is Element => n.nodeType === 1);
const nomeLocal = (e: Element) => e.localName ?? e.nodeName.replace(/^.*:/, '');
const filho = (no: Element | undefined, nome: string) => (no ? elementos(no).find((e) => nomeLocal(e) === nome) : undefined);
const filhos = (no: Element | undefined, nome: string) => (no ? elementos(no).filter((e) => nomeLocal(e) === nome) : []);
const caminho = (no: Element | undefined, ...nomes: string[]) => nomes.reduce<Element | undefined>((a, n) => filho(a, n), no);
const texto = (e: Element | undefined) => (e ? (e.textContent ?? '').trim() : undefined);

function buscar(raiz: Element, nome: string): Element | undefined {
  for (const e of elementos(raiz)) {
    if (nomeLocal(e) === nome) return e;
    const achado = buscar(e, nome);
    if (achado) return achado;
  }
  return undefined;
}

/** CPF/CNPJ de Dbtr, Cdtr ou UltmtDbtr: <Id><PrvtId|OrgId><Othr><Id> */
function documento(parte: Element | undefined): string | undefined {
  const id = filho(parte, 'Id');
  const tipo = filho(id, 'PrvtId') ?? filho(id, 'OrgId');
  return texto(caminho(tipo, 'Othr', 'Id'));
}

const ehCnpj = (d?: string) => !!d && /^[0-9A-Za-z]{14}$/.test(d);

/** "35.00" → 3500; null se fora do formato do catálogo (até 18 dígitos, 2 casas, ponto decimal) */
function valorXml(v: string | undefined): number | null {
  if (!v) return null;
  const m = /^(\d{1,16})(?:\.(\d{1,2}))?$/.exec(v);
  if (!m) return null;
  const c = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(c) ? c : null;
}

export const EXEMPLO_PACS008 = `<Envelope xmlns="https://www.bcb.gov.br/pi/pacs.008/1.16">
  <Document>
    <FIToFICstmrCdtTrf>
      <GrpHdr>
        <MsgId>M0003816620260705901234567890123</MsgId>
        <CreDtTm>2026-07-05T08:30:12.000Z</CreDtTm>
        <NbOfTxs>1</NbOfTxs>
      </GrpHdr>
      <CdtTrfTxInf>
        <PmtId><EndToEndId>E00038166202607051559y6j6mt9l0pi</EndToEndId></PmtId>
        <IntrBkSttlmAmt Ccy="BRL">10000.00</IntrBkSttlmAmt>
        <MndtRltdInf><Tp><LclInstrm><Prtry>QRES</Prtry></LclInstrm></Tp></MndtRltdInf>
        <Dbtr><Nm>FulanoLtda</Nm><Id><PrvtId><Othr><Id>70000000000000</Id></Othr></PrvtId></Id></Dbtr>
        <Cdtr><Id><PrvtId><Othr><Id>80000000000000</Id></Othr></PrvtId></Id></Cdtr>
        <Purp><Cd>IPAY</Cd></Purp>
        <Tax>
          <RefNb>ABcdefghijkmnuty97564389044</RefNb>
          <Rcrd>
            <Tp>CBSSPLIT</Tp>
            <Ctgy>INF</Ctgy>
            <TaxAmt><TtlAmt Ccy="BRL">35.00</TtlAmt></TaxAmt>
          </Rcrd>
          <Rcrd>
            <Tp>IBSSPLIT</Tp>
            <Ctgy>INF</Ctgy>
            <TaxAmt><TtlAmt Ccy="BRL">15.00</TtlAmt></TaxAmt>
          </Rcrd>
        </Tax>
      </CdtTrfTxInf>
    </FIToFICstmrCdtTrf>
  </Document>
</Envelope>`;

export const EXEMPLO_PAIN013 = `<Envelope xmlns="https://www.bcb.gov.br/pi/pain.013/2.2">
  <Document>
    <CdtrPmtActvtnReq>
      <GrpHdr>
        <MsgId>M22222222dfg4frgh342434234324yyh</MsgId>
        <CreDtTm>2026-07-26T16:00:00.510Z</CreDtTm>
        <NbOfTxs>1</NbOfTxs>
      </GrpHdr>
      <PmtInf>
        <PmtInfId>absdhidddFFG348764kbsjsQKIp</PmtInfId>
        <PmtMtd>TRF</PmtMtd>
        <Dbtr><Id><PrvtId><Othr><Id>12822222215879</Id></Othr></PrvtId></Id></Dbtr>
        <CdtTrfTx>
          <PmtId><EndToEndId>E00038166202608051559y6j6mt9l0pi</EndToEndId></PmtId>
          <PmtTpInf><LclInstrm><Prtry>AUTO</Prtry></LclInstrm></PmtTpInf>
          <Amt><InstdAmt Ccy="BRL">77000.23</InstdAmt></Amt>
          <Cdtr><Id><PrvtId><Othr><Id>45454545455455</Id></Othr></PrvtId></Id></Cdtr>
          <Tax>
            <RefNb>ABcdefghijkmnuty97564389044</RefNb>
            <Rcrd>
              <Tp>CBSSPLIT</Tp>
              <Ctgy>INF</Ctgy>
              <TaxAmt><TtlAmt Ccy="BRL">55.00</TtlAmt></TaxAmt>
            </Rcrd>
            <Rcrd>
              <Tp>CBSSPLIT</Tp>
              <Ctgy>COR</Ctgy>
              <TaxAmt><TtlAmt Ccy="BRL">65.00</TtlAmt></TaxAmt>
            </Rcrd>
            <Rcrd>
              <Tp>IBSSPLIT</Tp>
              <Ctgy>INF</Ctgy>
              <TaxAmt><TtlAmt Ccy="BRL">45.00</TtlAmt></TaxAmt>
            </Rcrd>
            <Rcrd>
              <Tp>IBSSPLIT</Tp>
              <Ctgy>COR</Ctgy>
              <TaxAmt><TtlAmt Ccy="BRL">48.00</TtlAmt></TaxAmt>
            </Rcrd>
          </Tax>
        </CdtTrfTx>
      </PmtInf>
    </CdtrPmtActvtnReq>
  </Document>
</Envelope>`;

function lerTax(tax: Element, mensagem: MensagemSplit, valor: number | null, erro: (m: string) => void, aviso: (m: string) => void): NonNullable<TransacaoLida['tax']> {
  const docFiscal = texto(filho(tax, 'RefNb'));
  if (docFiscal === undefined || docFiscal === '') {
    if (mensagem === 'pacs.008') erro('Falta o documento fiscal (<RefNb>): na pacs.008 ele é obrigatório quando há o bloco <Tax>.');
  } else {
    if (docFiscal.length > 50) erro(`O documento fiscal (<RefNb>) tem ${docFiscal.length} caracteres: o máximo é 50.`);
    if (!/^[a-zA-Z0-9]*$/.test(docFiscal)) erro('O documento fiscal (<RefNb>) só aceita letras sem acento e números: tire espaços, pontos, traços e barras.');
  }

  const registros: RegistroLido[] = filhos(tax, 'Rcrd').map((r) => {
    const total = caminho(r, 'TaxAmt', 'TtlAmt');
    return { tipo: texto(filho(r, 'Tp')) ?? '', categoria: texto(filho(r, 'Ctgy')) ?? '', valor: valorXml(texto(total)), moeda: total?.getAttribute('Ccy') ?? null };
  });
  const categorias = mensagem === 'pacs.008' ? ['INF'] : ['INF', 'COR'];
  const [min, max] = mensagem === 'pacs.008' ? [2, 2] : [2, 4];
  if (registros.length < min || registros.length > max) {
    erro(mensagem === 'pacs.008'
      ? `A pacs.008 leva exatamente 2 registros (<Rcrd>), um de CBS e um de IBS; esta tem ${registros.length}.`
      : `A pain.013 leva de 2 a 4 registros (<Rcrd>): para CBS e IBS, um INF e, se houver, um COR; esta tem ${registros.length}.`);
  }
  registros.forEach((r, i) => {
    const n = `Registro ${i + 1}`;
    if (!TIPOS_TRIBUTO.includes(r.tipo as TipoTributo)) erro(`${n}: tipo de tributo (<Tp>) “${r.tipo}” não existe; use CBSSPLIT ou IBSSPLIT.`);
    if (!categorias.includes(r.categoria)) {
      erro(mensagem === 'pacs.008'
        ? `${n}: na pacs.008 a categoria (<Ctgy>) é sempre INF (informado pelo pagador), não “${r.categoria}”.`
        : `${n}: categoria (<Ctgy>) “${r.categoria}” não existe; use INF (informado) ou COR (corrigido pela Plataforma).`);
    }
    if (r.moeda !== 'BRL') erro(`${n}: o atributo Ccy de <TtlAmt> deve ser “BRL”${r.moeda ? `, não “${r.moeda}”` : ''}.`);
    if (r.valor === null) erro(`${n}: valor do tributo (<TtlAmt>) fora do formato: use ponto e até 2 casas, sem sinal (ex.: 35.00).`);
    else if (valor !== null && r.valor > valor) erro(`${n}: o tributo (${reais(r.valor)}) é maior que o valor da transação (${reais(valor)}).`);
  });

  const considerados: Partial<Record<TipoTributo, number>> = {};
  for (const tipo of TIPOS_TRIBUTO) {
    const doTipo = registros.filter((r) => r.tipo === tipo);
    const inf = doTipo.filter((r) => r.categoria === 'INF');
    const cor = doTipo.filter((r) => r.categoria === 'COR');
    const rotulo = ROTULO_TRIBUTO[tipo];
    if (inf.length === 0) erro(`Falta o registro de ${rotulo} informado (${tipo} com Ctgy INF): ${mensagem === 'pacs.008' ? 'a pacs.008 leva CBS e IBS, mesmo que um deles seja zero' : 'cada tributo precisa do seu INF'}.`);
    if (inf.length > 1) erro(`Há ${inf.length} registros de ${rotulo} informado (${tipo} INF): só pode haver um.`);
    if (cor.length > 1) erro(`Há ${cor.length} registros de ${rotulo} corrigido (${tipo} COR): só pode haver um.`);
    const usado = cor[0] ?? inf[0];
    if (usado?.valor !== null && usado?.valor !== undefined) considerados[tipo] = usado.valor;
  }
  const soma = Object.values(considerados).reduce((a, b) => a + b, 0);
  if (valor !== null && soma > valor) {
    erro(`CBS + IBS (${reais(soma)}) passa do valor da transação (${reais(valor)}).${mensagem === 'pain.013' ? ' Na soma entra o COR de cada tributo, quando houver; senão, o INF.' : ''}`);
  }
  if (mensagem === 'pacs.008' && registros.length === 2 && soma === 0) aviso('CBS e IBS estão zerados: é permitido (zero quer dizer “sem tributo”), mas confira se era isso mesmo.');
  return { docFiscal, registros, considerados, soma };
}

/** Confere o bloco <Tax> de cada transação de uma pacs.008 ou pain.013 do SPI (com ou sem o Envelope). */
export function validarTax(entrada: string, parser: ParserXml): ValidacaoTax {
  const achados: Achado[] = [];
  const transacoes: TransacaoLida[] = [];
  const fim = (mensagem?: MensagemSplit): ValidacaoTax => ({ ok: !achados.some((a) => a.nivel === 'erro'), mensagem, transacoes, achados });
  const xml = entrada.replace(/^﻿/, '').trim();

  let doc: Document | null = null;
  try {
    doc = parser.parseFromString(xml, 'application/xml');
  } catch { /* o @xmldom lança em erro fatal */ }
  if (!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length) {
    achados.push({ nivel: 'erro', mensagem: 'XML mal formado: o documento não pode ser lido (tag sem fechar, caractere especial sem escapar…).' });
    return fim();
  }
  const raiz = doc.documentElement;
  const pacs = nomeLocal(raiz) === 'FIToFICstmrCdtTrf' ? raiz : buscar(raiz, 'FIToFICstmrCdtTrf');
  const pain = nomeLocal(raiz) === 'CdtrPmtActvtnReq' ? raiz : buscar(raiz, 'CdtrPmtActvtnReq');
  if (!pacs && !pain) {
    achados.push({ nivel: 'erro', mensagem: 'Não achei uma pacs.008 (<FIToFICstmrCdtTrf>) nem uma pain.013 (<CdtrPmtActvtnReq>). Cole a mensagem do SPI, com ou sem o <Envelope>.' });
    return fim();
  }
  const mensagem: MensagemSplit = pacs ? 'pacs.008' : 'pain.013';

  // pacs.008: Dbtr e Cdtr dentro de cada CdtTrfTxInf. pain.013: Dbtr e UltmtDbtr no PmtInf, Cdtr no CdtTrfTx.
  const itens = pacs
    ? filhos(pacs, 'CdtTrfTxInf').map((tx) => ({ tx, pagadorDe: tx }))
    : filhos(pain, 'PmtInf').flatMap((pi) => filhos(pi, 'CdtTrfTx').map((tx) => ({ tx, pagadorDe: pi })));
  if (itens.length === 0) {
    achados.push({ nivel: 'erro', mensagem: `A ${mensagem} não tem nenhuma transação (${pacs ? '<CdtTrfTxInf>' : '<PmtInf><CdtTrfTx>'}).` });
    return fim(mensagem);
  }

  itens.forEach(({ tx, pagadorDe }, i) => {
    const numero = i + 1;
    const erro = (m: string) => achados.push({ nivel: 'erro', mensagem: m, transacao: numero });
    const aviso = (m: string) => achados.push({ nivel: 'aviso', mensagem: m, transacao: numero });
    const valor = valorXml(texto(pacs ? filho(tx, 'IntrBkSttlmAmt') : caminho(tx, 'Amt', 'InstdAmt')));
    const lida: TransacaoLida = {
      numero,
      valor,
      formaIniciacao: texto(pacs ? caminho(tx, 'MndtRltdInf', 'Tp', 'LclInstrm', 'Prtry') : caminho(tx, 'PmtTpInf', 'LclInstrm', 'Prtry')),
      pagador: documento(filho(pagadorDe, 'Dbtr')),
      recebedor: documento(filho(tx, 'Cdtr')),
      devedor: pacs ? undefined : documento(filho(pagadorDe, 'UltmtDbtr')),
    };
    transacoes.push(lida);
    const tax = filho(tx, 'Tax');
    if (!tax) return;
    if (valor === null) erro(`Valor da transação (${pacs ? '<IntrBkSttlmAmt>' : '<InstdAmt>'}) ausente ou fora do formato: sem ele não dá para conferir a soma dos tributos.`);

    if (pacs) {
      const forma = lida.formaIniciacao;
      if (forma && FORMAS_RECEBEDOR.includes(forma)) erro(`Forma de iniciação ${forma}: aqui quem informa o tributo é o recebedor, pela cobrança. A pacs.008 não leva o bloco <Tax>.`);
      else if (forma === 'INIC') erro('Forma de iniciação INIC (iniciador de pagamento): está fora do split payment. A pacs.008 não leva o bloco <Tax>.');
      else if (!forma || !FORMAS_PAGADOR.includes(forma)) erro(`Forma de iniciação ${forma ? `“${forma}”` : 'ausente'}: o bloco <Tax> só vale em ${FORMAS_PAGADOR.join(', ')}.`);
      if (!ehCnpj(lida.pagador)) erro(`O pagador (<Dbtr>) precisa ser pessoa jurídica (CNPJ de 14 caracteres); ${lida.pagador ? `veio “${lida.pagador}”` : 'não veio documento'}.`);
      if (!ehCnpj(lida.recebedor)) erro(`O recebedor (<Cdtr>) precisa ser pessoa jurídica (CNPJ de 14 caracteres); ${lida.recebedor ? `veio “${lida.recebedor}”` : 'não veio documento'}.`);
    } else if (lida.devedor !== undefined) {
      if (!ehCnpj(lida.devedor)) erro(`Com devedor informado (<UltmtDbtr>), ele precisa ser pessoa jurídica (CNPJ de 14 caracteres); veio “${lida.devedor}”.`);
    } else if (!ehCnpj(lida.pagador)) {
      erro(`Sem devedor (<UltmtDbtr>), o pagador (<Dbtr>) precisa ser pessoa jurídica (CNPJ de 14 caracteres); ${lida.pagador ? `veio “${lida.pagador}”` : 'não veio documento'}.`);
    }
    for (const [papel, doc14] of [['pagador', lida.pagador], ['recebedor', lida.recebedor], ['devedor', lida.devedor]] as const) {
      if (ehCnpj(doc14) && !cnpjValido(doc14!.toUpperCase())) aviso(`Os dígitos verificadores do CNPJ do ${papel} (${doc14}) não conferem. Os exemplos do catálogo usam números fictícios; numa transação de verdade, confira.`);
    }
    lida.tax = lerTax(tax, mensagem, valor, erro, aviso);
  });

  if (!transacoes.some((t) => t.tax)) {
    achados.push({ nivel: 'aviso', mensagem: `A ${mensagem} não tem o bloco <Tax>: é uma transação sem split payment. Não há regra de tributo para conferir.` });
  }
  return fim(mensagem);
}
