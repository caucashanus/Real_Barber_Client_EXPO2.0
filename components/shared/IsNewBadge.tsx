import { BlurView } from 'expo-blur';
import React from 'react';
import { Text, View, type ViewProps } from 'react-native';

import {
  IS_NEW_GLASS_BLUR_INTENSITY,
  IS_NEW_GLASS_PILL_BG,
  IS_NEW_GLASS_PILL_RING,
} from '@/constants/isNewBadge';
import { useTranslation } from '@/hooks/useTranslation';

type Props = Pick<ViewProps, 'className' | 'style'>;

/** CRM `isNew === true` — skleněná pilulka (karty, metadata profilu, služby…). */
export default function IsNewBadge({ className, style }: Props) {
  const { t } = useTranslation();
  const label = t('isNewBadge');

  return (
    <View
      pointerEvents="none"
      accessibilityRole="text"
      accessibilityLabel={label}
      className={className}
      style={[
        {
          borderRadius: 9999,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: IS_NEW_GLASS_PILL_RING,
          alignSelf: 'flex-start',
        },
        style,
      ]}>
      <BlurView
        intensity={IS_NEW_GLASS_BLUR_INTENSITY}
        tint="dark"
        style={{ backgroundColor: IS_NEW_GLASS_PILL_BG }}>
        <View className="px-2.5 py-1">
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 12,
              lineHeight: 16,
              fontWeight: '700',
            }}
            numberOfLines={1}>
            {label}
          </Text>
        </View>
      </BlurView>
    </View>
  );
}