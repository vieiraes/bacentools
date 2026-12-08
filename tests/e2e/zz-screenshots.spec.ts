import type { Page } from '@playwright/test';
import sharp from 'sharp';
import { test } from './fixtures';
import { SimulatorPage } from './pages/SimulatorPage';

/** Grava o print em docs/img/<nome>.webp (o Playwright só gera PNG/JPEG; o sharp converte). */
async function foto(page: Page, nome: string, fullPage = false) {
  const png = await page.screenshot({ fullPage });
  await sharp(png).webp({ quality: 82 }).toFile(`docs/img/${nome}.webp`);
}

// Gera as imagens do README (só com SCREENSHOT=1, no desktop).
test('imagens do README', async ({ page }, info) => {
  test.skip(!process.env.SCREENSHOT || info.project.name !== 'desktop-chromium');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 820 });
  // imagens com dados reais da BrasilAPI (logos de verdade); o resto da suíte usa a rede simulada
  await page.goto('/');
  await page.getByTestId('destaque-mudancas').waitFor();
  await foto(page, 'inicio');
  await page.goto('/split-payment/');
  await page.getByTestId('exemplo-pacs008').click();
  await page.getByTestId('split-xml-resultado').waitFor();
  await foto(page, 'split-payment', true);
  await page.goto('/mudancas-pix/');
  await foto(page, 'mudancas-pix');
  await page.goto('/cnpj-alfanumerico/');
  await page.getByTestId('cnpj-entrada').fill('12.ABC.345/01DE-35');
  await page.getByTestId('gerar-cnpj').click();
  await page.getByTestId('cnpj-gerado').first().waitFor();
  await foto(page, 'cnpj-alfanumerico', true);
  await page.goto('/gerador-pix/');
  await page.getByTestId('gerador-chave').fill('contato@exemplo.com');
  await page.getByTestId('gerador-nome').fill('Padaria Exemplo');
  await page.getByTestId('gerador-cidade').fill('São Paulo');
  await page.getByTestId('gerador-valor').fill('25,90');
  await page.getByTestId('gerador-txid').fill('PEDIDO123');
  await page.getByRole('img', { name: 'QR Code Pix gerado' }).locator('svg').waitFor();
  await foto(page, 'gerador');
  await page.goto('/decodificador-pix/');
  await page.getByRole('button', { name: 'Exemplo dinâmico do manual' }).click();
  await page.getByTestId('brcode-veredito').waitFor();
  await foto(page, 'decodificador', true);
  await page.goto('/bancos/');
  await page.getByRole('grid').waitFor();
  await page.getByTestId('search').fill('pagamentos');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);
  await foto(page, 'bancos');
  await page.goto('/cenarios-pix/#pacs002-AC06');
  await page.getByTestId('ficha').waitFor();
  for (let i = 0; i < 4; i++) await page.getByTestId('next').click();
  await page.waitForTimeout(1300);
  await foto(page, 'cenarios');
  await page.clock.install({ time: new Date('2026-10-11T12:00:00-03:00') });
  const sim = new SimulatorPage(page);
  await sim.open();
  await page.clock.pauseAt(new Date('2026-10-11T12:00:05-03:00'));
  await sim.scenario({ keyType: 'CPF', category: 'H' });
  await sim.consultNotFound(4);
  await sim.consultFound();
  await sim.pay();
  await sim.consultNotFound(2);
  await page.clock.runFor(600);
  await page.getByRole('region', { name: 'Baldes de fichas' }).scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(700); // fim da animação das barras (tempo real do CSS)
  await foto(page, 'simulador', true);
});
