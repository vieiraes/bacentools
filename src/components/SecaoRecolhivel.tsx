'use client';
import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

/** Seção da página inicial com título clicável. Nasce sempre aberta: a escolha não é guardada entre visitas. */
export function SecaoRecolhivel({ id, titulo, resumo, children }: { id: string; titulo: string; resumo: string; children: ReactNode }) {
  const [aberta, setAberta] = useState(true);
  return (
    <Box component="section" aria-labelledby={id} sx={{ mb: aberta ? 5 : 2, transition: 'margin 250ms', '@media (prefers-reduced-motion: reduce)': { transition: 'none', '& *': { transitionDuration: '0ms !important' } } }}>
      <Typography variant="h2" sx={{ m: 0 }}>
        <ButtonBase
          onClick={() => setAberta((a) => !a)}
          aria-expanded={aberta}
          aria-controls={`${id}-conteudo`}
          sx={{
            width: '100%', justifyContent: 'flex-start', textAlign: 'left', gap: 1.5, py: 1, font: 'inherit', color: 'inherit', letterSpacing: 'inherit',
            borderBottom: 1, borderColor: 'divider',
            '&:hover .seta': { bgcolor: 'primary.main', color: 'primary.contrastText' },
            '&.Mui-focusVisible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 },
          }}
        >
          <Box component="span" id={id}>{titulo}</Box>
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>{resumo}</Typography>
          <Box
            component="span"
            className="seta"
            sx={{
              display: 'inline-flex', p: 0.5, borderRadius: '50%', border: 1, borderColor: 'divider', bgcolor: 'background.paper', color: 'primary.main',
              transform: aberta ? 'rotate(180deg)' : 'none', transition: 'transform 250ms, background-color 150ms, color 150ms',
            }}
          >
            <ExpandMoreIcon />
          </Box>
        </ButtonBase>
      </Typography>
      <Collapse in={aberta} id={`${id}-conteudo`}>
        <Box sx={{ pt: 2 }}>{children}</Box>
      </Collapse>
    </Box>
  );
}
