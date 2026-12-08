import { describe, expect, it } from 'vitest';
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
  it('datas oficiais: 01/02/2027 (Res. 587 e Fluxos 2.2), 01/03/2027 (UX 7.4) e 01/07/2027 (Res. 603)', () => {
    const data = (id: string) => MUDANCAS.find((m) => m.id === id)?.vigencia;
    expect(data('cobranca-hibrida')).toBe('2027-02-01');
    expect(data('ux-7-4')).toBe('2027-03-01');
    expect(data('credito-na-iniciacao')).toBe('2027-07-01');
  });
  it('recentes da mais nova para a mais antiga', () => {
    const datas = RECENTES.map((m) => m.vigencia!);
    expect([...datas].sort().reverse()).toEqual(datas);
  });
});

describe('destaque da página inicial', () => {
  it('as próximas datas agrupam as mudanças do mesmo dia, em ordem', () => {
    const d = proximasDatas(3);
    expect(d.map((x) => x.vigencia)).toEqual(['2027-02-01', '2027-03-01', '2027-07-01']);
    expect(d[0].mudancas.map((m) => m.id)).toEqual(['cobranca-hibrida', 'marcacao-fraude-comunicacao']);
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
