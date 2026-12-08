# Split payment da Reforma Tributária: pesquisa nas fontes oficiais

Gerado em 2026-12-08. Base para a futura seção "Split payment" do BacenTools.

**Resumo:** o split payment separa a CBS e o IBS do valor de um pagamento entre empresas, no momento da liquidação, e manda esses tributos direto para o governo. As mensagens do SPI (Pix) e as de TED (STR e PAG) **já têm os campos** em produção. O que ainda não tem data oficial é a entrada em operação da Plataforma Pública da Receita Federal e do CGIBS, e a API Pix ainda está em versão candidata.

## Base legal e documentos

| Documento | Versão / data | O que traz |
|---|---|---|
| Lei Complementar 214/2025, arts. 31 a 35 | 16/01/2025 | Cria o split payment. O art. 35, § 2º, manda implantar de forma gradual, por ato conjunto da Receita Federal e do CGIBS. |
| Ato Técnico Conjunto RFB/CGIBS nº 4 | 28/08/2026 | Manuais de Habilitação e de Redes. |
| Ato Técnico Conjunto RFB/CGIBS nº 5 | 22/09/2026 | Manual de Operações do Split Payment 1.0.1. |
| Catálogo de Mensagens do SPI | 5.12.1 (27/03/2026, produção em 28/06/2026); hoje 5.13.2 | Bloco `Tax` na pacs.008, pain.013 e camt.054. |
| Catálogo de Serviços do SFN | 5.13 | Grupo Split na STR0008 e na PAG0108 (e respostas R2). |
| Manual de Padrões para Iniciação do Pix | 2.11.0-rc1 (29/10/2026), versão futura | Anexo VII: `tributo` e `valorLiquidoEstimado` na API Pix. Anexo VIII: prazo "A definir". |

Fontes:

