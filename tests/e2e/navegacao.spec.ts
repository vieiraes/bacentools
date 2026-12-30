import { test, expect, mockSources } from './fixtures';

test.describe('navegação e SEO', () => {
  test('a página inicial lista todas as ferramentas e cada cartão leva à página certa', async ({ page }) => {
    await mockSources(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('BacenTools');
    const cards = page.getByRole('navigation', { name: 'Ferramentas do Pix' }).getByRole('link');
    await expect(cards).toHaveCount(10);
    await expect(page.getByRole('navigation', { name: 'Reforma Tributária' }).getByRole('link')).toHaveCount(2);
    await expect(page.getByRole('navigation', { name: 'Ferramentas do SPB' }).getByRole('link').first()).toHaveAttribute('href', '/spb/');
    for (const [name, path, h1] of [
      [/^Bancos/, '/bancos/', 'Bancos'],
      [/^Participantes do Pix/, '/participantes-pix/', 'Participantes do Pix'],
      [/^Informes SPI e STR/, '/informes/', 'Informes SPI e STR'],
      [/^Gerador de QR Code/, '/gerador-pix/', 'Gerador de QR Code Pix'],
      [/^Links oficiais/, '/links-pix/', 'Links oficiais do Pix'],
      [/^Decodificador de QR Code/, '/decodificador-pix/', 'Decodificador de QR Code Pix'],
      [/^Decodificador de EndToEndId/, '/identificadores-pix/', 'Decodificador de EndToEndId e UUID'],
      [/^Simulador de fichas/, '/simulador-dict/', 'Simulador de fichas do DICT'],
      [/^Gerador e validador de CNPJ/, '/cnpj-alfanumerico/', 'Gerador e validador de CNPJ alfanumérico'],
    ] as const) {
      await page.goto('/');
      await cards.filter({ hasText: name }).click();
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    }
  });

  test('menu "Ferramentas" da barra do topo leva aos decodificadores (gaveta no celular)', async ({ page, isMobile }) => {
    await mockSources(page);
    await page.goto('/');
    for (const [item, path] of [
      ['Gerador de QR Code Pix', '/gerador-pix/'],
      ['Decodificador Pix (QR Code)', '/decodificador-pix/'],
      ['Decodificador UUID v7 e EndToEndId', '/identificadores-pix/'],
      ['Links oficiais do Pix', '/links-pix/'],
      ['O que muda em 2027', '/mudancas-pix/'],
      ['CNPJ alfanumérico', '/cnpj-alfanumerico/'],
    ] as const) {
      if (isMobile) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        await page.getByRole('link', { name: item }).click();
      } else {
        await page.getByRole('banner').getByRole('button', { name: 'Ferramentas' }).click();
        await page.getByRole('menuitem', { name: item }).click();
      }
      await expect(page).toHaveURL(path);
    }
  });

  test('abrir menu ou select não trava a rolagem (a página não pula para o lado)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no celular os menus do topo viram gaveta e a barra de rolagem não ocupa espaço');
    await mockSources(page);
    await page.goto('/');
    const travada = () => page.evaluate(() => document.body.style.overflow === 'hidden' || document.body.style.paddingRight !== '');
    for (const nome of ['Ferramentas', 'Reforma Tributária', 'SPB e TED']) {
      await page.getByRole('banner').getByRole('button', { name: nome }).click();
      await expect(page.getByRole('menu')).toBeVisible();
      expect(await travada(), nome).toBe(false);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);
    }
    await page.goto('/simulador-dict/');
    await page.getByLabel('Tipo de chave').click();
    await expect(page.getByRole('listbox')).toBeVisible();
    expect(await travada(), 'select').toBe(false);
  });

  test('a barra do topo cabe na tela em 1200, 1280 e 1440 px', async ({ page, isMobile }) => {
    test.skip(isMobile, 'no celular os menus do topo viram gaveta');
    await mockSources(page);
    await page.goto('/');
    for (const width of [1200, 1280, 1440]) {
      await page.setViewportSize({ width, height: 700 });
      const sobra = await page.getByRole('banner').locator('.MuiToolbar-root').evaluate((b) => b.clientWidth - b.scrollWidth);
      expect(sobra, `${width}px`).toBeGreaterThanOrEqual(0);
    }
  });

  test('rodapé mostra a versão publicada (package.json + commit) e leva às novidades', async ({ page }) => {
    await mockSources(page);
    await page.goto('/');
    const versao = page.getByTestId('versao');
    await expect(versao).toHaveText(/^v\d+\.\d+\.\d+ ·[0-9a-f]{7,}\*?$|^v\d+\.\d+\.\d+ ·nogit$/);
    await expect(versao).toHaveAttribute('title', /^BacenTools v\d+\.\d+\.\d+ · \S+ · build \d{2}\/\d{2}\/\d{4}/);
    const numero = (await versao.innerText()).split(' ')[0];
    await versao.click();
    await expect(page).toHaveURL('/novidades/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Novidades');
    await expect(page.getByRole('article').first().getByRole('heading', { level: 2 })).toHaveText(numero);
    await expect(page.getByRole('article').first()).toContainText('Versão atual');
  });

  test('página inicial mostra a última atualização, a mesma data da versão atual nas novidades', async ({ page }) => {
    await mockSources(page);
    await page.goto('/');
    const etiqueta = page.getByTestId('ultima-atualizacao');
    await expect(etiqueta).toContainText(/Última atualização do site: \d{2}\/\d{2}\/\d{4}/);
    const data = await etiqueta.locator('time').innerText();
    await etiqueta.getByRole('link', { name: 'ver o que mudou' }).click();
    await expect(page).toHaveURL('/novidades/');
    await expect(page.getByRole('article').first()).toContainText(data);
  });

  test('menu "SPB e TED" leva à área do SPB (gaveta no celular)', async ({ page, isMobile }) => {
    await mockSources(page);
    await page.goto('/');
    for (const [item, path, h1] of [['Visão geral e horário da TED', '/spb/', 'SPB e TED: visão geral'], ['Links oficiais do SPB', '/spb/links/', 'Links oficiais do SPB']] as const) {
      if (isMobile) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        await page.getByRole('link', { name: item }).click();
      } else {
        await page.getByRole('banner').getByRole('button', { name: 'SPB e TED' }).click();
        await page.getByRole('menuitem', { name: item }).click();
      }
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    }
  });

  test('menu "Reforma Tributária" leva à página da reforma e ao split payment (gaveta no celular)', async ({ page, isMobile }) => {
    await mockSources(page);
    await page.goto('/');
    for (const [item, path, h1] of [['Entenda a reforma', '/reforma-tributaria/', 'Reforma Tributária'], ['Split payment (CBS e IBS)', '/split-payment/', 'Split payment da Reforma Tributária']] as const) {
      if (isMobile) {
        await page.getByRole('button', { name: 'Abrir menu' }).click();
        await page.getByRole('link', { name: item }).click();
      } else {
        await page.getByRole('banner').getByRole('button', { name: 'Reforma Tributária' }).click();
        await page.getByRole('menuitem', { name: item }).click();
      }
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    }
  });

  test('cada página tem título próprio para buscadores', async ({ page }) => {
    await mockSources(page);
    for (const [path, title] of [['/bancos/', /Bancos por ISPB e código COMPE · BacenTools/], ['/simulador-dict/', /Simulador de fichas do DICT/]] as const) {
      await page.goto(path);
      await expect(page).toHaveTitle(title);
    }
  });

  test('links antigos (/banks) continuam funcionando com redirecionamento 301', async ({ page }) => {
    await mockSources(page);
    const res = await page.request.get('/banks', { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers().location).toBe('/bancos/');
  });

  test('sitemap.xml lista as ferramentas', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const p of ['/bancos/', '/participantes-pix/', '/informes/', '/simulador-dict/']) expect(xml).toContain(`https://bacentools.web.app${p}`);
  });
});

