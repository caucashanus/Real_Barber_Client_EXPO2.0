import React from 'react';
import { View } from 'react-native';

import Input from '@/components/forms/Input';
import PhoneInput from '@/components/forms/PhoneInput';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ShopCheckoutContact } from '@/utils/shopCreateCheckoutOrderBody';

type Props = {
  value: ShopCheckoutContact;
  onChange: (next: ShopCheckoutContact) => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrder3BillingForm({ value, onChange, t }: Props) {
  return (
    <View className="gap-3">
      <Input
        label={t('shopOrder3FirstName')}
        value={value.firstName}
        onChangeText={(firstName) => onChange({ ...value, firstName })}
        autoComplete="given-name"
      />
      <Input
        label={t('shopOrder3LastName')}
        value={value.lastName}
        onChangeText={(lastName) => onChange({ ...value, lastName })}
        autoComplete="family-name"
      />
      <PhoneInput
        label={t('shopOrder3Phone')}
        countryCode={value.countryCode}
        onCountryCodeChange={(countryCode) => onChange({ ...value, countryCode })}
        phone={value.phone}
        onPhoneChange={(phone) => onChange({ ...value, phone })}
      />
      <Input
        label={t('shopOrder3EmailOptional')}
        value={value.email}
        onChangeText={(email) => onChange({ ...value, email })}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <ThemedText className="text-xs text-light-subtext dark:text-dark-subtext">
        {t('shopOrder3EmailOptionalHint')}
      </ThemedText>
    </View>
  );
}