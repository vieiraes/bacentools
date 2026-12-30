'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { track } from '@/lib/analytics';
import { CANAL_WHATSAPP } from '@/lib/comunidade';
import { dataBR } from '@/lib/mudancas';
import { ROTULO_TIPO, VERSOES } from '@/lib/novidades';

// no máximo duas por versão, para a lista não falar de um assunto só; versão pequena é completada pelas anteriores
const ULTIMAS = VERSOES.flatMap((v) => v.itens.slice(0, 2).map((n) => ({ ...n, data: v.data }))).slice(0, 4);

/** Fim da página inicial: as últimas mudanças do site e o convite para o canal do WhatsApp (só quando houver link em lib/comunidade.ts). */
export function OQueHaDeNovo() {
  return (
    <Paper component="section" aria-labelledby="o-que-ha-de-novo" data-testid="o-que-ha-de-novo" sx={{ mt: 5, p: { xs: 2, md: 3 }, display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: CANAL_WHATSAPP ? 'minmax(0, 3fr) minmax(0, 2fr)' : 'minmax(0, 1fr)' } }}>
      <Box>
        <Typography id="o-que-ha-de-novo" variant="h2">O que há de novo no BacenTools</Typography>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 2, display: 'grid', gap: 1.5 }}>
          {ULTIMAS.map((n) => (
            <Box component="li" key={n.texto}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.25 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>{dataBR(n.data)}</Typography>
                <Chip size="small" variant="outlined" label={ROTULO_TIPO[n.tipo]} />
              </Box>
              <Typography variant="body2">{n.link ? <Link href={n.link} style={{ color: 'inherit' }}>{n.texto}</Link> : n.texto}</Typography>
            </Box>
          ))}
        </Box>
        <Button component={Link} href="/novidades/" sx={{ mt: 1.5, ml: -1 }}>Ver todas as novidades</Button>
      </Box>
      {CANAL_WHATSAPP && <Box sx={{ alignSelf: 'start', p: { xs: 2, md: 2.5 }, borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
        <Typography component="h3" sx={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WhatsAppIcon sx={{ color: '#128C7E' }} />
          Acompanhe pelo WhatsApp
        </Typography>
        <Typography sx={{ mt: 1, mb: 2 }}>
          Siga o canal e fique sabendo na hora: ferramenta nova no site, norma nova do Banco Central, manual que mudou de versão.
        </Typography>
        <Button
          variant="contained" size="large" fullWidth startIcon={<WhatsAppIcon />} data-testid="canal-whatsapp"
          href={CANAL_WHATSAPP} target="_blank" rel="noopener" onClick={() => track('contact_click', { channel: 'whatsapp_canal' })}
          sx={{ bgcolor: '#075E54', color: '#fff', '&:hover': { bgcolor: '#054C44' } }}
        >
          Seguir o canal
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>De graça, você sai quando quiser, e o seu número não aparece para os outros seguidores.</Typography>
      </Box>}
    </Paper>
  );
}
