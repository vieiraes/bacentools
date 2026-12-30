import { describe, expect, it, vi } from 'vitest';
import { BASE, ERROS, FONTES } from '@/lib/pix-erros/catalogo';
import { CENARIO_SUCESSO, DESTAQUES, cenarioDoErro, cenarioPorId } from '@/lib/pix-erros/cenarios';
import { finalOutcome } from '@/features/fluxo/model';

describe('base de erros do Pix: rastreabilidade', () => {
  it('todo código exibido vem de fonte oficial do BCB, com local na fonte', () => {
    for (const e of ERROS) {
      expect(e.fonteOficial, e.id).toBe(true);
      expect(e.fonte.url, e.id).toMatch(/^https:\/\/www\.bcb\.gov\.br\//);
      expect(e.localNaFonte.length, e.id).toBeGreaterThan(10);
    }
  });

  it('identificadores únicos (o mesmo código pode existir em mensagens diferentes, ex.: SL02)', () => {
    const ids = ERROS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ERROS.filter((e) => e.codigo === 'SL02').map((e) => e.id).sort()).toEqual(['pacs002-SL02', 'pacs004-SL02']);
  });

  it('tem as três famílias: rejeições pacs.002, devoluções pacs.004 e erros do DICT', () => {
    const count = (t: string) => ERROS.filter((e) => e.tipo === t).length;
    expect(count('rejeicao')).toBeGreaterThanOrEqual(40);
    expect(count('devolucao')).toBe(4);
    expect(count('dict')).toBeGreaterThanOrEqual(20);
    expect(ERROS.filter((e) => e.tipo === 'devolucao').map((e) => e.codigo).sort()).toEqual(['BE08', 'FR01', 'MD06', 'SL02']);
  });

  it('códigos de rejeição seguem o padrão ISO (4 caracteres) e os do DICT têm status HTTP', () => {
    for (const e of ERROS.filter((x) => x.tipo !== 'dict')) expect(e.codigo, e.id).toMatch(/^[A-Z0-9]{4}$/);
    for (const e of ERROS.filter((x) => x.tipo === 'dict')) expect(e.httpStatus, e.id).toBeGreaterThanOrEqual(400);
  });

  it('códigos fora de vigor não aparecem como vigentes (DS0H e DS24 foram excluídos do catálogo)', () => {
    const vigentes = new Set(ERROS.map((e) => e.codigo));
    expect(vigentes.has('DS0H')).toBe(false);
    expect(vigentes.has('DS24')).toBe(false);
    expect(BASE.naoConfirmado.map((n) => n.item).join(' ')).toMatch(/DS0H/);
  });

  it('o timeout AB03 está marcado como dedução (não está escrito literalmente na fonte)', () => {
    expect(ERROS.find((e) => e.id === 'pacs002-AB03')!.deducao).toBe(true);
    expect(ERROS.find((e) => e.id === 'pacs002-AC06')!.deducao).toBe(false);
  });

  it('as fontes citadas existem', () => {
    for (const e of ERROS) expect(FONTES[e.fonteId], e.id).toBeDefined();
  });
});

