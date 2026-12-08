import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Etiqueta de versão do rodapé (mesma ideia do projeto bvm): número do package.json,
// hash do commit (+ `*` se havia mudança não commitada no build) e data do build.
function gitTag() {
  try {
    const sha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const sujo = execSync('git status --porcelain', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().length > 0;
    return sha + (sujo ? '*' : '');
  } catch {
    return 'nogit';
  }
}

// Formatada aqui, no fuso de Brasília, para o HTML estático e o navegador mostrarem o mesmo texto (sem erro de hidratação).
const buildEm = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).format(new Date());

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site 100% estático (Firebase Hosting): sem servidor, sem API própria.
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
    NEXT_PUBLIC_GIT_TAG: gitTag(),
    NEXT_PUBLIC_BUILD_EM: buildEm,
  },
};

export default nextConfig;
