'use client';

import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { CopyButton } from '@/components/CopyButton';
import { debounced, track } from '@/lib/analytics';
import { formatarCnpj, gerarCnpj, validarCnpj, type PassoDv } from '@/lib/cnpj';

const trackValida = debounced((valido: boolean, alfa: boolean) => track('decode', { area: 'cnpj', item_id: alfa ? 'alfanumerico' : 'numerico', result: valido ? 'valido' : 'invalido' }));
const EXEMPLO = '12.ABC.345/01DE-35'; // exemplo do Manual de Padrões para Iniciação do Pix (BCB)

function Calculo({ titulo, p }: { titulo: string; p: PassoDv }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" component="h3">{titulo}</Typography>
      <TableContainer tabIndex={0} role="region" aria-label={`${titulo} (role para os lados no celular)`}>
        <Table size="small" sx={{ '& td, & th': { px: 0.75, textAlign: 'center', fontVariantNumeric: 'tabular-nums' } }}>
          <TableHead>
            <TableRow>
              <TableCell component="th" scope="row" sx={{ textAlign: 'left !important' }}>Caractere</TableCell>
              {p.caracteres.map((x, i) => <TableCell key={i}><strong>{x.c}</strong></TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow><TableCell component="th" scope="row" sx={{ textAlign: 'left !important' }}>Valor (ASCII − 48)</TableCell>{p.caracteres.map((x, i) => <TableCell key={i}>{x.valor}</TableCell>)}</TableRow>
            <TableRow><TableCell component="th" scope="row" sx={{ textAlign: 'left !important' }}>Peso</TableCell>{p.caracteres.map((x, i) => <TableCell key={i}>{x.peso}</TableCell>)}</TableRow>
            <TableRow><TableCell component="th" scope="row" sx={{ textAlign: 'left !important' }}>Produto</TableCell>{p.caracteres.map((x, i) => <TableCell key={i}>{x.produto}</TableCell>)}</TableRow>
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        Soma {p.soma} · resto da divisão por 11 = {p.resto} · {p.resto < 2 ? 'resto menor que 2, DV = 0' : `DV = 11 − ${p.resto} = ${p.dv}`}
      </Typography>
    </Box>
  );
}

function Validar() {
  const [texto, setTexto] = useState('');
  const r = useMemo(() => (texto.trim() ? validarCnpj(texto) : null), [texto]);
  return (
    <Paper component="section" aria-labelledby="validar" sx={{ p: 2, mb: 2 }}>
      <Typography id="validar" variant="h2" sx={{ mb: 1 }}>Validar</Typography>
      <TextField
        fullWidth
        label="CNPJ (com ou sem pontuação)"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          if (e.target.value.trim()) { const v = validarCnpj(e.target.value); trackValida(v.valido, v.alfanumerico); }
        }}
        slotProps={{ htmlInput: { 'data-testid': 'cnpj-entrada', maxLength: 24, autoCapitalize: 'characters', spellCheck: false, style: { fontFamily: 'monospace', textTransform: 'uppercase' } } }}
      />
      {!r && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Exemplo: <Button size="small" onClick={() => setTexto(EXEMPLO)}>{EXEMPLO}</Button>
        </Typography>
      )}
      {r && (
        <Box aria-live="polite" sx={{ mt: 2 }}>
          {r.valido ? (
            <Alert severity="success" data-testid="cnpj-resultado">
              <strong>CNPJ {r.alfanumerico ? 'alfanumérico' : 'numérico'} válido:</strong>{' '}
              <Box component="span" sx={{ fontFamily: 'monospace' }}>{formatarCnpj(r.cnpj)}</Box>
              <CopyButton value={r.cnpj} label="Copiar sem pontuação" />
            </Alert>
          ) : (
            <Alert severity="error" data-testid="cnpj-resultado">
              <strong>CNPJ inválido.</strong>
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{r.erros.map((e) => <li key={e}>{e}</li>)}</Box>
            </Alert>
          )}
          {r.dv1 && r.dv2 && (
            <>
              <Calculo titulo="1º dígito verificador (12 primeiros caracteres)" p={r.dv1} />
              <Calculo titulo="2º dígito verificador (12 caracteres + 1º DV)" p={r.dv2} />
            </>
          )}
        </Box>
      )}
    </Paper>
  );
}

