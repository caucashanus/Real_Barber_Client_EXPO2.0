import React from 'react';

import ShopCatalogScreen from '@/components/shop/ShopCatalogScreen';

/** Web parita: `/eshop` + home tab „Obchod“. */
export default function EshopHomeTabScreen() {
  return <ShopCatalogScreen embeddedInHomeTabs />;
}