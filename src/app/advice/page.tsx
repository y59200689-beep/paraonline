import type { Metadata } from 'next';
import { supabaseAdmin as supabase } from '@/lib/supabase';
import AdviceClient from './AdviceClient';

export const revalidate = 3600; // 1 hour

const title = 'Conseils beauté et routines K-Beauty';
const description = 'Découvrez nos guides sur les soins de la peau, les ingrédients et les étapes d’une routine K-Beauty.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/advice' },
  openGraph: {
    type: 'website',
    url: '/advice',
    siteName: 'Para Divine',
    locale: 'fr_MA',
    title,
    description,
    images: [{ url: '/og-image.webp', width: 1024, height: 1024 }],
  },
};

export default async function AdvicePage() {
  let articles: any[] = [];
  try {
    const { data, error } = await supabase
      .from('advice_articles')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      articles = data;
    }
  } catch (err) {
    console.error("Error loading advice articles on server:", err);
  }

  return <AdviceClient initialArticles={articles} />;
}
