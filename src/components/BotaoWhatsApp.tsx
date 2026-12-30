'use client';

import Button from '@mui/material/Button';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { track } from '@/lib/analytics';
import { CRIADOR } from '@/lib/tools';

/** Abre a conversa com o criador, com a mensagem já escrita. O clique vira contact_click no GA4 (sem dado pessoal). */
export function BotaoWhatsApp({ local }: { local: string }) {
  return (
    <Button
      variant="contained"
      startIcon={<WhatsAppIcon />}
      href={`https://wa.me/${CRIADOR.whatsapp.numero}?text=${encodeURIComponent(CRIADOR.whatsapp.mensagem)}`}
      target="_blank"
      rel="noopener"
      onClick={() => track('contact_click', { channel: 'whatsapp', area: local })}
      sx={{ bgcolor: '#087F3F', color: '#fff', '&:hover': { bgcolor: '#066632' } }}
    >
      Chamar no WhatsApp
    </Button>
  );
}
