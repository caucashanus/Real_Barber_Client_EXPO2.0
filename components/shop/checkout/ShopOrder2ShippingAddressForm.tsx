import type { ShopShippingAddress } from '@real-barber/crm-client';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import ShopOrder2ShippingTruckPass from '@/components/shop/checkout/ShopOrder2ShippingTruckPass';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import useThemeColors from '@/contexts/ThemeColors';
import { useShopMapyAddressSuggest } from '@/hooks/useShopMapyAddressSuggest';
import { useTranslation } from '@/hooks/useTranslation';
import { mapyItemToShopShippingAddress } from '@/utils/mapy/mapyItemToShippingAddress';
import type { MapySuggestItem } from '@/utils/mapy/mapySuggestTypes';

type Props = {
  value: ShopShippingAddress;
  onChange: (next: ShopShippingAddress) => void;
};

export default function ShopOrder2ShippingAddressForm({ value, onChange }: Props) {
  const { t, locale } = useTranslation();
  const colors = useThemeColors();
  const [searchQuery, setSearchQuery] = useState(value.street);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (value.street && searchQuery !== value.street && !dropdownOpen) {
      setSearchQuery(value.street);
    }
  }, [dropdownOpen, searchQuery, value.street]);

  const suggestEnabled = dropdownOpen && searchQuery.trim().length >= 2;
  const { items, loading, error } = useShopMapyAddressSuggest({
    query: searchQuery,
    locale,
    enabled: suggestEnabled,
  });

  const onChangeSearch = useCallback(
    (text: string) => {
      setSearchQuery(text);
      setDropdownOpen(true);
      if (value.city.trim() || value.postalCode.trim()) {
        onChange({
          street: text,
          city: '',
          postalCode: '',
          country: value.country?.trim() || 'CZ',
        });
        return;
      }
      onChange({ ...value, street: text });
    },
    [onChange, value]
  );

  const pickItem = useCallback(
    (item: MapySuggestItem) => {
      const mapped = mapyItemToShopShippingAddress(item);
      setSearchQuery(mapped.street);
      setDropdownOpen(false);
      onChange(mapped);
    },
    [onChange]
  );

  const showDropdown =
    dropdownOpen &&
    searchQuery.trim().length >= 2 &&
    (loading || Boolean(error) || items.length > 0);

  const fieldBorder = 'border-neutral-200 dark:border-neutral-700';
  const fieldClass = `h-14 rounded-xl border px-3 text-base text-light-text dark:text-dark-text ${fieldBorder}`;
  const labelClass = 'mb-2 text-sm font-medium text-light-text dark:text-dark-text';

  const dropdownBody = showDropdown ? (
    <SurfaceCard rounded="2xl" className="mt-1 max-h-56 overflow-hidden py-1">
      {loading ? (
        <ThemedText className="px-3 py-2.5 text-sm text-light-subtext dark:text-dark-subtext">
          {t('shopShippingAddressMapyLoading')}
        </ThemedText>
      ) : null}
      {error ? (
        <ThemedText className="px-3 py-2.5 text-sm text-amber-700 dark:text-amber-300">
          {t('shopShippingAddressMapyError')}
        </ThemedText>
      ) : null}
      {!loading && !error
        ? items.map((item, index) => (
            <Pressable
              key={`${item.name}-${index}`}
              onPress={() => pickItem(item)}
              className="px-3 py-2.5 active:bg-light-secondary dark:active:bg-dark-secondary">
              <ThemedText className="text-sm font-medium text-light-text dark:text-dark-text">
                {item.name}
              </ThemedText>
              {item.location ? (
                <ThemedText
                  className="mt-0.5 text-xs text-light-subtext dark:text-dark-subtext"
                  numberOfLines={1}>
                  {item.location}
                </ThemedText>
              ) : null}
            </Pressable>
          ))
        : null}
    </SurfaceCard>
  ) : null;

  return (
    <View className="mt-6 gap-6" style={{ paddingTop: 40 }}>
      <View>
        <ThemedText className={labelClass}>{t('shopOrder3Street')}</ThemedText>
        <TextInput
          value={searchQuery}
          onChangeText={onChangeSearch}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => {
            setTimeout(() => setDropdownOpen(false), 200);
          }}
          autoCorrect={false}
          autoComplete="off"
          placeholderTextColor={colors.placeholder}
          className={fieldClass}
          style={{ backgroundColor: colors.bg }}
        />
        {dropdownBody}
      </View>

      <View>
        <ThemedText className={labelClass}>{t('shopOrder3City')}</ThemedText>
        <TextInput
          value={value.city}
          onChangeText={(city) => onChange({ ...value, city })}
          autoCorrect={false}
          placeholderTextColor={colors.placeholder}
          className={fieldClass}
          style={{ backgroundColor: colors.bg }}
        />
      </View>

      <View>
        <ThemedText className={labelClass}>{t('shopOrder3PostalCode')}</ThemedText>
        <TextInput
          value={value.postalCode}
          onChangeText={(postalCode) => onChange({ ...value, postalCode })}
          keyboardType="number-pad"
          autoCorrect={false}
          placeholderTextColor={colors.placeholder}
          className={fieldClass}
          style={{ backgroundColor: colors.bg }}
        />
      </View>

      <ShopOrder2ShippingTruckPass className="pt-1" />
    </View>
  );
}