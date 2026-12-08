import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Contagem } from '@/components/Contagem';
import { ToolIcon } from '@/components/ToolIcon';
import { dataBR, proximasDatas } from '@/lib/mudancas';

/** Destaque da página inicial: as próximas datas em que regras do Pix mudam, com link para a página completa. */
export function DestaqueMudancas() {
  const datas = proximasDatas(3);
  if (datas.length === 0) return null;
  return (
    <Paper
      component="section"
      aria-labelledby="destaque-mudancas"
      data-testid="destaque-mudancas"
      sx={{ mb: 4, p: { xs: 2, md: 3 }, borderColor: 'primary.main', borderWidth: 2, bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.04)' }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography id="destaque-mudancas" variant="h2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ToolIcon icon="calendar" color="primary" />
            O que muda no Pix em 2027
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: '70ch' }}>
            Regras que o Banco Central já publicou e a data em que passam a valer. Prepare o produto e os testes antes.
          </Typography>
        </Box>
        <Button component={Link} href="/mudancas-pix/" variant="contained" endIcon={<ArrowForwardIcon />}>Ver todas as mudanças</Button>
      </Box>
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, mt: 2, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {datas.map(({ vigencia, mudancas }) => (
          <Box component="li" key={vigencia} sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 2, p: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', mb: 1 }}>
              <Typography component="p" sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>{dataBR(vigencia)}</Typography>
              <Contagem vigencia={vigencia} />
            </Box>
            <Box component="ul" sx={{ m: 0, pl: 2.25, display: 'grid', gap: 0.5 }}>
              {mudancas.map((m) => (
                <Typography component="li" variant="body2" key={m.id}>
                  <Link href={`/mudancas-pix/#${m.id}`} style={{ color: 'inherit' }}>{m.titulo}</Link>
                </Typography>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
