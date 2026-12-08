import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { calcularDvs, cnpjValido, formatarCnpj, gerarCnpj, limparCnpj, passoDv, validarCnpj, valorCaractere } from '@/lib/cnpj';

describe('CNPJ alfanumérico: cálculo do DV', () => {
  it('valor do caractere = ASCII − 48 (0 vale 0, 9 vale 9, A vale 17, Z vale 42)', () => {
    expect([valorCaractere('0'), valorCaractere('9'), valorCaractere('A'), valorCaractere('Z')]).toEqual([0, 9, 17, 42]);
  });
  it('exemplo do Manual de Padrões do BCB: 12ABC34501DE35 é válido', () => {
    expect(calcularDvs('12ABC34501DE')).toBe('35');
    expect(validarCnpj('12.ABC.345/01DE-35')).toMatchObject({ valido: true, alfanumerico: true, cnpj: '12ABC34501DE35' });
  });
  it('passo a passo do 1º DV do exemplo: soma 459, resto 8, DV 3', () => {
    const p = passoDv('12ABC34501DE');
    expect(p.caracteres.map((x) => x.peso)).toEqual([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
    expect(p.soma).toBe(459);
    expect(p.resto).toBe(8);
    expect(p.dv).toBe(3);
  });
  it('CNPJ numérico conhecido continua válido (Banco do Brasil 00.000.000/0001-91)', () => {
    expect(validarCnpj('00.000.000/0001-91')).toMatchObject({ valido: true, alfanumerico: false });
  });
});

describe('validação', () => {
  it('aceita minúsculas e pontuação', () => {
    expect(limparCnpj(' 12.abc.345/01de-35 ')).toBe('12ABC34501DE35');
    expect(validarCnpj('12abc34501de35').valido).toBe(true);
  });
  it('DV errado: diz qual é o certo', () => {
    const r = validarCnpj('12ABC34501DE36');
    expect(r.valido).toBe(false);
    expect(r.dvEsperado).toBe('35');
    expect(r.erros[0]).toContain('o certo é 35');
  });
  it('rejeita tamanho errado, caractere estranho, letra no DV e dígito repetido', () => {
    expect(validarCnpj('12ABC34501DE3').erros.join()).toContain('14 caracteres');
    expect(validarCnpj('12ABC34501DE3*').valido).toBe(false);
    expect(validarCnpj('12ABC34501DEAB').erros.join()).toContain('sempre números');
    expect(validarCnpj('11111111111111').valido).toBe(false);
    expect(cnpjValido('00000000000000')).toBe(false);
  });
  it('formata com a máscara de sempre', () => {
    expect(formatarCnpj('12ABC34501DE35')).toBe('12.ABC.345/01DE-35');
  });
});

describe('gerador', () => {
  it('todo CNPJ gerado é válido, com 14 caracteres e DV numérico (propriedade)', () => {
    fc.assert(fc.property(fc.boolean(), fc.boolean(), fc.infiniteStream(fc.double({ min: 0, max: 0.999999, noNaN: true })), (alfanumerico, matriz, s) => {
      const c = gerarCnpj({ alfanumerico, matriz }, () => s.next().value);
      expect(c).toMatch(/^[0-9A-Z]{12}\d{2}$/);
      expect(cnpjValido(c)).toBe(true);
      if (alfanumerico) expect(c.slice(0, 8)).toMatch(/[A-Z]/);
      else expect(c).toMatch(/^\d{14}$/);
      if (matriz) expect(c.slice(8, 12)).toBe('0001');
    }));
  });
  it('não trava nem gera sequência repetida com sorteio sempre zero', () => {
    expect(cnpjValido(gerarCnpj({ alfanumerico: true }, () => 0))).toBe(true);
    const numerico = gerarCnpj({ alfanumerico: false }, () => 0);
    expect(cnpjValido(numerico)).toBe(true);
    expect(numerico).not.toMatch(/^(\d)\1{13}$/);
  });
});
