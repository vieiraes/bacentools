'use client';

import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { debounced, track } from '@/lib/analytics';
import {
  EXEMPLO_PACS008, EXEMPLO_PAIN013, ROTULO_TRIBUTO, TIPOS_TRIBUTO,
  calcularSegregado, paraCentavos, reais, validarTax, type CalculoSegregado, type TipoTributo, type ValidacaoTax,
} from '@/lib/split';

// ---------------------------------------------------------------------------------------------------------
// Calculadora

type Campos = { informado: string; corrigido: string; emAberto: string };
const VAZIO: Campos = { informado: '', corrigido: '', emAberto: '' };
const EXEMPLO = {
  original: '10.000,00',
  pago: '3.333,33',
  tributos: { CBSSPLIT: { informado: '880,00', corrigido: '', emAberto: '' }, IBSSPLIT: { informado: '120,00', corrigido: '150,00', emAberto: '40,00' } } as Record<TipoTributo, Campos>,
};
const NOME_TERMO: Record<CalculoSegregado['termos'][number]['nome'], string> = { proporcional: 'proporcional', referencia: 'C', emAberto: 'em aberto' };

const dinheiro = { inputMode: 'decimal' as const, spellCheck: false, style: { fontVariantNumeric: 'tabular-nums' } };

function Passos({ rotulo, c, vp, vt }: { rotulo: string; c: CalculoSegregado; vp: number; vt: number }) {
  return (
    <Box component="section" aria-label={`Cálculo da ${rotulo}`} data-testid={`calculo-${rotulo}`} sx={{ mt: 2 }}>
      <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>{rotulo} segregada: {reais(c.segregado)}</Typography>
      <Box component="ol" sx={{ pl: 2.5, my: 0.5, display: 'grid', gap: 0.25, fontVariantNumeric: 'tabular-nums' }}>
        <Typography component="li" variant="body2">
          C = {reais(c.referencia)} ({c.origemReferencia === 'corrigido' ? 'o corrigido pela Plataforma, que substitui o informado' : 'o informado, porque não há corrigido'})
        </Typography>
        <Typography component="li" variant="body2">
          (Vp ÷ Vt) × C = ({reais(vp)} ÷ {reais(vt)}) × {reais(c.referencia)} = R$ {c.proporcionalExato}{c.proporcionalDizimaOuMais ? '…' : ''} → truncado no centavo: <strong>{reais(c.proporcional)}</strong>
        </Typography>
        <Typography component="li" variant="body2">
          mín({c.termos.map((t) => `${NOME_TERMO[t.nome]} ${reais(t.valor)}`).join(' ; ')}) = <strong>{reais(c.segregado)}</strong>
          {c.limitadoPor === 'emAberto' && ' (limitado pelo em aberto)'}
          {c.limitadoPor === 'referencia' && c.proporcional > c.referencia && ' (pago acima do original não aumenta o tributo)'}
        </Typography>
      </Box>
    </Box>
  );
}

