import type { Metadata } from 'next';
import { ShopShell } from '@/components/ShopShell';
import { getNuxePacks } from './catalog';
import NuxePacks from './NuxePacks';

const title = 'Coffrets NUXE au Maroc';
const description = 'Découvrez les coffrets NUXE disponibles chez Para Divine, leurs prix en dirhams et les offres du moment. Livraison partout au Maroc.';
const heroImage = '/images/nuxe/rituels.webp';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/brand/nuxe' },
  openGraph: { title, description, url: '/brand/nuxe', locale: 'fr_MA', type: 'website', siteName: 'Para Divine', images: [heroImage] },
  twitter: { card: 'summary_large_image', title, description, images: [heroImage] },
};

export default async function NuxePage() {
  const packs = await getNuxePacks().catch((error: unknown) => {
    console.error('[NUXE] Pack catalog unavailable', error);
    return null;
  });

  return (
    <ShopShell showDiagnosticWelcome={false} showFooterIntro={false}>
      <NuxePacks packs={packs} heroImage={heroImage} />
    </ShopShell>
  );
}
