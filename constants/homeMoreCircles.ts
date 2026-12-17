import type { ImageSourcePropType } from 'react-native';

import type { IconName } from '@/components/Icon';
import type { TranslationKey } from '@/locales';

export type HomeMoreCircleId =
  | 'style'
  | 'myPurchases'
  | 'interval'
  | 'kids'
  | 'guides'
  | 'bored';

export type HomeMoreCircleDef = {
  id: HomeMoreCircleId;
  labelKey: TranslationKey;
  icon?: ImageSourcePropType;
  /** Dočasná ikona, dokud nedodáš asset (nahradí `icon`). */
  lucideIcon?: IconName;
  /** Menší ikona uvnitř kruhu (search-modal scale). */
  imageInset?: boolean;
};

/** „Pro tebe“ — Můj styl → interval → Děti → Moje nákupy → Návody → Nuda? (jen přihlášený). */
export const HOME_MORE_CIRCLES: readonly HomeMoreCircleDef[] = [
  {
    id: 'style',
    labelKey: 'homeMoreStyle',
    icon: require('@/assets/img/muj-styl-ikonka-home.png'),
    imageInset: true,
  },
  {
    id: 'interval',
    labelKey: 'homeMoreInterval',
    icon: require('@/assets/img/home/visit-plan/muj-plan-navstev-ikonka.png'),
    imageInset: true,
  },
  {
    id: 'kids',
    labelKey: 'homeMoreKids',
    icon: require('@/assets/img/home/fast-book/vlasy-do-12-let-ikonka.webp'),
    imageInset: true,
  },
  {
    id: 'myPurchases',
    labelKey: 'homeMoreMyPurchases',
    icon: require('@/assets/img/home-tabs/moje-nakupy.png'),
    imageInset: true,
  },
  {
    id: 'guides',
    labelKey: 'homeMoreGuides',
    icon: require('@/assets/img/home-tabs/guides.png'),
  },
  {
    id: 'bored',
    labelKey: 'homeMoreBored',
    icon: require('@/assets/img/home/rbgames-ikonka-home.png'),
    imageInset: true,
  },
] as const;