function Gerar() {
  const [tipo, setTipo] = useState<'alfanumerico' | 'numerico'>('alfanumerico');
  const [matriz, setMatriz] = useState(false);
  const [mascara, setMascara] = useState(true);
  const [quantidade, setQuantidade] = useState(5);
  const [lista, setLista] = useState<string[]>([]);
  const mostrar = (c: string) => (mascara ? formatarCnpj(c) : c);
  const gerar = () => {
    setLista(Array.from({ length: quantidade }, () => gerarCnpj({ alfanumerico: tipo === 'alfanumerico', matriz })));
    track('generate_cnpj', { item_id: tipo, value: quantidade });
  };
  return (
    <Paper component="section" aria-labelledby="gerar" sx={{ p: 2, mb: 2 }}>
      <Typography id="gerar" variant="h2" sx={{ mb: 1 }}>Gerar para teste</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <ToggleButtonGroup exclusive size="small" value={tipo} onChange={(_, v) => v && setTipo(v)} aria-label="Tipo de CNPJ">
          <ToggleButton value="alfanumerico" data-testid="tipo-alfanumerico">Alfanumérico</ToggleButton>
          <ToggleButton value="numerico" data-testid="tipo-numerico">Numérico</ToggleButton>
        </ToggleButtonGroup>
        <TextField select size="small" label="Quantidade" value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} sx={{ minWidth: 120 }}>
          {[1, 5, 10, 20].map((n) => <MenuItem key={n} value={n}>{n}</MenuItem>)}
        </TextField>
        <FormControlLabel control={<Checkbox checked={matriz} onChange={(e) => setMatriz(e.target.checked)} />} label="Matriz (ordem 0001)" />
        <FormControlLabel control={<Checkbox checked={mascara} onChange={(e) => setMascara(e.target.checked)} />} label="Com pontuação" />
        <Button variant="contained" onClick={gerar} data-testid="gerar-cnpj">Gerar</Button>
      </Box>
      {lista.length > 0 && (
        <>
          <Box component="ol" data-testid="cnpjs-gerados" sx={{ listStyle: 'none', p: 0, mt: 2, mb: 1, display: 'grid', gap: 0.5 }}>
            {lista.map((c, i) => (
              <Box component="li" key={`${c}-${i}`} sx={{ display: 'flex', alignItems: 'center', gap: 1, fontFamily: 'monospace', fontSize: '1rem' }}>
                <span data-testid="cnpj-gerado">{mostrar(c)}</span>
                <CopyButton value={mostrar(c)} label="Copiar" />
              </Box>
            ))}
          </Box>
          <Button size="small" variant="outlined" onClick={() => navigator.clipboard?.writeText(lista.map(mostrar).join('\n'))}>Copiar todos</Button>
        </>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Números gerados ao acaso, só com os dígitos verificadores certos: servem para testes e podem coincidir com um CNPJ real. Nada é enviado para servidor.
      </Typography>
    </Paper>
  );
}

export function CnpjView() {
  return (
    <>
      <Alert severity="info" sx={{ mb: 2 }}>
        O CNPJ alfanumérico tem 14 posições: 8 da raiz e 4 da ordem do estabelecimento, que podem ter letras de A a Z, e 2 dígitos verificadores, sempre números.
        O cálculo do DV é o mesmo módulo 11 de antes, com cada caractere valendo o código ASCII − 48 (0 a 9 valem 0 a 9, A vale 17, Z vale 42). Por isso os CNPJs numéricos continuam válidos.
      </Alert>
      <Validar />
      <Gerar />
    </>
  );
}
