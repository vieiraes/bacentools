import { describe, expect, it } from 'vitest';
import { DOMParser } from '@xmldom/xmldom';
import { EXEMPLO_PACS008, EXEMPLO_PAIN013, calcularSegregado, paraCentavos, reais, validarTax, type ParserXml } from '@/lib/split';

const parser = new DOMParser() as unknown as ParserXml;
const erros = (xml: string) => validarTax(xml, parser).achados.filter((a) => a.nivel === 'erro').map((a) => a.mensagem);
const avisos = (xml: string) => validarTax(xml, parser).achados.filter((a) => a.nivel === 'aviso').map((a) => a.mensagem);

describe('paraCentavos e reais', () => {
  it('lê valores no jeito brasileiro e com ponto decimal', () => {
    expect(paraCentavos('1.234,56')).toBe(123456);
    expect(paraCentavos('R$ 1234,5')).toBe(123450);
    expect(paraCentavos('1234.56')).toBe(123456);
    expect(paraCentavos('1.234')).toBe(123400);
    expect(paraCentavos('35')).toBe(3500);
    expect(paraCentavos('0,01')).toBe(1);
  });
  it('recusa vazio, negativo, letras e mais de 2 casas', () => {
    for (const v of ['', '  ', '-1', 'abc', '1,234', '1.2345', '1e3', '99999999999999999999']) expect(paraCentavos(v)).toBeNull();
  });
  it('formata em reais', () => {
    expect(reais(123456)).toBe('R$ 1.234,56');
    expect(reais(0)).toBe('R$ 0,00');
  });
});

describe('calcularSegregado: R = mín((Vp/Vt) × C ; C ; A), truncado no centavo', () => {
  it('pagamento integral sem retorno da Plataforma: segregado = informado', () => {
    const r = calcularSegregado(100000, 100000, { informado: 3500 });
    expect(r.segregado).toBe(3500);
    expect(r.origemReferencia).toBe('informado');
    expect(r.termos.map((t) => t.nome)).toEqual(['proporcional', 'referencia']);
  });
  it('trunca, não arredonda (1/3 de R$ 37,07 = 12,35666… → 12,35)', () => {
    const r = calcularSegregado(100, 300, { informado: 3707 });
    expect(r.proporcional).toBe(1235);
    expect(r.proporcionalExato).toBe('12,35666');
    expect(r.proporcionalDizimaOuMais).toBe(true);
    expect(r.segregado).toBe(1235);
    expect(r.limitadoPor).toBe('proporcional');
  });
  it('mostra a conta exata quando não há fração', () => {
    const r = calcularSegregado(50000, 100000, { informado: 3500 });
    expect(r.proporcionalExato).toBe('17,50000');
    expect(r.proporcionalDizimaOuMais).toBe(false);
  });
  it('usa o corrigido no lugar do informado', () => {
    const r = calcularSegregado(77000_23, 77000_23, { informado: 5500, corrigido: 6500 });
    expect(r.referencia).toBe(6500);
    expect(r.origemReferencia).toBe('corrigido');
    expect(r.segregado).toBe(6500);
  });
  it('o em aberto limita o segregado', () => {
    const r = calcularSegregado(100000, 100000, { informado: 3500, emAberto: 1000 });
    expect(r.segregado).toBe(1000);
    expect(r.limitadoPor).toBe('emAberto');
  });
  it('pago acima do original (juros e multa) não aumenta o tributo', () => {
    const r = calcularSegregado(110000, 100000, { informado: 3500 });
    expect(r.proporcional).toBe(3850);
    expect(r.segregado).toBe(3500);
    expect(r.limitadoPor).toBe('referencia');
  });
  it('em aberto zero zera o segregado', () => {
    expect(calcularSegregado(100000, 100000, { informado: 3500, emAberto: 0 }).segregado).toBe(0);
  });
  it('não perde precisão com valores grandes', () => {
    const r = calcularSegregado(9_999_999_999_99, 9_999_999_999_99, { informado: 1_000_000_000_00 });
    expect(r.segregado).toBe(1_000_000_000_00);
  });
  it('recusa valor original zero', () => {
    expect(() => calcularSegregado(100, 0, { informado: 1 })).toThrow();
  });
});

