import NextLink from 'next/link';
import Typography from '@mui/material/Typography';

/** Versão do site, injetada no build pelo next.config.js. */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0-dev';
export const GIT_TAG = process.env.NEXT_PUBLIC_GIT_TAG ?? 'dev';
export const BUILD_EM = process.env.NEXT_PUBLIC_BUILD_EM ?? '';

/**
 * Etiqueta discreta (pequena, sem opacidade: o contraste precisa passar no WCAG AA) com a versão publicada: `v<x.y.z>` vem do package.json e `·<hash>` é o commit do build
 * (`*` no fim = tinha mudança não commitada). A data do build aparece ao passar o mouse; o clique leva às novidades da versão.
 */
export function VersionBadge() {
  return (
    <Typography component="span" sx={{ display: 'block', mt: 1, lineHeight: 1, textAlign: 'center' }}>
      <Typography
        component={NextLink}
        href="/novidades/"
        data-testid="versao"
        title={`BacenTools v${APP_VERSION} · ${GIT_TAG}${BUILD_EM ? ` · build ${BUILD_EM}` : ''} · ver novidades`}
        sx={{ fontSize: 10, lineHeight: 1, letterSpacing: '0.04em', fontVariantNumeric: 'tabular-nums', color: 'text.secondary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
      >
        v{APP_VERSION}
        <span> ·{GIT_TAG}</span>
      </Typography>
    </Typography>
  );
}
