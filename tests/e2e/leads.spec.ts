import { test, expect, mockSources } from './fixtures';
import { CANAL_WHATSAPP, LINK_APOIO } from '../../src/lib/comunidade';

test.describe('novidades e painel', () => {
  test('página inicial: últimas novidades, sem formulário de e-mail; convite do canal só com link', async ({ page }) => {
    await mockSources(page);
    await page.goto('/');
    const novo = page.getByTestId('o-que-ha-de-novo');
    await expect(novo.getByRole('heading', { level: 2 })).toHaveText('O que há de novo no BacenTools');
    await expect(novo.getByRole('listitem')).toHaveCount(4);
    const canal = novo.getByTestId('canal-whatsapp');
    if (CANAL_WHATSAPP) await expect(canal).toHaveAttribute('href', CANAL_WHATSAPP);
    else await expect(canal).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: 'E-mail' })).toHaveCount(0);
    await novo.getByRole('link', { name: 'Ver todas as novidades' }).click();
    await expect(page).toHaveURL('/novidades/');
  });

  test('painel: fora do índice dos buscadores e do sitemap, pede login', async ({ page, request }) => {
    await page.goto('/admin/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByTestId('admin-login')).toBeVisible();
    expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/admin');
    expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /admin/');
  });
});

test('convite para apoiar: aparece no rodapé e na página Sobre só quando há link', async ({ page }) => {
  await mockSources(page);
  await page.goto('/sobre/');
  const rodape = page.getByRole('contentinfo').getByRole('link', { name: 'Apoiar', exact: true });
  const botao = page.getByRole('link', { name: 'Apoiar no GitHub' });
  if (!LINK_APOIO) {
    await expect(rodape).toHaveCount(0);
    await expect(botao).toHaveCount(0);
    return;
  }
  await expect(botao).toHaveAttribute('href', LINK_APOIO);
  await rodape.click();
  await expect(page).toHaveURL('/sobre/#apoiar');
  await expect(botao).toBeInViewport();
});

test('página Sobre: botões do WhatsApp abrem a conversa com a mensagem pronta', async ({ page }) => {
  await mockSources(page);
  await page.goto('/sobre/');
  const botoes = page.getByRole('link', { name: 'Chamar no WhatsApp' });
  await expect(botoes).toHaveCount(2);
  for (const b of await botoes.all()) {
    const url = new URL((await b.getAttribute('href'))!);
    expect(url.origin + url.pathname).toBe('https://wa.me/5511989001603');
    expect(url.searchParams.get('text')).toContain('Vim pelo BacenTools');
    await expect(b).toHaveAttribute('target', '_blank');
  }
  await expect(page.getByText(/98900.?1603/)).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('textbox')).toHaveCount(0);
});

test('Pudim: cartão na página Sobre, faixa na inicial e link no rodapé, cada um com a sua marcação', async ({ page }) => {
  await mockSources(page);
  const destino = (local: string) => `https://pudim-spec.web.app/?utm_source=bacentools&utm_medium=referral&utm_campaign=${local}`;
  await page.goto('/');
  await expect(page.getByTestId('pudim-inicio').getByRole('link', { name: 'Conhecer o Pudim' })).toHaveAttribute('href', destino('inicio'));
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Pudim, para QA' })).toHaveAttribute('href', destino('rodape'));
  await page.goto('/sobre/');
  const cartao = page.getByTestId('pudim-sobre');
  await expect(cartao.getByRole('link', { name: 'Conhecer o Pudim' })).toHaveAttribute('href', destino('sobre'));
  const print = cartao.getByRole('img', { name: /Portal do Pudim/ });
  await print.scrollIntoViewIfNeeded();
  await expect.poll(() => print.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1100);
});
