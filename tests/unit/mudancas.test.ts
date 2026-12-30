import { describe, expect, it, vi } from 'vitest';
import { MUDANCAS, PROGRAMADAS, RECENTES, dataBR, diasAte, proximasDatas } from '@/lib/mudancas';

describe('mudanças programadas', () => {
  it('ids únicos, toda mudança tem fonte https e itens', () => {
    expect(new Set(MUDANCAS.map((m) => m.id)).size).toBe(MUDANCAS.length);
    for (const m of MUDANCAS) {
      expect(m.fontes.length, m.id).toBeGreaterThan(0);
      for (const f of m.fontes) expect(f.url, m.id).toMatch(/^https:\/\//);
      expect(m.itens.length, m.id).toBeGreaterThan(0);
    }
  });
  it('programadas em ordem de data, as sem data por último; só "em consulta" pode não ter data', () => {
    const datas = PROGRAMADAS.map((m) => m.vigencia ?? '9999');
    expect([...datas].sort()).toEqual(datas);
    for (const m of MUDANCAS.filter((x) => !x.vigencia)) expect(m.situacao).toBe('consulta');
  });
  it('datas oficiais das normas, comunicados e manuais', () => {
    const data = (id: string) => MUDANCAS.find((m) => m.id === id)?.vigencia;
    expect(data('certificados-bcb-spi-dict')).toBe('2027-01-08'); // Comunicado 46.408
    expect(data('cobranca-hibrida')).toBe('2027-02-01'); // Res. 587 e Fluxos 2.2
    expect(data('padroes-2-11-0')).toBe('2027-02-01'); // IN 798
    expect(data('ux-7-4')).toBe('2027-03-01');
    expect(data('limites-periodo-noturno')).toBe('2027-03-01'); // Res. 639
    expect(data('catalogo-sfn-5-14')).toBe('2027-06-26'); // Comunicado 46.472
    expect(data('credito-na-iniciacao')).toBe('2027-07-01'); // Res. 603
    expect(data('ux-8-0')).toBe('2027-07-01'); // IN 801
  });
  it('recentes da mais nova para a mais antiga', () => {
    const datas = RECENTES.map((m) => m.vigencia!);
    expect([...datas].sort().reverse()).toEqual(datas);
  });
});

describe('destaque da página inicial', () => {
  it('as próximas datas agrupam as mudanças do mesmo dia, em ordem', () => {
    const d = proximasDatas(3);
    expect(d.map((x) => x.vigencia)).toEqual(['2027-01-08', '2027-02-01', '2027-03-01']);
    expect(d[0].mudancas.map((m) => m.id)).toEqual(['certificados-bcb-spi-dict']);
    expect(d[1].mudancas.map((m) => m.id)).toEqual(['padroes-2-11-0', 'cobranca-hibrida', 'marcacao-fraude-comunicacao']);
    expect(proximasDatas(1)).toHaveLength(1);
  });
});

describe('contagem de dias (calendário de Brasília)', () => {
  it('conta dias inteiros até a data', () => {
    expect(diasAte('2027-02-01', new Date('2026-12-08T15:00:00-03:00'))).toBe(55);
    expect(diasAte('2027-02-01', new Date('2027-02-01T08:00:00-03:00'))).toBe(0);
    expect(diasAte('2027-02-01', new Date('2027-02-03T08:00:00-03:00'))).toBe(-2);
  });
  it('usa o dia de Brasília mesmo quando em UTC já virou o dia', () => {
    // 31/01/2027 22:30 em Brasília = 01/02/2027 01:30 UTC: ainda falta 1 dia
    expect(diasAte('2027-02-01', new Date('2027-02-01T01:30:00Z'))).toBe(1);
  });
  it('formata AAAA-MM-DD como DD/MM/AAAA', () => {
    expect(dataBR('2027-07-01')).toBe('01/07/2027');
  });
});

describe('ordenação de mudanças sem vigência', () => {
  it('programada sem data vai para o fim; recente sem data vai para o fim (mais antiga)', async () => {
    type Ordenavel = { vigencia?: string };
    const comparadores: ((a: Ordenavel, b: Ordenavel) => number)[] = [];
    const sortOriginal = Array.prototype.sort;
    Array.prototype.sort = function (this: unknown[], compareFn?: (a: unknown, b: unknown) => number) {
      const ehListaDeMudancas = this.length > 0 && this.every((x) => typeof x === 'object' && x !== null && 'situacao' in x);
      if (typeof compareFn === 'function' && ehListaDeMudancas) comparadores.push(compareFn as (a: Ordenavel, b: Ordenavel) => number);
      return sortOriginal.call(this, compareFn as never);
    } as typeof Array.prototype.sort;
    try {
      vi.resetModules();
      const mod = await import('@/lib/mudancas');
      expect(mod.PROGRAMADAS.at(-1)?.id).toBe('split-tributario');
      expect(mod.RECENTES.every((m) => m.vigencia)).toBe(true);
    } finally {
      Array.prototype.sort = sortOriginal;
    }
    expect(comparadores).toHaveLength(2);
    const [ordenaProgramadas, ordenaRecentes] = comparadores;
    expect(ordenaProgramadas({ vigencia: '2027-07-01' }, {})).toBeLessThan(0);
    expect(ordenaProgramadas({}, { vigencia: '2027-07-01' })).toBeGreaterThan(0);
    expect(ordenaRecentes({ vigencia: '2026-11-09' }, {})).toBeLessThan(0);
    expect(ordenaRecentes({}, { vigencia: '2026-11-09' })).toBeGreaterThan(0);
  });
});
