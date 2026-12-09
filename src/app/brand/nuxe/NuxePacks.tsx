'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { useTranslation } from '@/context/LanguageContext';
import { formatPublicNumber } from '@/lib/public-format';
import type { NuxePack, PackCategory } from './catalog';
import styles from './nuxe.module.css';

const filters = [
  { id: 'all', FR: 'Tous les coffrets', AR: 'كل المجموعات' },
  { id: 'care', FR: 'Visage & corps', AR: 'الوجه والجسم' },
  { id: 'hair', FR: 'Cheveux', AR: 'الشعر' },
  { id: 'fragrance', FR: 'Parfum', AR: 'العطور' },
  { id: 'men', FR: 'Homme', AR: 'للرجال' },
] as const;

export default function NuxePacks({ packs, heroImage }: { packs: NuxePack[] | null; heroImage: string }) {
  const { language } = useTranslation();
  const isArabic = language === 'AR';
  const [category, setCategory] = useState<PackCategory | 'all'>('all');
  const visibleFilters = filters.filter((filter) => filter.id === 'all' || packs?.some((pack) => pack.category === filter.id));
  const results = category === 'all' ? packs : packs?.filter((pack) => pack.category === category);
  const maxDiscount = packs?.reduce((max, pack) => Math.max(max, pack.discount), 0) ?? 0;
  const count = results?.length ?? 0;

  return (
    <main className={styles.page} lang={isArabic ? 'ar' : 'fr'}>
      <section className={styles.hero} aria-labelledby="nuxe-title">
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label={isArabic ? 'مسار التنقل' : 'Fil d’Ariane'}>
            <Link href="/">{isArabic ? 'الرئيسية' : 'Accueil'}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">NUXE</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <Image className={styles.brandLogo} src="/images/nuxe/nuxe-logo.webp" width={170} height={73} alt="NUXE Paris" />
              <h1 id="nuxe-title">{isArabic ? 'مجموعات نُكس' : 'Les coffrets NUXE'}</h1>
              <p>{isArabic
                ? 'زيوت نُكس الشهيرة وعناية بالوجه والشعر، في مجموعات لكِ أو للإهداء.'
                : 'Huiles iconiques, soins visage et rituels capillaires à offrir ou à s’offrir.'}</p>
              {maxDiscount > 0 && (
                <p className={styles.offer}>{isArabic
                  ? `خصم يصل إلى ${formatPublicNumber(maxDiscount, language)}٪ على المجموعات`
                  : <>Jusqu’à <strong>−{maxDiscount} %</strong> sur les coffrets</>}</p>
              )}
              <a className={`${styles.cta} public-cta`} href="#coffrets">
                {isArabic ? 'تسوّقي المجموعات' : 'Voir les coffrets'}
                <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
            <div className={styles.heroPhoto}>
              <picture>
                <source media="(max-width: 650px)" srcSet="/images/nuxe/rituels-mobile.webp" />
                <Image src={heroImage} alt="" fill fetchPriority="high" loading="eager" sizes="(max-width: 800px) 100vw, 54vw" />
              </picture>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.container} ${styles.collection}`} id="coffrets" aria-labelledby="coffrets-title" tabIndex={-1}>
        <h2 id="coffrets-title">{isArabic ? 'مجموعات نُكس المتوفرة' : 'Nos coffrets NUXE'}</h2>
        {packs?.length ? (
          <>
            <div className={styles.toolbar}>
              {visibleFilters.length > 1 && (
                <div className={styles.filters} role="group" aria-label={isArabic ? 'تصفية المجموعات' : 'Filtrer les coffrets'}>
                  {visibleFilters.map((filter) => (
                    <button key={filter.id} type="button" aria-pressed={category === filter.id} onClick={() => setCategory(filter.id)}>
                      {filter[language]}
                    </button>
                  ))}
                </div>
              )}
              <p className={styles.count} aria-live="polite">{isArabic
                ? `${formatPublicNumber(count, language)} مجموعة`
                : `${count} coffret${count === 1 ? '' : 's'}`}</p>
            </div>
            <div className={styles.grid}>
              {results?.map(({ product }) => (
                <ProductCard key={product.id} className={styles.packCard} product={product} singleImage galleryKeyPrefix="brand_page_nuxe" />
              ))}
            </div>
          </>
        ) : (
          <div className={styles.empty}>
            <p>{packs
              ? (isArabic ? 'مجموعات نُكس غير متوفرة حالياً.' : 'Nos coffrets NUXE sont momentanément indisponibles.')
              : (isArabic ? 'الكتالوج غير متاح مؤقتاً. حاول مجدداً بعد قليل.' : 'Le catalogue est temporairement indisponible. Réessayez dans un instant.')}</p>
            <a className={`${styles.cta} ${styles.secondaryCta} public-cta-secondary`} href={packs ? '/contact' : '/brand/nuxe#coffrets'}>
              {packs ? (isArabic ? 'تواصلي معنا' : 'Contacter Para Divine') : (isArabic ? 'إعادة المحاولة' : 'Réessayer')}
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
