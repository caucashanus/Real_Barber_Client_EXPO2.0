import { usePathname } from 'expo-router';
import { useEffect } from 'react';

import { shouldTrackShopCartReturnPath } from '@/utils/shopCartChrome';
import { saveShopCartReturnHref } from '@/utils/shopCartReturnHref';

/** Parita web `ShopCartReturnTracker` — uloží PDP/katalog pro „Zpět k nákupu“. */
export default function ShopCartReturnTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!shouldTrackShopCartReturnPath(pathname)) return;
    void saveShopCartReturnHref(pathname!);
  }, [pathname]);

  return null;
}