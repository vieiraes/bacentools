import type { Metadata } from 'next';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { PageHeader } from '@/components/PageHeader';
import { metaFerramenta } from '@/lib/seo';
import { TOOLS } from '@/lib/tools';
import { SplitView } from './SplitView';

const tool = TOOLS.find((t) => t.path === '/split-payment/')!;
export const metadata: Metadata = metaFerramenta(tool, 'Split payment da CBS e do IBS no Pix, na TED e no boleto: modelos, calculadora do valor segregado e validador da pacs.008 e da pain.013');

const MANUAL = 'https://www.cgibs.gov.br/upload/arquivos/202609/24101007-split-payment-manual-de-operacoes-v1-0-1.pdf';
const CATALOGO_SPI = 'https://www.bcb.gov.br/content/estabilidadefinanceira/cedsfn/Catalogos/spi.5.13.2.zip';

const NAV = [
  ['como-funciona', 'Como funciona'],
  ['calculadora', 'Calculadora'],
  ['validador', 'Validador do XML'],
  ['mensagens', 'Onde fica nas mensagens'],
  ['datas', 'Datas'],
] as const;

const MODELOS = [
  { modelo: 'Inteligente', quem: 'Quem paga', meios: 'Pix estático (MANU, DICT, QRES, APES), TED e TEF', calcula: 'Ninguém: o segregado é o informado' },
  { modelo: 'Super Inteligente', quem: 'Quem cobra', meios: 'Pix dinâmico (QRDN, APDN), Pix Automático (AUTO) e boleto', calcula: 'No Pix, o PSP do recebedor (participante direto). No boleto, a Núclea' },
];

const CATEGORIAS = [
  ['Informado', 'O que quem pagou ou cobrou declarou ao iniciar a transação.'],
  ['Corrigido', 'O que a Plataforma Pública devolve quando o informado diverge do documento fiscal. Substitui o informado no cálculo (só no Super Inteligente).'],
  ['Em aberto', 'O saldo do tributo que ainda falta pagar naquele documento fiscal, segundo a Plataforma. É o teto do que pode ser segregado.'],
  ['Segregado', 'O que sai do pagamento e vai para o governo: a CBS para a Receita Federal (evento TES) e o IBS para o CGIBS (evento STR).'],
  ['Aplicado', 'O que a Plataforma reconhece como pago depois do repasse.'],
];

const MENSAGENS = [
  { msg: 'pacs.008 (Pix)', onde: '<Tax> em <CdtTrfTxInf>', regra: 'Quem paga informa. Só entre CNPJs e em MANU, DICT, QRES ou APES. Documento fiscal (<RefNb>) obrigatório e 2 registros: CBSSPLIT e IBSSPLIT, os dois INF. A soma não passa de <IntrBkSttlmAmt>.' },
  { msg: 'pain.013 (solicitação de pagamento)', onde: '<Tax> em <CdtTrfTx>', regra: 'Quem cobra informa. Devedor (ou, sem ele, pagador) com CNPJ. Documento fiscal opcional e de 2 a 4 registros: INF obrigatório e COR opcional para cada tributo. A soma usa o COR, se houver, e não passa de <InstdAmt>.' },
  { msg: 'camt.054 (aviso de lançamento)', onde: '<Tax> em <TxDtls>', regra: 'Repete o bloco da transação para o participante.' },
  { msg: 'STR0008 e PAG0108 (TED)', onde: 'Grupo Split', regra: 'VlrCBS, VlrIBS e CodDocFis. CBS + IBS não passa do valor do lançamento.', link: '/spb/mensagens/#STR0008' },
  { msg: 'API Pix (versão candidata 2.11.0-rc1)', onde: 'tributo e valorLiquidoEstimado', regra: 'Nas cobranças cob, cobv e cobR e nos webhooks. Prazo de entrada “a definir” no próprio manual.' },
];

