import { test, expect, mockSources } from './fixtures';

test.describe('O que muda no Pix em 2027', () => {
  test('destaque no topo da página inicial, antes das ferramentas, com as próximas datas', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-08T15:00:00-03:00'));
    await mockSources(page);
    await page.goto('/');
    const destaque = page.getByTestId('destaque-mudancas');
    await expect(destaque.getByRole('heading', { name: 'O que muda no Pix em 2027' })).toBeVisible();
    const topoDestaque = (await destaque.boundingBox())!.y;
    const topoPix = (await page.getByRole('heading', { level: 2, name: /^Pix\s*\d+ ferramentas/ }).boundingBox())!.y;
    expect(topoDestaque).toBeLessThan(topoPix);
    await expect(destaque.getByRole('listitem').filter({ hasText: '01/02/2027' })).toContainText('faltam 55 dias');
    await expect(destaque).toContainText('08/01/2027');
    await expect(destaque).toContainText('01/03/2027');
    await destaque.getByRole('link', { name: /Limite para usar o dinheiro/ }).click();
    await expect(page).toHaveURL('/mudancas-pix/#limites-periodo-noturno');
    await page.goto('/');
    await destaque.getByRole('link', { name: 'Ver todas as mudanças' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que muda no Pix em 2027');
  });

  test('lista as programadas em ordem de data, com contagem de dias, e as recentes', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-08T15:00:00-03:00'));
    await mockSources(page);
    await page.goto('/mudancas-pix/');
    const programadas = page.getByRole('region', { name: 'Programadas' }).getByRole('article');
    await expect(programadas.first()).toContainText('08/01/2027');
    await expect(programadas.first()).toContainText('Certificados digitais novos do BCB');
    await expect(page.getByTestId('mudanca-catalogo-sfn-5-14')).toContainText('26/06/2027');
    await expect(page.getByTestId('mudanca-cobranca-hibrida').getByTestId('contagem')).toHaveText('faltam 55 dias');
    await expect(page.getByTestId('mudanca-credito-na-iniciacao')).toContainText('01/07/2027');
    await expect(page.getByTestId('mudanca-split-tributario')).toContainText('Sem data');
    await expect(page.getByTestId('mudanca-cobranca-hibrida').getByRole('link', { name: 'Resolução BCB nº 587/2026' })).toHaveAttribute('href', /numero=587/);
    await expect(page.getByRole('region', { name: 'Já em vigor (mudanças recentes)' }).getByRole('article').first()).toContainText('Manual de Segurança do SFN 6.01');
  });
});

test.describe('CNPJ alfanumérico', () => {
  test('valida o exemplo do manual e mostra o cálculo do DV', async ({ page }) => {
    await mockSources(page);
    await page.goto('/cnpj-alfanumerico/');
    await page.getByTestId('cnpj-entrada').fill('12abc34501de35');
    await expect(page.getByTestId('cnpj-resultado')).toContainText('CNPJ alfanumérico válido');
    await expect(page.getByTestId('cnpj-resultado')).toContainText('12.ABC.345/01DE-35');
    await expect(page.getByText('Soma 459 · resto da divisão por 11 = 8 · DV = 11 − 8 = 3')).toBeVisible();
  });

  test('DV errado: aponta o certo', async ({ page }) => {
    await mockSources(page);
    await page.goto('/cnpj-alfanumerico/');
    await page.getByTestId('cnpj-entrada').fill('12.ABC.345/01DE-36');
    await expect(page.getByTestId('cnpj-resultado')).toContainText('o certo é 35');
  });

  test('gera CNPJs alfanuméricos válidos, e cada um passa no validador', async ({ page }) => {
    await mockSources(page);
    await page.goto('/cnpj-alfanumerico/');
    await page.getByTestId('gerar-cnpj').click();
    const gerados = page.getByTestId('cnpj-gerado');
    await expect(gerados).toHaveCount(5);
    for (const c of await gerados.allInnerTexts()) {
      expect(c).toMatch(/^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2}$/);
      expect(c.slice(0, 10)).toMatch(/[A-Z]/);
    }
    await page.getByTestId('cnpj-entrada').fill(await gerados.first().innerText());
    await expect(page.getByTestId('cnpj-resultado')).toContainText('válido');
  });

  test('modo numérico gera só números', async ({ page }) => {
    await mockSources(page);
    await page.goto('/cnpj-alfanumerico/');
    await page.getByTestId('tipo-numerico').click();
    await page.getByLabel('Com pontuação').uncheck();
    await page.getByTestId('gerar-cnpj').click();
    for (const c of await page.getByTestId('cnpj-gerado').allInnerTexts()) expect(c).toMatch(/^\d{14}$/);
  });
});

