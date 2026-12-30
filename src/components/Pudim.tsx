import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import GitHubIcon from '@mui/icons-material/GitHub';
import { PUDIM_GITHUB, linkPudim } from '@/lib/pudim';

function Logo({ lado }: { lado: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- site estático, SVG local
  return <img src="/pudim/logo.svg" alt="" width={lado} height={lado} style={{ flexShrink: 0 }} />;
}

/** Cartão da página Sobre. */
export function CartaoPudim() {
  return (
    <Paper component="section" aria-labelledby="titulo-pudim" data-testid="pudim-sobre" sx={{ p: { xs: 2, md: 4 }, display: 'grid', gap: 3, alignItems: 'center', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' } }}>
      <Box>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Logo lado={44} />
          <Typography id="titulo-pudim" variant="h2" component="h2">Quer um plugin de teste feito de QA para QA?</Typography>
        </Stack>
        <Typography sx={{ mt: 2, fontWeight: 600 }}>Conheça o Pudim.</Typography>
        <Typography sx={{ mt: 0.5 }}>
          É gratuito e roda no Claude Code: mede a cobertura de verdade, recusa teste que não testa e entrega a evidência pronta para
          o Jira. Tudo sem mexer no código do produto.
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 2.5, flexWrap: 'wrap' }}>
          <Button variant="contained" href={linkPudim('sobre')} target="_blank" rel="noopener">Conhecer o Pudim</Button>
          <Button variant="outlined" href={PUDIM_GITHUB} target="_blank" rel="noopener" startIcon={<GitHubIcon />}>Código do Pudim</Button>
        </Stack>
      </Box>
      {/* eslint-disable-next-line @next/next/no-img-element -- site estático, imagem local já no tamanho certo */}
      <img src="/pudim/portal.webp" alt="Portal do Pudim com seis testes de um banco digital de exemplo, incluindo envio de Pix, todos aprovados" width={1100} height={598} loading="lazy" style={{ width: '100%', height: 'auto', borderRadius: 8, display: 'block' }} />
    </Paper>
  );
}

/** Faixa pequena no fim da página inicial. */
export function FaixaPudim() {
  return (
    <Paper component="aside" aria-label="Outro projeto do criador do BacenTools" data-testid="pudim-inicio" sx={{ mt: 2, p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Logo lado={36} />
      <Typography variant="body2">
        <strong>Você é QA?</strong> Conheça o Pudim, plugin do Claude Code para testes, do mesmo criador do BacenTools.{' '}
        <Link href={linkPudim('inicio')} target="_blank" rel="noopener" sx={{ fontWeight: 600 }}>Conhecer o Pudim</Link>
      </Typography>
    </Paper>
  );
}
