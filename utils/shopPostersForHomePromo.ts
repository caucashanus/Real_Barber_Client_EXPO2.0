import type { ShopHomePoster } from '@real-barber/crm-client';

import type { ClientPoster } from '@/api/client-posters';

export function shopPosterToClientPoster(poster: ShopHomePoster): ClientPoster {
  return {
    id: poster.id,
    title: poster.title,
    subtitle: poster.subtitle,
    imageUrl: poster.imageUrl,
    videoUrl: poster.videoUrl,
    websiteUrl: poster.websiteUrl,
    buttonText: poster.buttonText,
    sortOrder: poster.sortOrder,
  };
}

function posterBucketFromRaw(poster: ShopHomePoster): 'promotions' | 'news' | null {
  const row = poster as ShopHomePoster & Record<string, unknown>;
  const raw = String(row.placement ?? row.section ?? row.posterType ?? row.kind ?? '')
    .trim()
    .toLowerCase();
  if (!raw) return null;
  if (raw.includes('news') || raw.includes('novink')) return 'news';
  if (raw.includes('promo') || raw.includes('akc') || raw.includes('action')) return 'promotions';
  return null;
}

/** Rozdělení plakátů e-shop home — CRM pole nebo polovina seznamu. */
export function splitShopHomePosters(posters: ShopHomePoster[]): {
  promotions: ShopHomePoster[];
  news: ShopHomePoster[];
} {
  const promotions: ShopHomePoster[] = [];
  const news: ShopHomePoster[] = [];
  let usedBucket = false;

  for (const poster of posters) {
    const bucket = posterBucketFromRaw(poster);
    if (bucket === 'news') {
      news.push(poster);
      usedBucket = true;
    } else if (bucket === 'promotions') {
      promotions.push(poster);
      usedBucket = true;
    }
  }

  if (usedBucket) {
    const unbucketed = posters.filter(
      (p) => !promotions.includes(p) && !news.includes(p)
    );
    promotions.push(...unbucketed);
    return { promotions, news };
  }

  if (posters.length <= 1) {
    return { promotions: [...posters], news: [] };
  }

  const mid = Math.ceil(posters.length / 2);
  return {
    promotions: posters.slice(0, mid),
    news: posters.slice(mid),
  };
}