test.describe('SEO: páginas por código de erro', () => {
  test('a página do AC06 tem título, resposta, fonte oficial, FAQ estruturado e leva à animação', async ({ page }) => {
    await page.goto('/erros-pix/ac06/');
    await expect(page).toHaveTitle(/AC06 no Pix: conta transacional do usuário recebedor encontra-se bloqueada/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AC06 no Pix');
    await expect(page.getByRole('link', { name: /Catálogo de Mensagens do SPI/ })).toHaveAttribute('href', /bcb\.gov\.br/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((t) => t.includes('"FAQPage"'))).toBe(true);
    await page.getByRole('link', { name: 'Ver a animação deste erro' }).click();
    await expect(page).toHaveURL(/\/cenarios-pix\/#pacs002-AC06$/);
  });

  test('índice lista os 76 códigos com links e o sitemap inclui as páginas', async ({ page, request }) => {
    await page.goto('/erros-pix/');
    await expect(page.locator('a[href^="/erros-pix/"]')).toHaveCount(76);
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).toContain('https://bacentools.web.app/erros-pix/devolucao-md06/');
    expect(xml).toContain('https://bacentools.web.app/erros-pix/dict-429-rate-limited/');
    expect(xml).toContain('https://bacentools.web.app/erros-pix/dict-400-account-type-invalid/');
  });
});

test('página inicial: seções nascem abertas, recolhem e voltam a abrir ao recarregar', async ({ page }) => {
  await mockSources(page);
  await page.goto('/');
  for (const [titulo, lista] of [['Reforma Tributária', 'Reforma Tributária'], ['Pix', 'Ferramentas do Pix'], ['SPB e TED', 'Ferramentas do SPB']]) {
    const botao = page.getByRole('main').getByRole('heading', { level: 2 }).getByRole('button', { name: new RegExp(`^${titulo}`) });
    const cartoes = page.getByRole('main').getByRole('navigation', { name: lista, exact: true });
    await expect(botao).toHaveAttribute('aria-expanded', 'true');
    await expect(cartoes).toBeVisible();
    await botao.click();
    await expect(botao).toHaveAttribute('aria-expanded', 'false');
    await expect(cartoes).toBeHidden();
    await botao.press('Enter');
    await expect(cartoes).toBeVisible();
    await botao.click();
    await expect(cartoes).toBeHidden();
  }
  await page.reload();
  await expect(page.getByRole('navigation', { name: 'Ferramentas do Pix' })).toBeVisible();
});