- [Manual de Operações do Split Payment 1.0.1 (CGIBS)](https://www.cgibs.gov.br/upload/arquivos/202609/24101007-split-payment-manual-de-operacoes-v1-0-1.pdf)
- [Catálogo de Mensagens do SPI 5.13.2 (BCB)](https://www.bcb.gov.br/content/estabilidadefinanceira/cedsfn/Catalogos/spi.5.13.2.zip): planilhas e exemplos `pacs.008_SplitPayment.xml` e `pain.013_SplitPayment.xml`
- Manual de Padrões 2.11.0-rc1: pasta `versoes_futuras` do Regulamento Pix no site do BCB

## Fase 1: "B2B Opcional"

- Só operações entre empresas (pagador e recebedor com CNPJ).
- **Adesão facultativa** para quem origina a transação (quem paga ou quem cobra).
- **Adequação obrigatória para todo PSP** dos arranjos da fase 1: o PSP precisa saber receber, repassar e liquidar os campos, mesmo que o cliente não use.
- Fica fora: iniciação por ITP / Open Finance (`INIC`).

## Dois modelos, seis arranjos

| Modelo | Quem informa os tributos | Arranjos | Quem calcula o valor segregado |
|---|---|---|---|
| **Inteligente** | O pagador | Pix estático (`MANU`, `DICT`, `QRES`, `APES`), TED, TEF | Ninguém recalcula: Segregado = Informado |
| **Super Inteligente** | O recebedor (cobrança) | Pix dinâmico (`QRDN`, `APDN`), Pix Automático (`AUTO`), boleto | Pix: o PSP recebedor direto. Boleto: a Núclea |

No Super Inteligente, a Plataforma Pública pode devolver valores **Corrigido** e **Em Aberto**, que substituem o informado no cálculo.

## Cinco categorias de valor

1. **Informado:** o que quem originou mandou.
2. **Corrigido:** o que a Plataforma Pública corrigiu (só no Super Inteligente).
3. **Em Aberto:** saldo do tributo ainda não pago naquele documento fiscal, segundo a Plataforma.
4. **Segregado:** o que efetivamente sai do pagamento para o tributo.
5. **Aplicado:** o que a Plataforma reconhece como pago.

## Regras de entrada

| Regra | Arranjos do recebedor | Arranjos do pagador |
|---|---|---|
| CBS | Obrigatória (pode ser zero) | Obrigatória |
| IBS | Obrigatório (pode ser zero) | Obrigatório |
| Documento fiscal (DF) | Opcional | Obrigatório |

- Zero não é o mesmo que vazio: zero diz "não há tributo"; vazio diz "não estou usando split".
- DF **Único** ou **Agregador**. O Agregador não passa pelo modelo Super Inteligente.

## Fórmula do valor segregado (Super Inteligente)

Calculada separadamente para a CBS e para o IBS:

```
R = mín( (Vp / Vt) × C ; C ; A )   truncado no centavo
```

- `Vp`: valor pago nesta transação
- `Vt`: valor total da cobrança
- `C`: tributo da cobrança (o Corrigido, se houver; senão o Informado)
- `A`: valor Em Aberto devolvido pela Plataforma

O resultado é truncado (não arredondado) no centavo. Nos arranjos do pagador não há fórmula: Segregado = Informado.

## Marco de liquidação

O manual define, por arranjo, qual mensagem marca a liquidação. Na TED: STR0005, STR0007, STR0008, STR0034 e STR0040; PAG0107, PAG0108, PAG0134 e PAG0143. **Antecipação de recebíveis não é liquidação.**

## O que já está nas mensagens

### SPI (Pix): pacs.008.spi.1.16

- Bloco `Tax` com `RefNb` (documento fiscal) **obrigatório**: até 50 caracteres `[a-zA-Z0-9]`.
- `Rcrd` com exatamente 2 ocorrências: `IBSSPLIT` e `CBSSPLIT`, ambas com `Ctgy` = `INF`.
- `TtlAmt` em BRL, maior ou igual a zero; soma dos dois menor ou igual a `IntrBkSttlmAmt`.
- Só pode ser preenchido se pagador **e** recebedor forem PJ (CNPJ de 14 caracteres alfanuméricos) e a forma de iniciação for `QRES`, `APES`, `MANU` ou `DICT`.
- Não pode ser preenchido em `QRDN`, `APDN` e `AUTO`: nesses, a responsabilidade é do recebedor (via pain.013 / cobrança).
- Exemplo oficial: QRES de 10000.00 com CBS INF de 35.00.

### SPI (Pix): pain.013.spi.2.2 (solicitação de pagamento)

- `Tax` com `RefNb` opcional.
- `Rcrd` de 2 a 4 ocorrências: para cada tributo, `INF` obrigatório e `COR` (corrigido pela Plataforma) opcional.
- A soma usa o `COR` quando existe, senão o `INF`, e deve ser menor ou igual a `InstdAmt`.
- Permitido se o devedor (`cpfCnpjDevedor`) for PJ; sem devedor informado, o pagador precisa ser PJ.
- Exemplo oficial: CBS INF 55 / COR 65; IBS INF 45 / COR 48.

### SPI: camt.054

Repete o bloco para o extrato do participante.

### TED: STR0008 e PAG0108

- `Grupo_..._Split` com `VlrCBS`, `VlrIBS` e `CodDocFis`.
- Regra: CBS + IBS ≤ valor do lançamento.
- Já está nos dados do BacenTools (`src/data/spb/mensagens.json`).

### API Pix (versão candidata 2.11.0-rc1)

- `tributo` e `valorLiquidoEstimado` nas cobranças `cob` e `cobv`, na `cobR` (Pix Automático) e nos webhooks `WebhookCob` e `WebhookCobv`.
- Prazo de entrada: "A definir".

## Cronograma: oficial × não oficial

**Oficial:** não há ato com datas de início. A Receita Federal fala em plataforma no 2º semestre de 2027, de forma gradual e opcional; obrigatoriedade possivelmente em 2028, também sem ato. Os testes de integração com as instituições começaram em 15/10/2026.

**Não oficial (imprensa e consultorias, sem ato):** TEF em março de 2027; TED e Pix estático em abril de 2027; boleto e Pix dinâmico em outubro de 2027. Há quem cite 02/08/2027 e 04/10/2027. Não usar essas datas no produto como se fossem norma.

## O que o BacenTools já tem

- Página `/split-payment/`: guia (fase 1, modelos, categorias, mensagens, datas), calculadora do valor segregado (`calcularSegregado` em `src/lib/split.ts`) e validador do bloco `Tax` da pacs.008 e da pain.013 (`validarTax`), com os exemplos do catálogo.
- Grupo Split da STR0008 e da PAG0108 na consulta de mensagens do SPB.
- O item "Split payment" na página "O que muda em 2027" (situação: sem data oficial).
- Validador e gerador de CNPJ alfanumérico, que o bloco `Tax` exige para pagador e recebedor.

## Ideias para a seção "Split payment"

1. **Guia:** o que é, modelos, arranjos, quem calcula, categorias de valor, cronograma oficial × não oficial.
2. **Calculadora do valor segregado:** entra Vp, Vt, CBS/IBS (informado e corrigido) e Em Aberto; mostra R passo a passo, com o truncamento.
3. **Validador do bloco `Tax`:** colar o XML da pacs.008 ou da pain.013 (ou preencher campos) e conferir as regras do catálogo (PJ dos dois lados, forma de iniciação, 2 registros, soma ≤ valor, RefNb).
4. **Exemplos oficiais:** os XML do catálogo, comentados.
5. **TED:** destaque do Grupo Split na consulta de mensagens do SPB.
