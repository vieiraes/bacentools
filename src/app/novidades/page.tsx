import { Fragment } from 'react';
import type { Metadata } from 'next';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { dataBR } from '@/lib/mudancas';
import { ROTULO_TIPO, VERSOES, type TipoNovidade } from '@/lib/novidades';
import { metaPagina } from '@/lib/seo';
import { SITE } from '@/lib/tools';

export const metadata: Metadata = metaPagina({
  path: '/novidades/',
  title: 'Novidades',
  description: `O que mudou em cada versão do ${SITE.name}: ferramentas novas, regras do Banco Central atualizadas e correções.`,
});

const COR: Record<TipoNovidade, 'primary' | 'secondary' | 'default' | 'warning'> = { novo: 'primary', regras: 'secondary', melhoria: 'default', correcao: 'warning' };

export default function Page() {
  return (
    <>
      <Box component="header" sx={{ mb: 3 }}>
        <Typography variant="h1">Novidades</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: '70ch' }}>
          O que mudou em cada versão do {SITE.name}. A versão publicada aparece no rodapé de todas as páginas.
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        {VERSOES.map((v, i) => (
          <Paper component="article" key={v.versao} id={`v${v.versao}`} aria-labelledby={`titulo-v${v.versao}`} data-testid={`versao-${v.versao}`} sx={{ p: { xs: 2, md: 3 } }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'baseline' }}>
              <Typography id={`titulo-v${v.versao}`} variant="h2" component="h2">v{v.versao}</Typography>
              <Typography color="text.secondary">{dataBR(v.data)}</Typography>
              {i === 0 && <Chip size="small" color="success" label="Versão atual" />}
            </Box>
            <Typography sx={{ mt: 0.5, fontWeight: 600 }}>{v.titulo}</Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.5, display: 'grid', gap: 1 }}>
              {v.itens.map((n) => (
                <Box component="li" key={n.texto} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <Chip size="small" color={COR[n.tipo]} variant={n.tipo === 'melhoria' ? 'outlined' : 'filled'} label={ROTULO_TIPO[n.tipo]} sx={{ flexShrink: 0, minWidth: 116 }} />
                  <Typography variant="body2" sx={{ pt: 0.25 }}>
                    {n.texto}
                    {n.link && <> <Link component={NextLink} href={n.link} aria-label={`Abrir: ${n.texto.split(/[:.]/)[0]}`}>Abrir</Link></>}
                  </Typography>
                </Box>
              ))}
            </Box>
            {v.contribuicoes && (
              <Typography variant="body2" color="text.secondary" data-testid="contribuicoes" sx={{ mt: 1.5 }}>
                Com a ajuda de{' '}
                {v.contribuicoes.map((c, k) => (
                  <Fragment key={c.numero}>{k > 0 && ', '}<Link href={`https://github.com/vieiraes/bacentools/issues/${c.numero}`}>@{c.nome}</Link></Fragment>
                ))}
              </Typography>
            )}
          </Paper>
        ))}
      </Box>
    </>
  );
}
