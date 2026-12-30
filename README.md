<div align="center">

# 🏛️ BacenTools

**Ferramentas gratuitas do Pix e do Banco Central para POs, QAs e devs**

Consultas rápidas e simuladores do dia a dia de quem trabalha com pagamentos instantâneos: sem cadastro, sem servidor e com fonte oficial.

### 🔗 [bacentools.web.app](https://bacentools.web.app)

**Versão 0.3.2** (30/12/2026) · [o que mudou](https://bacentools.web.app/novidades/)

[![CI](https://github.com/vieiraes/bacentools/actions/workflows/ci.yml/badge.svg)](https://github.com/vieiraes/bacentools/actions/workflows/ci.yml)
[![Dados](https://github.com/vieiraes/bacentools/actions/workflows/dados.yml/badge.svg)](https://github.com/vieiraes/bacentools/actions/workflows/dados.yml)
[![Licença](https://img.shields.io/badge/licença-Apache%202.0-0b4f9c)](LICENSE)
![Testes](https://img.shields.io/badge/testes-323%20unit%20%2B%20220%20E2E-2e7d32)
[![Contribuições bem-vindas](https://img.shields.io/badge/contribuições-bem--vindas-2e7d32)](CONTRIBUTING.md#sua-primeira-contribuição)
![Acessibilidade](https://img.shields.io/badge/axe-WCAG%202.2%20AA-0b4f9c)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)

![BacenTools: página inicial, com o destaque do que muda no Pix em 2027](docs/img/inicio.webp)

</div>

## ✨ Ferramentas

| | Ferramenta | Para que serve | Fonte dos dados |
|---|---|---|---|
| 🏦 | **[Bancos](https://bacentools.web.app/bancos/)** | Descobrir de quem é um ISPB ou um código COMPE, com logo e sede | BrasilAPI (dados do BCB) |
| 💠 | **[Participantes do Pix](https://bacentools.web.app/participantes-pix/)** | As 880 instituições do Pix, com modalidade, participação direta ou indireta e início da operação | BrasilAPI (dados do BCB) |
| 📄 | **[Informes SPI e STR](https://bacentools.web.app/informes/)** | Os informes operacionais publicados pelo Banco Central, por ano, com o PDF | Banco Central |
| 🔀 | **[Cenários e erros do Pix](https://bacentools.web.app/cenarios-pix/)** | Animação do caminho do Pix (pagador → SPI → recebedor) em cada erro: quem rejeita, com qual código e o que mostrar ao usuário. São 75 códigos, cada um com a fonte oficial | Catálogo de Mensagens do SPI 5.13.2 e manuais do Pix |
| 🧩 | **[Gerador de QR Code Pix](https://bacentools.web.app/gerador-pix/)** | Monta um QR Code estático (chave, valor, txid, informação adicional) e gera o Copia e Cola e a imagem em PNG. Normaliza CPF, CNPJ (inclusive alfanumérico) e celular, confere os dígitos verificadores e passa o resultado pelo próprio decodificador antes de mostrar | Manual de Padrões para Iniciação do Pix 2.10.0 e EMV® QRCPS-MPM |
| 🔳 | **[Decodificador de QR Code Pix](https://bacentools.web.app/decodificador-pix/)** | Cole um Pix Copia e Cola: tipo (estático, dinâmico, composto), chave, valor, txid, URL e CRC, com cada campo conferido e a seção do manual. Mostra o CRC certo quando o informado está errado | Manual de Padrões para Iniciação do Pix 2.10.0 |
| 🆔 | **[Decodificador de EndToEndId e UUID](https://bacentools.web.app/identificadores-pix/)** | Quem gerou um EndToEndId ou RtrId (nome da instituição pelo ISPB), quando (UTC e Brasília) e o que está fora do formato. Também lê UUID, inclusive a data do v7 | Catálogo do SPI 5.13.2 e RFC 9562 |
| 🔗 | **[Links oficiais do Pix](https://bacentools.web.app/links-pix/)** | Regulamento, manuais (com a versão vigente), instruções normativas, catálogos, API Pix e API do DICT, agrupados por uso | Página "Normas sobre o Pix" do BCB |
| 📅 | **[O que muda no Pix em 2027](https://bacentools.web.app/mudancas-pix/)** | As regras já publicadas e a data em que passam a valer (cobrança híbrida, crédito no Pix, UX 7.4, split tributário), com contagem de dias, e as mudanças recentes | Res. BCB 587, 597 e 603/2026 e manuais do Pix |
| ⚖️ | **[Reforma Tributária](https://bacentools.web.app/reforma-tributaria/)** | A reforma em linguagem simples: linha do tempo interativa de 2026 a 2033, calculadora da CBS e do IBS de uma venda, créditos, notas fiscais e o que muda no Pix, na TED e no boleto | EC 132/2023, LC 214/2025, Receita Federal, CGIBS e Senado |
| ✂️ | **[Split payment da Reforma Tributária](https://bacentools.web.app/split-payment/)** | Como a CBS e o IBS saem do pagamento entre empresas no Pix, na TED e no boleto: os dois modelos, a calculadora do valor segregado passo a passo (`R = mín((Vp ÷ Vt) × C ; C ; A)`, truncado no centavo) e o validador do bloco `<Tax>` da pacs.008 e da pain.013 | Manual de Operações do Split Payment 1.1.0 (RFB/CGIBS) e Catálogo do SPI 5.13.2 |
| 🪪 | **[Gerador e validador de CNPJ alfanumérico](https://bacentools.web.app/cnpj-alfanumerico/)** | Gera CNPJs válidos para teste (alfanuméricos ou numéricos) e valida qualquer CNPJ, com o cálculo do DV passo a passo | IN RFB nº 2.229/2024 |
| 💧 | **[Simulador de fichas do DICT](https://bacentools.web.app/simulador-dict/)** | O *token bucket* das consultas de chave Pix: 200, 400, 404, 429, reposição e devolução por pagamento | Especificação da API do DICT 2.13.0 |

A página **[Novidades](https://bacentools.web.app/novidades/)** é o changelog do site, e o rodapé mostra a versão e o commit publicados.

### 🔁 SPB e TED

Área própria, com menu próprio, só sobre o Sistema de Pagamentos Brasileiro e a TED. Os dados saem dos arquivos oficiais do BCB por um script (`scripts/spb-catalogo.mjs`), não são digitados.

| | Ferramenta | Para que serve | Fonte |
|---|---|---|---|
| 🧭 | **[Visão geral e horário](https://bacentools.web.app/spb/)** | O que é SPB, STR e TED, e se a TED está aberta agora (grade STR02, fuso de Brasília) | Páginas do SPB e do STR; Grade de horários do SPB |
| 🎬 | **[Como funciona a TED](https://bacentools.web.app/spb/ted/)** | Animação da STR0008 com R1 e R2, fila por falta de saldo, agendamento, recusas (ESTR0146, ESTR0300, EGEN0001), devolução (STR0010) e SITRAF (PAG0108) | Catálogo de Serviços do SFN 5.13 |
| 📨 | **[Mensagens da TED](https://bacentools.web.app/spb/mensagens/)** | STR0008, STR0010, PAG0108, PAG0111 e respostas campo a campo: tags, obrigatoriedade, formato, grupos OU, Split, domínios e regras | XSD oficiais 5.13 |
| 🧾 | **[Montar e validar XML](https://bacentools.web.app/spb/xml/)** | Formulário gerado do XSD que monta o `DOC/BCMSG/SISMSG` (NUOp, UTF-16 BE) e validador que diz com qual código o STR recusaria | XSD, Dicionário de Regras e Relação de Erros |
| 📚 | **[Finalidades e domínios](https://bacentools.web.app/spb/dominios/)** | FinlddCli, códigos de devolução, situação no STR e no SITRAF, só os vigentes | Dicionário de Domínios |
| ⚠️ | **[Códigos de erro](https://bacentools.web.app/spb/erros/)** | ESTR, EPAG e EGEN vigentes, uma página por código | Relação de Códigos de Erros |
| 🔗 | **[Links oficiais do SPB](https://bacentools.web.app/spb/links/)** | Catálogo, XSD, domínios, erros, STR, RSFN e Tesouro, conferidos toda semana | BCB e Tesouro Nacional |

<details>
<summary>📸 Mais telas</summary>

![Split payment: calculadora do valor segregado e validador do bloco Tax](docs/img/split-payment.webp)
![O que muda no Pix em 2027](docs/img/mudancas-pix.webp)
![Gerador e validador de CNPJ alfanumérico](docs/img/cnpj-alfanumerico.webp)
![Gerador de QR Code Pix](docs/img/gerador.webp)
![Decodificador de QR Code Pix](docs/img/decodificador.webp)
![Cenários e erros do Pix](docs/img/cenarios.webp)
![Bancos](docs/img/bancos.webp)
![Simulador do DICT](docs/img/simulador.webp)

As imagens saem de `SCREENSHOT=1 npx playwright test zz-screenshots --project=desktop-chromium`, em WebP.

</details>

## 🎯 Por que existe

Quem testa ou especifica produtos de Pix vive consultando o ISPB de um banco, procurando o significado de um `AC06` numa planilha do BCB ou tentando entender por que o DICT devolveu `429`. O BacenTools junta essas respostas num lugar só, com uma regra: **tudo o que é afirmado sobre o Pix tem fonte oficial do Banco Central**, com o documento, a versão e a seção. O que é dedução aparece marcado como dedução.

## 🧪 Estratégia de testes

Este projeto também é uma vitrine de QA. A pirâmide de testes é esta:

| Camada | Ferramenta | O que cobre |
|---|---|---|
| **Regra de negócio** | Vitest | A regra do DICT como função pura: **tabela de decisão** (200, 404 e 429 × saldo do usuário × saldo do participante), **valor-limite** (0; 0,99; 1; 20; teto) e reposição por tempo. Também a busca sem acento, os formatos de ISPB e COMPE, o DV do CNPJ alfanumérico e o valor segregado do split payment, calculado em centavos inteiros (BigInt) e truncado como manda o manual |
| **Propriedades** | fast-check | Para *qualquer* sequência de 80 operações em 300 rodadas: nenhum balde fica negativo ou passa do teto, o 429 nunca cobra e as funções não alteram o estado recebido |
| **Rastreabilidade** | Vitest | Todo código de erro exibido precisa ter fonte oficial do BCB e o local exato nela. Códigos fora de vigor (DS0H, DS24) não aparecem como vigentes. Os fluxos seguem a ordem do Manual de Fluxos (ACSP → ACCC → ACSC) |
| **Contrato** | Vitest + zod + fixtures reais | Amostras gravadas da BrasilAPI e do BCB passam pelos validadores. Se a fonte mudar de formato, o teste quebra antes da tela |
| **Resiliência** | Vitest | Fonte fora do ar: o site usa a cópia diária. Fonte e cópia fora: o erro chega à tela. Um item quebrado é descartado sem derrubar a lista |
| **E2E** | Playwright (desktop e celular) | Page Object, **rede simulada** (`page.route` com fixtures), **relógio controlado** (`page.clock`), espera da hidratação, redirecionamento 301, sitemap e falha automática com erro no console |
| **Acessibilidade** | axe-core | WCAG 2.2 AA em todas as páginas, no desktop e no celular, e sem rolagem lateral |
| **XSD oficial** | xmllint (libxml2 em WebAssembly) | O XML que o site monta é validado contra os XSD oficiais do BCB (`tests/fixtures/xsd`), e a prova contrária: o que o site recusa, o XSD também recusa |
| **Estático** | TypeScript estrito + ESLint | Na CI, junto com a cobertura mínima de 95% nas regras (`src/lib`) |

### 🐞 Bugs que os testes encontraram

| Onde | Bug | Como foi pego |
|---|---|---|
| Simulador (versão antiga) | O Pix **gastava** ficha, mas no DICT o pagamento **devolve** | Revisão da regra contra a especificação, depois virou teste da tabela de decisão |
| Simulador (versão antiga) | Os status estavam trocados: o balde vazio devolvia 400 (deveria ser 429) e a chave inexistente devolvia 429 (deveria ser 404) | Tabela de decisão |
| Simulador (versão antiga) | O balde do ISPB ficava **negativo**: a regra conferia `≥ 1` e depois tirava 3 | Valor-limite e propriedade "nunca negativo" |
| Simulador (versão antiga) | Dois cliques no mesmo instante liam o mesmo saldo (condição de corrida) | Teste de regressão |
| Cenários do Pix | A animação pintava de vermelho quem *recebia* a rejeição em vez de quem a originou | Revisão das capturas, depois virou teste da função `nodeStates` |
| Cenários do Pix | O ACSC ao pagador vinha antes do ACCC ao recebedor | Teste comparando com o Manual de Fluxos 2.1, seção 3.1.1 |
| Site | A data da base mudava de dia conforme o fuso do visitante e quebrava a hidratação do React (erro #418) | E2E na CI, onde o build roda em UTC |
| Site | Contraste insuficiente no laranja de aviso e no botão não selecionado do ToggleButton | axe |
| Decodificador de QR Code (versão da extensão QA Tools) | O CRC era procurado pelo **primeiro** `6304` do texto: uma chave como `ana6304@ex.com` fazia um código válido ser dado como inválido | Teste de regressão; o CRC agora é o último elemento da estrutura |
| Decodificador de QR Code | Nos exemplos reais de cobrança com vencimento, o valor vem no BR Code dinâmico, que o app pagador deve ignorar (seção 2.7) | Virou aviso na conferência e teste com URL de 77 caracteres (o limite) |
| Área SPB (planejamento) | Eu ia anunciar o grupo Split (CBS/IBS) como novidade da versão 5.13 do catálogo, mas a comparação dos XSD mostrou que a TED é igual na 5.12; a Planilha de Alterações confirmou que o Split entrou na 5.12 | Script que compara as duas versões a cada atualização |
| Mensagens e cenários | Um link para outra mensagem (`#PAG0108`) na mesma página não trocava o conteúdo; o mesmo valia nos cenários do Pix | E2E que navega pelo endereço na mesma página |
| Testes | Um arquivo de teste com `require` e alias não carregava, e o resumo mostrava "205 passed" mesmo assim | Conferir também a linha "Test Files" |
| O que muda em 2027 | O item do split payment dizia que os campos estavam só em versão candidata; a leitura do Catálogo do SPI 5.13.2 mostrou que estão em produção desde 28/06/2026 (versão 5.12.1) | Conferência com as planilhas do catálogo antes de construir a página |
| Site | Ao abrir um menu ou um select, a página inteira andava alguns pixels para o lado (o MUI trava a rolagem e some a barra) | Medição com Playwright e E2E que confere a posição do conteúdo com o menu aberto |
| Site | "1 instituições" | Revisão visual, depois virou teste da função `plural` |

A avaliação que deu início a esse trabalho está em [docs/historico/](docs/historico/avaliacao-simulador-dict-2026-10.md).

## 🏗️ Arquitetura

```
src/
├── app/                    páginas (Next.js App Router, exportação estática)
├── components/             moldura, busca, tabela (MUI X DataGrid, carregada só no navegador)
├── features/
│   ├── fluxo/              animação das mensagens (Pix e TED, Motion), dirigida por dados
│   └── simulador/          tela e store do simulador do DICT (useSyncExternalStore)
├── data/erros-pix.json     base de códigos levantada nos documentos oficiais do BCB
└── lib/
    ├── domain/             regras puras, sem React: token bucket do DICT, busca, formatos
    ├── split.ts            split payment: valor segregado e conferência do bloco Tax
    ├── reforma.ts         Reforma Tributária: linha do tempo, tratamentos e conta da nota
    ├── cnpj.ts             CNPJ alfanumérico: DV, gerador e validador
    ├── mudancas.ts         o que muda no Pix (datas e fontes oficiais)
    ├── novidades.ts        changelog do site (a versão do topo é a do package.json)
    ├── pix-erros/          catálogo validado (zod) e gerador de cenários
    └── sources/            BrasilAPI e BCB: validação e cópia diária de reserva
public/data/                cópia diária de bancos e participantes (GitHub Action)
tests/unit · tests/e2e      Vitest · Playwright
```

**Decisões:**
- **Sem servidor:** as fontes aceitam chamadas do navegador. O site sai de graça, simples e com menos pontos de falha.
- **Links oficiais conferidos toda semana:** a Action "Verificar links" abre cada link (pela API do site do BCB, porque ele responde 200 até para página que não existe), grava a data em `public/data/links-status.json` e abre uma issue se algum quebrar. A página `/links-pix/` lê esse arquivo direto do GitHub e mostra a última verificação.
- **Cópia diária como reserva:** se a BrasilAPI cair, o site continua de pé e mostra a data da cópia.
- **Regras isoladas em `lib/`:** dá para testar sem navegador.
- **Leads no Firestore sem servidor:** os contatos recebidos pelo antigo formulário (retirado em 12/2026) ficam no Firestore; as `firestore.rules` só aceitam a criação de um lead válido e só o administrador lê. A mesma validação existe em `src/lib/leads.ts` (testada) e nas regras.

**Stack:** Next.js 15 (Turbopack), React 19, TypeScript, MUI 9 + MUI X DataGrid, Motion, TanStack Query, zod, Vitest, fast-check, Playwright, axe-core, GitHub Actions e Firebase Hosting.

## 🚀 Rodando localmente

```bash
git clone https://github.com/vieiraes/bacentools.git
cd bacentools
npm ci
npm run dev          # http://localhost:3000
npm run coverage     # testes unitários com cobertura
npm run e2e          # build estático + Playwright (desktop e celular)
```

## 🤝 Contribuindo

Contribuições são muito bem-vindas, de ferramentas novas a correções e testes. Leia o [guia de contribuição](CONTRIBUTING.md) e abra uma [issue](https://github.com/vieiraes/bacentools/issues/new/choose) para conversar. Informação sobre o Pix só entra com fonte oficial do BCB.

Dúvidas, ideias e conversa sobre o projeto ficam nas [Discussions](https://github.com/vieiraes/bacentools/discussions). Bugs e tarefas, nas [issues](https://github.com/vieiraes/bacentools/issues).

**Primeira vez?** Comece pelas issues [good first issue](https://github.com/vieiraes/bacentools/labels/good%20first%20issue). A mais comum é trocar o link de um documento do BCB que saiu versão nova: os passos estão em [Sua primeira contribuição](CONTRIBUTING.md#sua-primeira-contribuição). Nas páginas de links oficiais, cada documento mostra a data em que foi conferido, e é por ela que se vê o que está precisando de revisão.

Toda contribuição aceita ganha crédito na página de [Novidades](https://bacentools.web.app/novidades/) do site e na lista abaixo.

### 🙌 Quem já contribuiu

<p>
  <a href="https://github.com/victorvlr" title="victorvlr"><img src="https://github.com/victorvlr.png?size=96" width="48" height="48" alt="victorvlr" /></a>
  <a href="https://github.com/pedro-joaquim244" title="pedro-joaquim244"><img src="https://github.com/pedro-joaquim244.png?size=96" width="48" height="48" alt="pedro-joaquim244" /></a>
  <a href="https://github.com/RosApr" title="RosApr"><img src="https://github.com/RosApr.png?size=96" width="48" height="48" alt="RosApr" /></a>
</p>

## 👤 Criador

Criado e mantido por **[Bruno Vieira](https://github.com/vieiraes)**, QA especialista em meios de pagamento. Precisa de QA para Pix (testes de SPI e DICT, homologação, automação E2E, testes de carga)? Fale comigo pela página **[Sobre](https://bacentools.web.app/sobre/#contato)**.

Se o BacenTools te ajudou, deixe uma ⭐ no repositório.

## 📜 Licença e crédito

Distribuído sob a **[Apache License 2.0](LICENSE)**. Você pode usar, estudar, modificar e redistribuir, inclusive comercialmente, desde que:

- mantenha o arquivo **[NOTICE](NOTICE)**, com o **crédito a Bruno Vieira como criador do projeto** e o link do repositório original;
- informe as mudanças feitas nos arquivos alterados;
- inclua uma cópia da licença.

> Os dados vêm de fontes públicas: [Banco Central do Brasil](https://www.bcb.gov.br) e [BrasilAPI](https://brasilapi.com.br). **O BacenTools não é um serviço oficial do Banco Central.**
