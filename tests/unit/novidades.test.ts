import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROTULO_TIPO, VERSOES } from '@/lib/novidades';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };

describe('changelog (novidades)', () => {
  it('a versão do topo é a do package.json: subiu a versão, escreveu as novidades', () => {
    expect(VERSOES[0].versao).toBe(pkg.version);
  });
  it('versões únicas, em ordem decrescente de número e de data', () => {
    const num = (v: string) => v.split('.').map(Number);
    for (let i = 1; i < VERSOES.length; i++) {
      const [a, b] = [num(VERSOES[i - 1].versao), num(VERSOES[i].versao)];
      expect(a[0] * 1e6 + a[1] * 1e3 + a[2], VERSOES[i].versao).toBeGreaterThan(b[0] * 1e6 + b[1] * 1e3 + b[2]);
      expect(VERSOES[i - 1].data >= VERSOES[i].data, VERSOES[i].versao).toBe(true);
    }
  });
  it('toda versão tem data AAAA-MM-DD, título e itens de tipo conhecido; links internos com barra no fim', () => {
    for (const v of VERSOES) {
      expect(v.data).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(v.titulo.length).toBeGreaterThan(0);
      expect(v.itens.length).toBeGreaterThan(0);
      for (const n of v.itens) {
        expect(Object.keys(ROTULO_TIPO)).toContain(n.tipo);
        if (n.link) expect(n.link).toMatch(/^\/.*\/(#.*)?$/);
      }
      for (const c of v.contribuicoes ?? []) {
        expect(c.nome).toMatch(/^[A-Za-z0-9-]+$/);
        expect(c.numero).toBeGreaterThan(0);
      }
    }
  });
});