describe('validarTax: pacs.008', () => {
  it('aceita o exemplo do catálogo, só avisando dos CNPJs fictícios', () => {
    const r = validarTax(EXEMPLO_PACS008, parser);
    expect(r.ok).toBe(true);
    expect(r.mensagem).toBe('pacs.008');
    expect(r.transacoes[0]).toMatchObject({ valor: 1000000, formaIniciacao: 'QRES', pagador: '70000000000000', recebedor: '80000000000000' });
    expect(r.transacoes[0].tax).toMatchObject({ docFiscal: 'ABcdefghijkmnuty97564389044', soma: 5000, considerados: { CBSSPLIT: 3500, IBSSPLIT: 1500 } });
    expect(avisos(EXEMPLO_PACS008).join(' ')).toMatch(/dígitos verificadores/);
  });
  it('recusa o bloco em QRDN, APDN, AUTO e INIC', () => {
    for (const f of ['QRDN', 'APDN', 'AUTO']) expect(erros(EXEMPLO_PACS008.replace('QRES', f)).join(' ')).toMatch(/quem informa o tributo é o recebedor/);
    expect(erros(EXEMPLO_PACS008.replace('QRES', 'INIC')).join(' ')).toMatch(/fora do split/);
    expect(erros(EXEMPLO_PACS008.replace('<MndtRltdInf><Tp><LclInstrm><Prtry>QRES</Prtry></LclInstrm></Tp></MndtRltdInf>', '')).join(' ')).toMatch(/Forma de iniciação ausente/);
  });
  it('exige pagador e recebedor PJ', () => {
    const e = erros(EXEMPLO_PACS008.replace('70000000000000', '12345678909').replace('<Cdtr><Id><PrvtId><Othr><Id>80000000000000</Id></Othr></PrvtId></Id></Cdtr>', '<Cdtr/>'));
    expect(e.join(' ')).toMatch(/pagador \(<Dbtr>\) precisa ser pessoa jurídica.*12345678909/);
    expect(e.join(' ')).toMatch(/recebedor \(<Cdtr>\).*não veio documento/);
  });
  it('aceita CNPJ alfanumérico válido sem aviso', () => {
    const xml = EXEMPLO_PACS008.replace('70000000000000', '12ABC34501DE35').replace('80000000000000', '11222333000181');
    expect(validarTax(xml, parser).ok).toBe(true);
    expect(avisos(xml)).toEqual([]);
  });
  it('confere o documento fiscal', () => {
    expect(erros(EXEMPLO_PACS008.replace('<RefNb>ABcdefghijkmnuty97564389044</RefNb>', '')).join(' ')).toMatch(/obrigatório/);
    expect(erros(EXEMPLO_PACS008.replace('ABcdefghijkmnuty97564389044', 'A'.repeat(51))).join(' ')).toMatch(/51 caracteres/);
    expect(erros(EXEMPLO_PACS008.replace('ABcdefghijkmnuty97564389044', 'NF-123/1')).join(' ')).toMatch(/letras sem acento e números/);
  });
  it('exige 2 registros, um de cada, ambos INF', () => {
    const semIbs = EXEMPLO_PACS008.replace(/<Rcrd>\s*<Tp>IBSSPLIT[\s\S]*?<\/Rcrd>/, '');
    expect(erros(semIbs).join(' ')).toMatch(/exatamente 2 registros.*tem 1/);
    expect(erros(semIbs).join(' ')).toMatch(/Falta o registro de IBS/);
    expect(erros(EXEMPLO_PACS008.replace('IBSSPLIT', 'CBSSPLIT')).join(' ')).toMatch(/2 registros de CBS informado/);
    expect(erros(EXEMPLO_PACS008.replace('<Ctgy>INF</Ctgy>', '<Ctgy>COR</Ctgy>')).join(' ')).toMatch(/sempre INF/);
    expect(erros(EXEMPLO_PACS008.replace('IBSSPLIT', 'ISSSPLIT')).join(' ')).toMatch(/“ISSSPLIT” não existe/);
  });
  it('confere moeda, formato e soma', () => {
    expect(erros(EXEMPLO_PACS008.replace('<TtlAmt Ccy="BRL">35.00', '<TtlAmt Ccy="USD">35.00')).join(' ')).toMatch(/deve ser “BRL”, não “USD”/);
    expect(erros(EXEMPLO_PACS008.replace('35.00', '35,00')).join(' ')).toMatch(/fora do formato/);
    expect(erros(EXEMPLO_PACS008.replace('35.00', '-1.00')).join(' ')).toMatch(/fora do formato/);
    expect(erros(EXEMPLO_PACS008.replace('35.00', '9990.00')).join(' ')).toMatch(/CBS \+ IBS \(R\$ 10.005,00\) passa do valor/);
    expect(erros(EXEMPLO_PACS008.replace('35.00', '10000.01')).join(' ')).toMatch(/maior que o valor da transação/);
  });
  it('avisa quando CBS e IBS estão zerados', () => {
    const xml = EXEMPLO_PACS008.replace('35.00', '0.00').replace('15.00', '0.00');
    expect(validarTax(xml, parser).ok).toBe(true);
    expect(avisos(xml).join(' ')).toMatch(/zerados/);
  });
  it('sem bloco Tax, avisa que não há split', () => {
    const xml = EXEMPLO_PACS008.replace(/<Tax>[\s\S]*<\/Tax>/, '');
    const r = validarTax(xml, parser);
    expect(r.ok).toBe(true);
    expect(r.transacoes[0].tax).toBeUndefined();
    expect(avisos(xml).join(' ')).toMatch(/sem split payment/);
  });
  it('sem valor da transação, avisa que não confere a soma', () => {
    expect(erros(EXEMPLO_PACS008.replace('10000.00', '')).join(' ')).toMatch(/Valor da transação/);
  });
  it('numera as transações quando há mais de uma', () => {
    const tx = /<CdtTrfTxInf>[\s\S]*<\/CdtTrfTxInf>/.exec(EXEMPLO_PACS008)![0];
    const xml = EXEMPLO_PACS008.replace(tx, tx + tx.replace('QRES', 'AUTO'));
    const r = validarTax(xml, parser);
    expect(r.transacoes).toHaveLength(2);
    expect(r.achados.find((a) => a.nivel === 'erro')?.transacao).toBe(2);
  });
});

