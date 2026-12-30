import type { Metadata } from 'next';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { BotaoPreferenciasCookies } from '@/components/Analytics';
import { RECAPTCHA_SITE_KEY } from '@/lib/protecao';
import { metaPagina } from '@/lib/seo';

export const metadata: Metadata = metaPagina({ path: '/privacidade/', title: 'Privacidade e cookies', description: 'Quais dados o BacenTools coleta, para quê e como recusar.' });

export default function Page() {
  return (
    <Paper sx={{ p: { xs: 2, md: 4 }, maxWidth: '80ch' }}>
      <Typography variant="h1" sx={{ mb: 2 }}>Privacidade e cookies</Typography>
      <Typography component="h2" variant="h2" sx={{ mt: 3, mb: 1 }}>O que medimos</Typography>
      <Typography sx={{ mb: 2 }}>
        Usamos o <strong>Google Analytics 4</strong> para saber quais ferramentas são usadas, de que região vêm as visitas (cidade e
        estado aproximados, sem endereço IP completo), por quais páginas as pessoas navegam e por quanto tempo. Também registramos ações
        dentro das ferramentas, como buscas e cenários abertos, sempre sem dados pessoais.
      </Typography>
      <Typography sx={{ mb: 2 }}>
        O Google Analytics <strong>só é carregado depois que você clica em Aceitar</strong> no aviso de cookies. Antes disso, ou se você
        recusar, nada do Google é carregado e nenhuma visita é contada. O painel de administração do site nunca é medido.
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Com o aceite, o Google Analytics grava os cookies <code>_ga</code> e <code>_ga_&lt;id&gt;</code>, que duram 13 meses, e o Google
        guarda os dados das visitas por 14 meses. Só o endereço da página é enviado, nunca o que você digita ou cola nas ferramentas
        (um código Pix aberto pelo decodificador, por exemplo). O Google Signals e os recursos de publicidade ficam desligados. Não usamos
        anúncios nem vendemos dados.
      </Typography>
      <Typography sx={{ mb: 2 }}>
        Sua escolha fica guardada no próprio navegador (<code>bt-aviso-cookies</code>), sem cookie e sem envio para lugar nenhum.
      </Typography>
      <Typography component="h2" variant="h2" sx={{ mt: 3, mb: 1 }}>Dados que você nos envia</Typography>
      <Typography sx={{ mb: 2 }}>
        O site não tem mais formulário nem cadastro. Quem pediu contato ou se inscreveu para receber novidades até dezembro de 2026 tem o
        que informou (nome, e-mail, perfil, mensagem) guardado no Firebase, em servidores no Brasil (região de São Paulo), só para
        responder ou avisar das novidades pedidas. Os dados não são compartilhados com ninguém. Você pode pedir a exclusão a qualquer
        momento pelo WhatsApp da página <Link href="/sobre/#contato">Sobre</Link>, e ela é feita em até 15 dias. A conversa no WhatsApp
        acontece lá e segue a política de privacidade do WhatsApp.
      </Typography>
      {RECAPTCHA_SITE_KEY && <>
      <Typography component="h2" variant="h2" sx={{ mt: 3, mb: 1 }}>Proteção contra robôs</Typography>
      <Typography sx={{ mb: 2 }}>
        Só a área de administração usa o <strong>reCAPTCHA v3</strong> do Google, para impedir acessos automáticos. O uso do reCAPTCHA segue a{' '}
        <Link href="https://policies.google.com/privacy?hl=pt-BR">Política de Privacidade</Link> e os{' '}
        <Link href="https://policies.google.com/terms?hl=pt-BR">Termos de Serviço</Link> do Google. As ferramentas do site (consultas,
        decodificadores, gerador, simulador) rodam no seu navegador e não usam reCAPTCHA.
      </Typography>
      </>}
      <Typography component="h2" variant="h2" sx={{ mt: 3, mb: 1 }}>Mudar sua escolha</Typography>
      <Typography sx={{ mb: 2 }}>
        Você pode mudar a qualquer momento: <BotaoPreferenciasCookies>abrir as preferências de cookies</BotaoPreferenciasCookies>. Também
        fica no rodapé de todas as páginas. Se recusar depois de ter aceitado, a contagem para na hora e os cookies do Google Analytics
        são apagados.
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>Base legal: consentimento (LGPD, art. 7º, I) para o Analytics e para os contatos recebidos.</Typography>
    </Paper>
  );
}
