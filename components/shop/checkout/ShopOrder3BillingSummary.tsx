import React from 'react';
import { View } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';
import { shopCheckoutOrder3Styles } from '@/constants/shopCheckoutLayout';
import ShopCheckoutChangePill from '@/components/shop/checkout/ShopCheckoutChangePill';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { buildFullPhone } from '@/utils/phone';
import type { ShopCheckoutContact } from '@/utils/shopCreateCheckoutOrderBody';

type Props = {
  contact: ShopCheckoutContact;
  onEdit: () => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrder3BillingSummary({ contact, onEdit, t }: Props) {
  const name = `${contact.firstName} ${contact.lastName}`.trim();
  const phone = buildFullPhone(contact.countryCode, contact.phone);
  const email = contact.email.trim();

  return (
    <View style={shopCheckoutOrder3Styles.billingSummary}>
      <SurfaceCard rounded="2xl" className="gap-1 p-4">
        <ThemedText className="text-base font-semibold">{name}</ThemedText>
        <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">{phone}</ThemedText>
        {email ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">{email}</ThemedText>
        ) : null}
      </SurfaceCard>
      <ShopCheckoutChangePill label={t('shopOrder3ChangeBilling')} onPress={onEdit} />
    </View>
  );
}