test.describe('Split payment', () => {
  test('manuais de dezembro: aviso, horários de corte e documentos oficiais do CGIBS', async ({ page }) => {
    await mockSources(page);
    await page.goto('/split-payment/');
    await expect(page.getByTestId('split-novidades')).toContainText('Manual de Operações 1.1.0');
    // Manual de Tempos 1.1.0, seção 5.2
    await expect(page.getByTestId('split-cortes').getByRole('row').filter({ hasText: 'TED' })).toHaveText('TED12:3015:3019:0022:00');
    const links = page.getByTestId('split-documentos').getByRole('link');
    await expect(links).toHaveCount(8);
    for (const l of await links.all()) await expect(l).toHaveAttribute('href', /^https:\/\/www\.cgibs\.gov\.br\/.+\.zip$/);
    await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Devoluções' }).click();
    await expect(page.getByRole('heading', { name: 'E se o pagamento for devolvido?' })).toBeInViewport();
  });

  test('calculadora: exemplo com pagamento parcial, corrigido e em aberto', async ({ page }) => {
    await mockSources(page);
    await page.goto('/split-payment/');
    await expect(page.getByTestId('split-sem-data')).toContainText('Ainda sem data de início');
    const cbs = page.getByTestId('calculo-CBS');
    await expect(cbs).toContainText('CBS segregada: R$ 293,33');
    await expect(cbs).toContainText('R$ 293,33304 → truncado no centavo: R$ 293,33');
    const ibs = page.getByTestId('calculo-IBS');
    await expect(ibs).toContainText('o corrigido pela Plataforma');
    await expect(ibs).toContainText('IBS segregada: R$ 40,00');
    await expect(ibs).toContainText('limitado pelo em aberto');
    await expect(page.getByTestId('split-resultado')).toContainText('Vai para o governo: R$ 333,33');
    await expect(page.getByTestId('split-resultado')).toContainText('Fica para quem recebe: R$ 3.000,00');
  });

  test('calculadora: tributos acima do valor original e pagamento acima do original', async ({ page }) => {
    await mockSources(page);
    await page.goto('/split-payment/');
    await page.getByTestId('split-CBSSPLIT-informado').fill('9.990,00');
    await expect(page.getByTestId('split-problemas')).toContainText('passa do valor original');
    await page.getByRole('button', { name: 'Limpar' }).first().click();
    await expect(page.getByTestId('split-problemas')).toContainText('Informe o valor original');
    await page.getByTestId('split-original').fill('1000');
    await page.getByTestId('split-pago').fill('1100');
    await page.getByTestId('split-CBSSPLIT-informado').fill('90');
    await page.getByTestId('split-IBSSPLIT-informado').fill('10');
    await expect(page.getByTestId('calculo-CBS')).toContainText('pago acima do original não aumenta o tributo');
    await expect(page.getByTestId('split-resultado')).toContainText('Vai para o governo: R$ 100,00');
  });

  test('validador: exemplos do catálogo e erro de forma de iniciação', async ({ page }) => {
    await mockSources(page);
    await page.goto('/split-payment/');
    await page.getByTestId('exemplo-pacs008').click();
    await expect(page.getByTestId('split-xml-resultado')).toContainText('pacs.008: bloco de tributo dentro das regras do catálogo');
    await expect(page.getByTestId('split-xml-avisos')).toContainText('dígitos verificadores');
    await expect(page.getByTestId('split-registros')).toContainText('R$ 50,00');
    await page.getByTestId('exemplo-pain013').click();
    await expect(page.getByTestId('split-xml-resultado')).toContainText('pain.013');
    await expect(page.getByTestId('split-registros')).toContainText('R$ 113,00');
    const xml = page.getByTestId('split-xml');
    await page.getByTestId('exemplo-pacs008').click();
    await xml.fill((await xml.inputValue()).replace('QRES', 'QRDN'));
    await expect(page.getByTestId('split-xml-resultado')).toContainText('quem informa o tributo é o recebedor');
  });

  test('o item de split em "O que muda em 2027" leva à página', async ({ page }) => {
    await mockSources(page);
    await page.goto('/mudancas-pix/');
    await page.getByTestId('mudanca-split-tributario').getByRole('link', { name: /Split payment: calculadora/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Split payment da Reforma Tributária');
  });
});
