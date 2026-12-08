import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { TOOLS } from '@/lib/tools';
import { metaFerramenta } from '@/lib/seo';
import { CnpjView } from './CnpjView';

const tool = TOOLS.find((t) => t.path === '/cnpj-alfanumerico/')!;
export const metadata: Metadata = metaFerramenta(tool, 'Gerador e validador de CNPJ alfanumérico, com o cálculo do dígito verificador');

export default function Page() {
  return (
    <>
      <PageHeader tool={tool} />
      <CnpjView />
    </>
  );
}
