import Link from 'next/link';
import { ArrowRight, Gift, Star, Tag, Truck } from 'lucide-react';
import styles from './AnnouncementBar.module.css';

export function AnnouncementBar({ language }: { language: string }) {
  const isArabic = language === 'AR';

  return (
    <aside
      className={styles.bar}
      dir={isArabic ? 'rtl' : 'ltr'}
      aria-label={isArabic ? 'عروض الأعياد' : 'Offres des fêtes'}
    >
      <div className={styles.inner}>
        <span className={styles.campaign}><Gift aria-hidden="true" />{isArabic ? 'الميلاد ورأس السنة' : 'Noël & Nouvel An'}</span>
        <p className={styles.message}><Tag aria-hidden="true" />{isArabic ? 'عروض احتفالية على ماركاتكم المفضلة' : 'Des offres festives sur vos marques préférées'}</p>
        <span className={styles.benefit}><Truck aria-hidden="true" />{isArabic ? 'توصيل إلى المنزل' : 'Livraison à domicile'}</span>
        <span className={`${styles.benefit} ${styles.editions}`}><Star aria-hidden="true" />{isArabic ? 'إصدارات محدودة' : 'Éditions limitées'}</span>
        <Link className={`${styles.cta} public-cta`} href="/products?category=offers">
          {isArabic ? 'تصفح العروض' : 'Voir les offres'}<ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