describe('validarTax: pain.013', () => {
  it('aceita o exemplo do catálogo e soma o COR', () => {
    const r = validarTax(EXEMPLO_PAIN013, parser);
    expect(r.ok).toBe(true);
    expect(r.mensagem).toBe('pain.013');
    expect(r.transacoes[0]).toMatchObject({ valor: 7700023, formaIniciacao: 'AUTO', pagador: '12822222215879' });
    expect(r.transacoes[0].tax).toMatchObject({ soma: 11300, considerados: { CBSSPLIT: 6500, IBSSPLIT: 4800 } });
  });
  it('documento fiscal é opcional', () => {
    expect(validarTax(EXEMPLO_PAIN013.replace('<RefNb>ABcdefghijkmnuty97564389044</RefNb>', ''), parser).ok).toBe(true);
  });
  it('sem COR, soma o INF', () => {
    const xml = EXEMPLO_PAIN013.replace(/<Rcrd>\s*<Tp>(CBS|IBS)SPLIT<\/Tp>\s*<Ctgy>COR[\s\S]*?<\/Rcrd>/g, '');
    expect(validarTax(xml, parser).transacoes[0].tax?.soma).toBe(10000);
  });
  it('soma com o COR acima do valor é erro', () => {
    expect(erros(EXEMPLO_PAIN013.replace('77000.23', '100.00')).join(' ')).toMatch(/entra o COR/);
  });
  it('recusa categoria fora de INF e COR, COR repetido e INF ausente', () => {
    expect(erros(EXEMPLO_PAIN013.replace('<Ctgy>COR</Ctgy>', '<Ctgy>APL</Ctgy>')).join(' ')).toMatch(/“APL” não existe/);
    const corRepetido = EXEMPLO_PAIN013.replace(/(<Rcrd>\s*<Tp>IBSSPLIT<\/Tp>\s*<Ctgy>)INF/, '$1COR');
    expect(erros(corRepetido).join(' ')).toMatch(/2 registros de IBS corrigido/);
    expect(erros(corRepetido).join(' ')).toMatch(/Falta o registro de IBS informado/);
  });
  it('aceita de 2 a 4 registros', () => {
    const cinco = EXEMPLO_PAIN013.replace('</Tax>', '<Rcrd><Tp>CBSSPLIT</Tp><Ctgy>INF</Ctgy><TaxAmt><TtlAmt Ccy="BRL">1.00</TtlAmt></TaxAmt></Rcrd></Tax>');
    expect(erros(cinco).join(' ')).toMatch(/de 2 a 4 registros.*tem 5/);
  });
  it('sem devedor, o pagador precisa ser PJ', () => {
    expect(erros(EXEMPLO_PAIN013.replace('12822222215879', '12345678909')).join(' ')).toMatch(/Sem devedor.*pagador/);
  });
  it('com devedor, só ele precisa ser PJ', () => {
    const comDevedorPf = EXEMPLO_PAIN013.replace('12822222215879', '12345678909')
      .replace('<CdtTrfTx>', '<UltmtDbtr><Id><PrvtId><Othr><Id>11222333000181</Id></Othr></PrvtId></Id></UltmtDbtr><CdtTrfTx>');
    expect(erros(comDevedorPf)).toEqual([]);
    const devedorPf = EXEMPLO_PAIN013.replace('<CdtTrfTx>', '<UltmtDbtr><Id><PrvtId><Othr><Id>12345678909</Id></Othr></PrvtId></Id></UltmtDbtr><CdtTrfTx>');
    expect(erros(devedorPf).join(' ')).toMatch(/devedor informado/);
  });
});

describe('validarTax: entrada', () => {
  it('XML mal formado', () => {
    expect(erros('<Envelope><Document>')[0]).toMatch(/mal formado/);
    expect(erros('')[0]).toMatch(/mal formado/);
  });
  it('outra mensagem', () => {
    expect(erros('<DOC><BCMSG/></DOC>')[0]).toMatch(/Não achei uma pacs.008/);
  });
  it('mensagem sem transação', () => {
    expect(erros('<FIToFICstmrCdtTrf><GrpHdr/></FIToFICstmrCdtTrf>')[0]).toMatch(/nenhuma transação/);
  });
  it('aceita o Document sem Envelope e com BOM', () => {
    const doc = /<Document>[\s\S]*<\/Document>/.exec(EXEMPLO_PACS008)![0];
    expect(validarTax('﻿' + doc, parser).ok).toBe(true);
  });
});
