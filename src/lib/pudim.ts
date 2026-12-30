/** Pudim: outro projeto do criador do BacenTools. A marcação utm mostra, no Analytics do Pudim, de que lugar do site a visita veio. */
export const PUDIM_GITHUB = 'https://github.com/vieiraes/pudim';
export const linkPudim = (local: 'sobre' | 'inicio' | 'rodape') =>
  `https://pudim-spec.web.app/?utm_source=bacentools&utm_medium=referral&utm_campaign=${local}`;
