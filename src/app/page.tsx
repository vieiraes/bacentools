import type { Metadata } from 'next';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { DestaqueMudancas } from '@/components/DestaqueMudancas';
import { JsonLd } from '@/components/JsonLd';
import { OQueHaDeNovo } from '@/components/OQueHaDeNovo';
import { FaixaPudim } from '@/components/Pudim';
import { SecaoRecolhivel } from '@/components/SecaoRecolhivel';
import { ToolIcon } from '@/components/ToolIcon';
import { SITE, TOOLS, secaoDe, type Tool } from '@/lib/tools';
import { dataBR } from '@/lib/mudancas';
import { VERSOES } from '@/lib/novidades';
import { DESCRICAO_SITE, jsonLdSite, metaPagina } from '@/lib/seo';

const TITULO = `${SITE.name} · ${SITE.tagline}`;
export const metadata: Metadata = { ...metaPagina({ path: '/', title: TITULO, description: DESCRICAO_SITE }), title: { absolute: TITULO } };

// "O que muda em 2027" tem destaque próprio no topo, então não se repete entre os cartões
const PIX = TOOLS.filter((t) => secaoDe(t) === 'pix' && t.path !== '/mudancas-pix/');
const REFORMA = TOOLS.filter((t) => secaoDe(t) === 'reforma');
const SPB = TOOLS.filter((t) => secaoDe(t) === 'spb');

function Cartoes({ tools, label }: { tools: Tool[]; label: string }) {
  return (
    <Grid container spacing={2} component="nav" aria-label={label}>
      {tools.map((t) => (
        <Grid key={t.path} size={{ xs: 12, sm: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardActionArea component={Link} href={t.path} sx={{ height: '100%', alignItems: 'flex-start' }}>
              <CardContent>
                <Typography variant="h3" component="p" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.25rem', fontWeight: 700 }}>
                  <ToolIcon icon={t.icon} color="primary" />
                  {t.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>{t.description}</Typography>
                <Chip size="small" label={`Fonte: ${t.source}`} sx={{ mt: 2 }} />
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLdSite()} />
      <Box component="section" sx={{ mb: 4 }}>
        <Typography variant="h1">{SITE.name}</Typography>
        <Typography variant="h2" component="p" color="text.secondary" sx={{ mt: 1, fontWeight: 500 }}>{SITE.tagline}</Typography>
        <Typography sx={{ mt: 2, maxWidth: '70ch' }}>
          Consultas rápidas do dia a dia de quem trabalha com Pix e com o sistema financeiro: de quem é um ISPB, quem participa do Pix,
          o que o BCB publicou nos informes do SPI e do STR, e como funciona o limite de consultas do DICT. Tudo de graça e sem cadastro.
        </Typography>
        <Typography variant="body2" color="text.secondary" data-testid="ultima-atualizacao" sx={{ mt: 1.5 }}>
          Última atualização do site: <Box component="time" dateTime={VERSOES[0].data} sx={{ fontWeight: 700, color: 'text.primary' }}>{dataBR(VERSOES[0].data)}</Box>
          {' · '}
          <Link href="/novidades/" style={{ color: 'inherit' }}>ver o que mudou</Link>
        </Typography>
      </Box>

      <DestaqueMudancas />

      <SecaoRecolhivel id="secao-reforma" titulo="Reforma Tributária" resumo={`${REFORMA.length} ferramentas`}>
        <Typography color="text.secondary" sx={{ mb: 1.5, maxWidth: '70ch' }}>
          A cobrança dos novos tributos começa em 1º de março de 2027. Entenda o que muda e o que isso tem a ver com o Pix, a TED e o boleto.
        </Typography>
        <Cartoes tools={REFORMA} label="Reforma Tributária" />
      </SecaoRecolhivel>

      <SecaoRecolhivel id="secao-pix" titulo="Pix" resumo={`${PIX.length} ferramentas`}>
        <Cartoes tools={PIX} label="Ferramentas do Pix" />
      </SecaoRecolhivel>

      <SecaoRecolhivel id="secao-spb" titulo="SPB e TED" resumo={`${SPB.length} ferramentas`}>
        <Typography color="text.secondary" sx={{ mb: 1.5, maxWidth: '70ch' }}>
          O Sistema de Pagamentos Brasileiro por trás da TED: mensagens do STR, horários, contratos XML e códigos de erro, direto do
          Catálogo de Serviços do SFN.
        </Typography>
        <Cartoes tools={SPB} label="Ferramentas do SPB" />
      </SecaoRecolhivel>

      <OQueHaDeNovo />
      <FaixaPudim />
    </>
  );
}