function Calculadora() {
  const [original, setOriginal] = useState(EXEMPLO.original);
  const [pago, setPago] = useState(EXEMPLO.pago);
  const [tributos, setTributos] = useState<Record<TipoTributo, Campos>>(EXEMPLO.tributos);
  const muda = (t: TipoTributo, campo: keyof Campos, v: string) => setTributos((a) => ({ ...a, [t]: { ...a[t], [campo]: v } }));

  const r = useMemo(() => {
    const problemas: string[] = [];
    const vt = paraCentavos(original);
    const vp = paraCentavos(pago);
    if (vt === null || vt === 0) problemas.push('Informe o valor original da cobrança (maior que zero).');
    if (vp === null) problemas.push('Informe o valor pago.');
    const entradas = TIPOS_TRIBUTO.map((t) => {
      const f = tributos[t];
      const opcional = (v: string, nome: string) => {
        if (!v.trim()) return undefined;
        const c = paraCentavos(v);
        if (c === null) problemas.push(`${ROTULO_TRIBUTO[t]} ${nome}: valor inválido.`);
        return c ?? undefined;
      };
      const informado = paraCentavos(f.informado);
      if (informado === null) problemas.push(`Informe a ${ROTULO_TRIBUTO[t]} informada (pode ser zero).`);
      return { t, entrada: { informado: informado ?? 0, corrigido: opcional(f.corrigido, 'corrigida'), emAberto: opcional(f.emAberto, 'em aberto') } };
    });
    if (problemas.length || vt === null || vp === null) return { problemas };
    const somaReferencia = entradas.reduce((s, e) => s + (e.entrada.corrigido ?? e.entrada.informado), 0);
    if (somaReferencia > vt) problemas.push(`CBS + IBS (${reais(somaReferencia)}) passa do valor original (${reais(vt)}): o PSP recusa, é uma das duas únicas conferências que ele faz.`);
    const calculos = entradas.map((e) => ({ t: e.t, c: calcularSegregado(vp, vt, e.entrada) }));
    const total = calculos.reduce((s, x) => s + x.c.segregado, 0);
    return { problemas, vt, vp, calculos, total };
  }, [original, pago, tributos]);

  return (
    <Paper component="section" id="calculadora" aria-labelledby="calculadora-titulo" sx={{ p: 2, mb: 2, scrollMarginTop: 88 }}>
      <Typography id="calculadora-titulo" variant="h2" sx={{ mb: 0.5 }}>Calculadora do valor segregado</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: '75ch' }}>
        Para Pix dinâmico, Pix Automático e boleto, em que quem cobra informa os tributos. Fórmula da seção 5.2 do Manual de Operações:{' '}
        <Box component="code" sx={{ whiteSpace: 'nowrap' }}>R = mín((Vp ÷ Vt) × C ; C ; A)</Box>, truncada no centavo, calculada à parte para a CBS e para o IBS.
        No Pix estático, na TED e na TEF não há conta: o segregado é o informado pelo pagador.
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
        <TextField label="Valor original (Vt)" helperText="Sem juros nem multa" value={original} onChange={(e) => setOriginal(e.target.value)} slotProps={{ htmlInput: { ...dinheiro, 'data-testid': 'split-original' } }} />
        <TextField label="Valor pago (Vp)" value={pago} onChange={(e) => setPago(e.target.value)} slotProps={{ htmlInput: { ...dinheiro, 'data-testid': 'split-pago' } }} />
      </Box>
      <TableContainer tabIndex={0} role="region" aria-label="Tributos (role para os lados no celular)">
        <Table size="small" sx={{ '& td, & th': { px: 1 }, minWidth: 520 }}>
          <TableHead>
            <TableRow>
              <TableCell component="th">Tributo</TableCell>
              <TableCell component="th">Informado</TableCell>
              <TableCell component="th">Corrigido (opcional)</TableCell>
              <TableCell component="th">Em aberto, A (opcional)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {TIPOS_TRIBUTO.map((t) => (
              <TableRow key={t}>
                <TableCell component="th" scope="row"><strong>{ROTULO_TRIBUTO[t]}</strong></TableCell>
                {(['informado', 'corrigido', 'emAberto'] as const).map((campo) => (
                  <TableCell key={campo}>
                    <TextField
                      size="small"
                      value={tributos[t][campo]}
                      onChange={(e) => muda(t, campo, e.target.value)}
                      slotProps={{ htmlInput: { ...dinheiro, 'aria-label': `${ROTULO_TRIBUTO[t]} ${campo === 'emAberto' ? 'em aberto' : campo}`, 'data-testid': `split-${t}-${campo}` } }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <Button size="small" onClick={() => { setOriginal(EXEMPLO.original); setPago(EXEMPLO.pago); setTributos(EXEMPLO.tributos); }}>Exemplo</Button>
        <Button size="small" onClick={() => { setOriginal(''); setPago(''); setTributos({ CBSSPLIT: VAZIO, IBSSPLIT: VAZIO }); }}>Limpar</Button>
      </Box>

      <Box aria-live="polite" sx={{ mt: 1 }}>
        {r.problemas.length > 0 && (
          <Alert severity={'calculos' in r ? 'warning' : 'info'} sx={{ mt: 1 }} data-testid="split-problemas">
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{r.problemas.map((p) => <li key={p}>{p}</li>)}</Box>
          </Alert>
        )}
        {'calculos' in r && r.calculos && (
          <>
            {r.calculos.map(({ t, c }) => <Passos key={t} rotulo={ROTULO_TRIBUTO[t]} c={c} vp={r.vp} vt={r.vt} />)}
            <Alert severity="success" icon={false} sx={{ mt: 2, fontVariantNumeric: 'tabular-nums' }} data-testid="split-resultado">
              <strong>Vai para o governo: {reais(r.total)}</strong> ({r.calculos.map(({ t, c }) => `${ROTULO_TRIBUTO[t]} ${reais(c.segregado)}`).join(' + ')}).{' '}
              Fica para quem recebe: <strong>{reais(Math.max(r.vp - r.total, 0))}</strong>.
            </Alert>
          </>
        )}
      </Box>
    </Paper>
  );
}

// ---------------------------------------------------------------------------------------------------------
// Validador do bloco <Tax>

/** true só depois que a página abriu no navegador (o validador usa o DOMParser do navegador). */
function useNoNavegador() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}

const trackValidar = debounced((ok: boolean, mensagem?: string) => track('decode', { area: 'split-xml', item_id: mensagem, result: ok ? 'valido' : 'invalido' }));

function Transacoes({ r }: { r: ValidacaoTax }) {
  const varias = r.transacoes.length > 1;
  return (
    <>
      {r.transacoes.filter((t) => t.tax).map((t) => (
        <Box key={t.numero} sx={{ mt: 2 }}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
            {varias ? `Transação ${t.numero}: ` : ''}bloco &lt;Tax&gt; lido
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            Valor {t.valor !== null ? reais(t.valor) : '(ilegível)'}
            {t.formaIniciacao && <> · forma de iniciação <code>{t.formaIniciacao}</code></>}
            {' · '}documento fiscal {t.tax!.docFiscal ? <code>{t.tax!.docFiscal}</code> : '(não informado)'}
          </Typography>
          <TableContainer tabIndex={0} role="region" aria-label={`Registros de tributo${varias ? ` da transação ${t.numero}` : ''}`}>
            <Table size="small" data-testid="split-registros" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              <TableHead>
                <TableRow>
                  <TableCell component="th">Tipo (&lt;Tp&gt;)</TableCell>
                  <TableCell component="th">Categoria (&lt;Ctgy&gt;)</TableCell>
                  <TableCell component="th" align="right">Valor (&lt;TtlAmt&gt;)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {t.tax!.registros.map((reg, i) => (
                  <TableRow key={i}>
                    <TableCell><code>{reg.tipo || '—'}</code></TableCell>
                    <TableCell><code>{reg.categoria || '—'}</code> {reg.categoria === 'INF' ? 'informado' : reg.categoria === 'COR' ? 'corrigido' : ''}</TableCell>
                    <TableCell align="right">{reg.valor !== null ? reais(reg.valor) : 'ilegível'}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={2}><strong>Soma considerada</strong>{r.mensagem === 'pain.013' ? ' (COR quando houver; senão INF)' : ''}</TableCell>
                  <TableCell align="right"><strong>{reais(t.tax!.soma)}</strong></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ))}
    </>
  );
}

function Validador() {
  const navegador = useNoNavegador();
  const [xml, setXml] = useState('');
  const r = useMemo(() => (navegador && xml.trim() ? validarTax(xml, new DOMParser()) : null), [navegador, xml]);
  const erros = r?.achados.filter((a) => a.nivel === 'erro') ?? [];
  const avisos = r?.achados.filter((a) => a.nivel === 'aviso') ?? [];
  const varias = (r?.transacoes.length ?? 0) > 1;
  const prefixo = (n?: number) => (varias && n ? `Transação ${n}: ` : '');

  return (
    <Paper component="section" id="validador" aria-labelledby="validador-titulo" sx={{ p: 2, mb: 2, scrollMarginTop: 88 }}>
      <Typography id="validador-titulo" variant="h2" sx={{ mb: 0.5 }}>Validador do bloco de tributo (&lt;Tax&gt;)</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: '75ch' }}>
        Cole uma pacs.008 (Pix) ou uma pain.013 (solicitação de pagamento), com ou sem o Envelope. O site confere as regras do Catálogo de Mensagens do SPI 5.13.2 para o split:
        pessoa jurídica nas pontas, forma de iniciação, registros de CBS e IBS, categoria, moeda, soma e documento fiscal. Nada sai do seu navegador.
      </Typography>
      <TextField
        fullWidth
        multiline
        minRows={6}
        maxRows={18}
        label="XML da pacs.008 ou da pain.013"
        value={xml}
        onChange={(e) => {
          setXml(e.target.value);
          if (e.target.value.trim()) { const v = validarTax(e.target.value, new DOMParser()); trackValidar(v.ok, v.mensagem); }
        }}
        slotProps={{ htmlInput: { 'data-testid': 'split-xml', spellCheck: false, style: { fontFamily: 'monospace', fontSize: '0.85rem' } } }}
      />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1, alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">Exemplos do catálogo (resumidos):</Typography>
        <Button size="small" variant="outlined" onClick={() => setXml(EXEMPLO_PACS008)} data-testid="exemplo-pacs008">pacs.008 (Pix estático)</Button>
        <Button size="small" variant="outlined" onClick={() => setXml(EXEMPLO_PAIN013)} data-testid="exemplo-pain013">pain.013 (Pix Automático)</Button>
        {xml && <Button size="small" onClick={() => setXml('')}>Limpar</Button>}
      </Box>

      {r && (
        <Box aria-live="polite" sx={{ mt: 2 }}>
          {r.ok ? (
            <Alert severity="success" data-testid="split-xml-resultado">
              <strong>{r.mensagem}: {r.transacoes.some((t) => t.tax) ? 'bloco de tributo dentro das regras do catálogo.' : 'XML lido.'}</strong>
            </Alert>
          ) : (
            <Alert severity="error" data-testid="split-xml-resultado">
              <strong>{r.mensagem ? `${r.mensagem}: ` : ''}{erros.length} {erros.length === 1 ? 'problema' : 'problemas'}.</strong>
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{erros.map((a, i) => <li key={i}>{prefixo(a.transacao)}{a.mensagem}</li>)}</Box>
            </Alert>
          )}
          {avisos.length > 0 && (
            <Alert severity="warning" sx={{ mt: 1 }} data-testid="split-xml-avisos">
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{avisos.map((a, i) => <li key={i}>{prefixo(a.transacao)}{a.mensagem}</li>)}</Box>
            </Alert>
          )}
          <Transacoes r={r} />
        </Box>
      )}
    </Paper>
  );
}

export function SplitView() {
  return (
    <>
      <Calculadora />
      <Validador />
    </>
  );
}