function Secao({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <Paper component="section" id={id} aria-labelledby={`${id}-titulo`} sx={{ p: 2, mb: 2, scrollMarginTop: 88 }}>
      <Typography id={`${id}-titulo`} variant="h2" sx={{ mb: 1 }}>{titulo}</Typography>
      {children}
    </Paper>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader tool={tool} />
      <Alert severity="warning" sx={{ mb: 2 }} data-testid="split-sem-data">
        <strong>Ainda sem data de início.</strong> Os campos já estão nas mensagens do Pix e da TED, mas a Receita Federal e o CGIBS não publicaram o ato que diz quando o split começa a valer.
        As datas mês a mês que circulam na imprensa não estão em nenhuma norma.
      </Alert>

      <Box component="nav" aria-label="Nesta página" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mb: 2 }}>
        {NAV.map(([id, rotulo]) => <Link key={id} href={`#${id}`} variant="body2">{rotulo}</Link>)}
      </Box>

      <Secao id="como-funciona" titulo="Como funciona">
        <Typography sx={{ mb: 1.5, maxWidth: '75ch' }}>
          Num pagamento entre empresas, a CBS e o IBS da venda saem do valor no momento da liquidação e vão direto para o governo; o recebedor fica com o resto.
          A Lei Complementar 214/2025 (arts. 31 a 35) criou o mecanismo, e o Manual de Operações da Receita Federal e do CGIBS define como cada meio de pagamento funciona.
        </Typography>
        <Typography variant="h3" sx={{ fontSize: '1.05rem', fontWeight: 700, mb: 0.5 }}>Fase 1: “B2B Opcional”</Typography>
        <Box component="ul" sx={{ pl: 2.5, mt: 0, mb: 1.5, display: 'grid', gap: 0.25 }}>
          <Typography component="li" variant="body2">Só entre empresas: quem paga e quem recebe com CNPJ.</Typography>
          <Typography component="li" variant="body2">Usar é opcional para quem paga ou cobra. Estar pronto é obrigatório para todo PSP desses meios de pagamento, mesmo que o cliente não use.</Typography>
          <Typography component="li" variant="body2">O Pix por iniciador de pagamento (INIC) fica fora.</Typography>
        </Box>
        <Typography variant="h3" sx={{ fontSize: '1.05rem', fontWeight: 700, mb: 0.5 }}>Os dois modelos</Typography>
        <TableContainer tabIndex={0} role="region" aria-label="Modelos do split payment (role para os lados no celular)" sx={{ mb: 1.5 }}>
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell component="th">Modelo</TableCell>
                <TableCell component="th">Quem informa os tributos</TableCell>
                <TableCell component="th">Meios de pagamento</TableCell>
                <TableCell component="th">Quem calcula o segregado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MODELOS.map((m) => (
                <TableRow key={m.modelo}>
                  <TableCell component="th" scope="row"><strong>{m.modelo}</strong></TableCell>
                  <TableCell>{m.quem}</TableCell>
                  <TableCell>{m.meios}</TableCell>
                  <TableCell>{m.calcula}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Typography variant="h3" sx={{ fontSize: '1.05rem', fontWeight: 700, mb: 0.5 }}>Os cinco valores de cada tributo</Typography>
        <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { sm: 'max-content 1fr' }, columnGap: 2, rowGap: 0.5 }}>
          {CATEGORIAS.map(([nome, texto]) => (
            <Box key={nome} sx={{ display: 'contents' }}>
              <Typography component="dt" variant="body2" sx={{ fontWeight: 700 }}>{nome}</Typography>
              <Typography component="dd" variant="body2" sx={{ m: 0, mb: { xs: 0.75, sm: 0 } }}>{texto}</Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, maxWidth: '75ch' }}>
          Zero não é o mesmo que vazio: tributo zero quer dizer “não há tributo”; campo vazio quer dizer “não estou usando split”. O PSP não confere o tributo com a nota fiscal:
          só recusa valor negativo e CBS + IBS acima do valor original. Antecipar recebíveis não conta como liquidação.
        </Typography>
      </Secao>

      <SplitView />

      <Secao id="mensagens" titulo="Onde fica nas mensagens">
        <TableContainer tabIndex={0} role="region" aria-label="Campos do split nas mensagens (role para os lados no celular)">
          <Table size="small" sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                <TableCell component="th">Mensagem</TableCell>
                <TableCell component="th">Onde</TableCell>
                <TableCell component="th">Regra</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MENSAGENS.map((m) => (
                <TableRow key={m.msg}>
                  <TableCell component="th" scope="row" sx={{ whiteSpace: { sm: 'nowrap' } }}>
                    {m.link ? <Link href={m.link}>{m.msg}</Link> : <strong>{m.msg}</strong>}
                  </TableCell>
                  <TableCell><code>{m.onde}</code></TableCell>
                  <TableCell>{m.regra}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Os campos do Pix entraram no Catálogo de Mensagens do SPI 5.12.1, em produção desde 28/06/2026. Os da TED estão no Catálogo de Serviços do SFN 5.13.
        </Typography>
      </Secao>

      <Secao id="datas" titulo="Datas">
        <Box component="ul" sx={{ pl: 2.5, mt: 0, display: 'grid', gap: 0.5 }}>
          <Typography component="li" variant="body2">
            <strong>Oficial:</strong> não há ato com data de início. A lei manda implantar aos poucos, por ato conjunto da Receita Federal e do CGIBS (art. 35, § 2º).
            Os testes de integração com as instituições começaram em 15/10/2026.
          </Typography>
          <Typography component="li" variant="body2">
            <strong>Não oficial:</strong> imprensa e consultorias falam em TEF em março de 2027, TED e Pix estático em abril e boleto e Pix dinâmico em outubro. Nenhuma dessas datas está em norma.
          </Typography>
        </Box>
        <Typography variant="body2">
          Quando sair o ato, a data aparece em <Link href="/mudancas-pix/#split-tributario">O que muda no Pix em 2027</Link>.
        </Typography>
      </Secao>

      <Typography variant="body2" color="text.secondary">
        Fontes: <Link href={MANUAL}>Manual de Operações do Split Payment 1.0.1 (Receita Federal e CGIBS)</Link> · <Link href={CATALOGO_SPI}>Catálogo de Mensagens do SPI 5.13.2 (BCB)</Link>, com os exemplos{' '}
        <code>pacs.008_SplitPayment.xml</code> e <code>pain.013_SplitPayment.xml</code>.
      </Typography>
    </>
  );
}