describe('cenários gerados a partir dos códigos', () => {
  it('sucesso segue o Manual de Fluxos: ACSP do recebedor, depois ACCC ao recebedor e ACSC ao pagador', () => {
    expect(CENARIO_SUCESSO.steps.map((s) => `${s.from}>${s.to}:${s.message}`)).toEqual([
      'PAGADOR>SPI:pacs.008', 'SPI>RECEBEDOR:pacs.008', 'RECEBEDOR>SPI:pacs.002 ACSP', 'SPI>RECEBEDOR:pacs.002 ACCC', 'SPI>PAGADOR:pacs.002 ACSC',
    ]);
    expect(finalOutcome(CENARIO_SUCESSO).outcome).toBe('ok');
  });

  it('rejeição do PSP recebedor: o dinheiro chega ao recebedor, que rejeita; o código volta ao pagador', () => {
    const c = cenarioDoErro(ERROS.find((e) => e.id === 'pacs002-AC07')!);
    expect(c.steps.some((s) => s.to === 'RECEBEDOR' && s.money)).toBe(true);
    expect(finalOutcome(c)).toEqual({ outcome: 'erro', code: 'AC07', by: 'RECEBEDOR' });
    expect(c.steps.at(-1)).toMatchObject({ to: 'PAGADOR', code: 'AC07' });
  });

  it('rejeição do SPI: o pagamento nunca chega ao recebedor', () => {
    for (const e of ERROS.filter((x) => x.tipo === 'rejeicao' && x.origem === 'SPI' && x.codigo !== 'AB03')) {
      const c = cenarioDoErro(e);
      expect(c.steps.some((s) => s.to === 'RECEBEDOR'), e.id).toBe(false);
      expect(finalOutcome(c), e.id).toMatchObject({ outcome: 'erro', by: 'SPI' });
    }
  });

  it('timeout AB03: o recebedor fica esperando e o SPI avisa os dois PSPs', () => {
    const c = cenarioPorId('pacs002-AB03')!;
    expect(c.steps.some((s) => s.outcome === 'espera')).toBe(true);
    expect(c.steps.filter((s) => s.code === 'AB03').map((s) => s.to).sort()).toEqual(['PAGADOR', 'RECEBEDOR']);
  });

  it('devolução: Pix concluído e depois pacs.004 com o motivo, aceita pelo pagador original', () => {
    const c = cenarioPorId('pacs004-MD06')!;
    expect(c.steps.filter((s) => s.message === 'pacs.004')).toHaveLength(2);
    expect(finalOutcome(c).outcome).toBe('ok');
    expect(c.okLabel).toMatch(/devolvido/);
  });

  it('erro do DICT: só pagador e DICT participam, com o status HTTP', () => {
    const c = cenarioPorId('dict-RateLimited')!;
    expect(new Set(c.steps.flatMap((s) => [s.from, s.to]))).toEqual(new Set(['PAGADOR', 'DICT']));
    expect(c.steps.at(-1)).toMatchObject({ message: 'HTTP 429', outcome: 'erro' });
  });

  it('todos os atalhos da tela existem e todo código gera um cenário', () => {
    for (const id of DESTAQUES) expect(cenarioPorId(id), id).toBeDefined();
    for (const e of ERROS) expect(cenarioDoErro(e).steps.length, e.id).toBeGreaterThanOrEqual(2);
    expect(cenarioPorId('nao-existe')).toBeUndefined();
  });

  it('erro sem cenário próprio usa a descrição como resumo', () => {
    const base = ERROS.find((e) => e.id === 'pacs002-AC06')!;
    const c = cenarioDoErro({ ...base, cenario: undefined });
    expect(c.summary).toBe(base.descricao);
  });

  it('erro do DICT sem status HTTP não escreve "undefined" na mensagem', () => {
    const base = ERROS.find((e) => e.tipo === 'dict')!;
    const c = cenarioDoErro({ ...base, httpStatus: undefined });
    expect(c.steps.at(-1)?.message).toBe('HTTP');
  });

  it('admi.002 sem mensagem sem código na base usa a fonte padrão do catálogo do SPI', async () => {
    vi.resetModules();
    vi.doMock('@/lib/pix-erros/catalogo', async (importOriginal) => {
      const atual = await importOriginal<typeof import('@/lib/pix-erros/catalogo')>();
      return { ...atual, BASE: { ...atual.BASE, mensagensDeErroSemCodigo: [] } };
    });
    try {
      const mod = await import('@/lib/pix-erros/cenarios');
      expect(mod.CENARIO_ADMI002.fonteIds).toEqual(['bcb-catalogo-spi-5.13.2']);
    } finally {
      vi.doUnmock('@/lib/pix-erros/catalogo');
      vi.resetModules();
    }
  });
});

import { erroPorId } from '@/lib/pix-erros/catalogo';
import { CENARIO_ADMI002, fonteDe } from '@/lib/pix-erros/cenarios';

describe('auxiliares do catálogo', () => {
  it('busca por id e devolve undefined para id desconhecido', () => {
    expect(erroPorId('pacs002-AC06')?.nomeIso).toBe('BlockedAccount');
    expect(erroPorId('pacs002-XXXX')).toBeUndefined();
  });

  it('fonteDe resolve as fontes citadas pelos cenários', () => {
    for (const id of CENARIO_ADMI002.fonteIds) expect(fonteDe(id)?.url).toMatch(/bcb\.gov\.br/);
    expect(fonteDe('nao-existe')).toBeUndefined();
  });

  it('admi.002: o SPI recusa a mensagem antes do fluxo, sem chegar ao recebedor', () => {
    const c = cenarioPorId('admi002')!;
    expect(c.steps.map((s) => s.message)).toEqual(['pacs.008', 'admi.002']);
    expect(finalOutcome(c)).toMatchObject({ outcome: 'erro', by: 'SPI' });
    expect(c.failLabel).toMatch(/SPI/);
  });
});

import { erroPorSlug, resumo, slugDe } from '@/lib/pix-erros/catalogo';

describe('endereços das páginas de SEO', () => {
  it('cada código tem endereço único, curto e legível', () => {
    const slugs = ERROS.map(slugDe);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
    expect(slugDe(erroPorId('pacs002-AC06')!)).toBe('ac06');
    expect(slugDe(erroPorId('pacs004-SL02')!)).toBe('devolucao-sl02');
    expect(slugDe(erroPorId('dict-RateLimited')!)).toBe('dict-429-rate-limited');
  });

  it('erroPorSlug é o inverso de slugDe', () => {
    for (const e of ERROS) expect(erroPorSlug(slugDe(e))?.id).toBe(e.id);
    expect(erroPorSlug('nao-existe')).toBeUndefined();
  });

  it('resumo tira o "Participante que gera o Erro" e o ponto final', () => {
    expect(resumo(erroPorId('pacs002-AC06')!)).toBe('Conta transacional do usuário recebedor encontra-se bloqueada');
    for (const e of ERROS) expect(resumo(e)).not.toMatch(/Participante que gera/);
  });

  it('erro do DICT sem status HTTP ainda gera endereço', () => {
    const base = erroPorId('dict-RateLimited')!;
    expect(slugDe({ ...base, httpStatus: undefined })).toBe('dict-erro-rate-limited');
  });
});
