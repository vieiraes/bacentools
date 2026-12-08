'use client';

import { useEffect, useState } from 'react';
import Chip from '@mui/material/Chip';
import { diasAte } from '@/lib/mudancas';

/** "faltam N dias": calculado só no navegador (o HTML estático foi gerado em outro dia). */
export function Contagem({ vigencia }: { vigencia: string }) {
  const [dias, setDias] = useState<number | null>(null);
  useEffect(() => setDias(diasAte(vigencia, new Date())), [vigencia]);
  if (dias === null) return null;
  const texto = dias > 1 ? `faltam ${dias} dias` : dias === 1 ? 'falta 1 dia' : dias === 0 ? 'começa hoje' : 'já em vigor';
  return <Chip size="small" color={dias <= 0 ? 'success' : dias <= 60 ? 'warning' : 'default'} variant={dias <= 0 ? 'filled' : 'outlined'} label={texto} data-testid="contagem" />;
}
