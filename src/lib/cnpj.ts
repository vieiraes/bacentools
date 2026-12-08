// CNPJ alfanumérico (Receita Federal, IN RFB nº 2.229/2024): 12 posições com letras A–Z ou dígitos
// (8 da raiz + 4 da ordem do estabelecimento) e 2 dígitos verificadores, sempre numéricos.
// O cálculo do DV é o mesmo módulo 11 do CNPJ numérico, usando como valor de cada caractere o código ASCII − 48
// (0–9 valem 0–9; A vale 17, B 18 ... Z 42). Por isso todo CNPJ numérico válido continua válido.

const PESOS_DV1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_DV2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const ALFANUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Valor do caractere no cálculo do DV: código ASCII − 48. */
export const valorCaractere = (c: string) => c.charCodeAt(0) - 48;

/** Tira pontuação e espaços e passa para maiúsculas: "12.abc.345/01de-35" → "12ABC34501DE35". */
export const limparCnpj = (s: string) => s.replace(/[\s./-]/g, '').toUpperCase();

/** "12ABC34501DE35" → "12.ABC.345/01DE-35" (a máscara não muda com as letras). */
export function formatarCnpj(cnpj: string): string {
  const c = limparCnpj(cnpj);
  if (c.length !== 14) return c;
  return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
}

export interface PassoDv {
  caracteres: { c: string; valor: number; peso: number; produto: number }[];
  soma: number;
  resto: number;
  dv: number;
}

/** Calcula um dígito verificador sobre 12 (DV1) ou 13 (DV2) caracteres, com o passo a passo. */
export function passoDv(base: string): PassoDv {
  const pesos = base.length === 12 ? PESOS_DV1 : PESOS_DV2;
  const caracteres = [...base].map((c, i) => ({ c, valor: valorCaractere(c), peso: pesos[i], produto: valorCaractere(c) * pesos[i] }));
  const soma = caracteres.reduce((s, x) => s + x.produto, 0);
  const resto = soma % 11;
  return { caracteres, soma, resto, dv: resto < 2 ? 0 : 11 - resto };
}

/** Os dois DVs de uma base de 12 caracteres alfanuméricos. */
export function calcularDvs(base12: string): string {
  const d1 = passoDv(base12).dv;
  const d2 = passoDv(base12 + d1).dv;
  return `${d1}${d2}`;
}

export interface ResultadoCnpj {
  cnpj: string;
  valido: boolean;
  alfanumerico: boolean;
  erros: string[];
  /** DVs certos para a base informada, quando a base tem formato válido. */
  dvEsperado?: string;
  dv1?: PassoDv;
  dv2?: PassoDv;
}

export function validarCnpj(entrada: string): ResultadoCnpj {
  const cnpj = limparCnpj(entrada);
  const erros: string[] = [];
  if (/[^0-9A-Z]/.test(cnpj)) erros.push('Use só letras de A a Z e números (pontos, barra e hífen são ignorados).');
  if (cnpj.length !== 14) erros.push(`O CNPJ tem 14 caracteres; este tem ${cnpj.length}.`);
  const base = cnpj.slice(0, 12);
  const baseOk = /^[0-9A-Z]{12}$/.test(base);
  if (cnpj.length === 14 && !/^\d{2}$/.test(cnpj.slice(12))) erros.push('Os dois últimos caracteres (dígitos verificadores) são sempre números.');
  if (/^(\d)\1{13}$/.test(cnpj)) erros.push('Sequência de um único dígito repetido não é CNPJ válido.');
  let dvEsperado: string | undefined;
  let dv1: PassoDv | undefined;
  let dv2: PassoDv | undefined;
  if (baseOk) {
    dv1 = passoDv(base);
    dv2 = passoDv(base + dv1.dv);
    dvEsperado = `${dv1.dv}${dv2.dv}`;
    if (erros.length === 0 && cnpj.slice(12) !== dvEsperado) erros.push(`Dígitos verificadores não conferem: informado ${cnpj.slice(12)}, o certo é ${dvEsperado}.`);
  }
  return { cnpj, valido: erros.length === 0, alfanumerico: /[A-Z]/.test(cnpj), erros, dvEsperado, dv1, dv2 };
}

export const cnpjValido = (cnpj: string) => validarCnpj(cnpj).valido && /^[0-9A-Z]{12}\d{2}$/.test(cnpj);

/**
 * Gera um CNPJ válido aleatório. `alfanumerico`: raiz e ordem com letras e números (garante ao menos uma letra);
 * senão, só números. `matriz`: ordem 0001. `aleatorio` é injetável para os testes.
 */
export function gerarCnpj(opts: { alfanumerico: boolean; matriz?: boolean }, aleatorio: () => number = Math.random): string {
  const alfabeto = opts.alfanumerico ? ALFANUM : ALFANUM.slice(0, 10);
  const sorteia = (n: number) => Array.from({ length: n }, () => alfabeto[Math.floor(aleatorio() * alfabeto.length)]).join('');
  let raiz = sorteia(8);
  if (opts.alfanumerico && !/[A-Z]/.test(raiz)) {
    // garante ao menos uma letra na raiz, sem laço que dependa da sorte
    const pos = Math.floor(aleatorio() * 8);
    raiz = raiz.slice(0, pos) + ALFANUM[10 + Math.floor(aleatorio() * 26)] + raiz.slice(pos + 1);
  }
  let ordem = opts.matriz ? '0001' : sorteia(4);
  if (/^(\d)\1{11}$/.test(raiz + ordem)) ordem = ordem.slice(0, 3) + ((Number(ordem[3]) + 1) % 10); // evita 000000000000
  const base = raiz + ordem;
  return base + calcularDvs(base);
}
