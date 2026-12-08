import type { Metadata } from 'next';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { PageHeader } from '@/components/PageHeader';
import { MUDANCAS_CONFERIDAS_EM, PROGRAMADAS, RECENTES, dataBR, type Mudanca } from '@/lib/mudancas';
import { metaFerramenta } from '@/lib/seo';
import { TOOLS } from '@/lib/tools';
import { Contagem } from '@/components/Contagem';

const tool = TOOLS.find((t) => t.path === '/mudancas-pix/')!;
export const metadata: Metadata = metaFerramenta(tool, 'O que muda no Pix em 2027: cobrança híbrida, crédito no Pix, UX 7.4 e split tributário');

const SITUACAO: Record<Mudanca['situacao'], string> = { programada: 'Publicada', consulta: 'Em consulta', vigente: 'Em vigor' };

function Cartao({ m }: { m: Mudanca }) {
  return (
    <Paper component="article" id={m.id} aria-labelledby={`m-${m.id}`} data-testid={`mudanca-${m.id}`} sx={{ p: { xs: 2, md: 2.5 }, scrollMarginTop: 88 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', mb: 1 }}>
        <Typography component="span" sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
          {m.vigencia ? dataBR(m.vigencia) : 'Sem data'}
        </Typography>
        <Chip size="small" label={m.area} />
        <Chip size="small" variant="outlined" label={SITUACAO[m.situacao]} />
        {m.vigencia && m.situacao === 'programada' && <Contagem vigencia={m.vigencia} />}
      </Box>
      <Typography id={`m-${m.id}`} variant="h2" component="h3" sx={{ fontSize: '1.15rem', mb: 0.5 }}>{m.titulo}</Typography>
      <Typography color="text.secondary" sx={{ mb: 1 }}>{m.resumo}</Typography>
      <Box component="ul" sx={{ pl: 2.5, my: 1, display: 'grid', gap: 0.5 }}>
        {m.itens.map((i) => <Typography component="li" variant="body2" key={i}>{i}</Typography>)}
      </Box>
      <Typography variant="body2" sx={{ mt: 1 }}><strong>Para quem:</strong> {m.paraQuem}</Typography>
      {m.emAberto && <Alert severity="warning" sx={{ mt: 1.5 }}><strong>Em aberto:</strong> {m.emAberto}</Alert>}
      {m.ferramenta && <Typography variant="body2" sx={{ mt: 1.5 }}><strong>No BacenTools:</strong> <Link href={m.ferramenta.href}>{m.ferramenta.titulo}</Link></Typography>}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
        Fonte{m.fontes.length > 1 ? 's' : ''}:{' '}
        {m.fontes.map((f, i) => (
          <span key={f.url}>{i > 0 && ' · '}<Link href={f.url}>{f.titulo}</Link></span>
        ))}
      </Typography>
    </Paper>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader tool={tool}>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Conferido nos textos oficiais do BCB em {dataBR(MUDANCAS_CONFERIDAS_EM)}. Nada programado, por enquanto, para o STR e a TED: o Catálogo de Serviços do SFN segue na versão 5.13.
        </Typography>
      </PageHeader>

      <Box component="section" aria-labelledby="programadas" sx={{ mb: 4 }}>
        <Typography id="programadas" variant="h2" sx={{ mb: 2 }}>Programadas</Typography>
        <Box sx={{ display: 'grid', gap: 2 }}>{PROGRAMADAS.map((m) => <Cartao key={m.id} m={m} />)}</Box>
      </Box>

      <Box component="section" aria-labelledby="recentes">
        <Typography id="recentes" variant="h2" sx={{ mb: 2 }}>Já em vigor (mudanças recentes)</Typography>
        <Box sx={{ display: 'grid', gap: 2 }}>{RECENTES.map((m) => <Cartao key={m.id} m={m} />)}</Box>
      </Box>
    </>
  );
}
