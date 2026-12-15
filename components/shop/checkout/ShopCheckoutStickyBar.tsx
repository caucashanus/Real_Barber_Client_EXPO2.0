import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import ThemedText from '@/components/ThemedText';
import useThemeColors from '@/contexts/ThemeColors';
import { SHOP_CHECKOUT_STICKY_FLOAT_EXTRA } from '@/constants/shopCheckoutMobile';

type Props = {
  backLabel?: string;
  onBack?: () => void;
  leadingTitle?: string;
  leadingAmount?: string;
  primaryTitle: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  footerNote?: string;
  onFooterNotePress?: () => void;
};

/** Mobilní checkout lišta — vzor PDP + web Order 1–3. */
export default function ShopCheckoutStickyBar({
  backLabel,
  onBack,
  leadingTitle,
  leadingAmount,
  primaryTitle,
  onPrimary,
  primaryDisabled,
  primaryLoading,
  footerNote,
  onFooterNotePress,
}: Props) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  /** Stejně jako PDP — obsah `(tabs)` končí nad NativeTabs, bez extra `bottom` offsetu. */
  const bottomPad = Math.max(insets.bottom, 12) + SHOP_CHECKOUT_STICKY_FLOAT_EXTRA;

  return (
    <View
      className="absolute bottom-0 left-0 right-0 border-t border-light-secondary bg-light-primary px-global pt-3 dark:border-dark-secondary dark:bg-dark-primary"
      style={{ paddingBottom: bottomPad }}>
      <View className="flex-row items-center gap-3">
        {onBack && backLabel ? (
          <Pressable
            onPress={onBack}
            className="max-w-[42%] shrink"
            style={({ pressed }) => (pressed ? { opacity: 1 } : undefined)}>
            <ThemedText className="text-sm font-semibold text-light-subtext dark:text-dark-subtext">
              {backLabel}
            </ThemedText>
          </Pressable>
        ) : leadingTitle ? (
          <View className="min-w-0 shrink">
            <ThemedText className="text-xs text-light-subtext dark:text-dark-subtext">
              {leadingTitle}
            </ThemedText>
            {leadingAmount ? (
              <ThemedText
                className="text-base font-bold text-light-text dark:text-dark-text"
                style={{ fontVariant: ['tabular-nums'] }}>
                {leadingAmount}
              </ThemedText>
            ) : null}
          </View>
        ) : (
          <View className="flex-1" />
        )}

        <View className={onBack || leadingTitle ? 'min-w-0 flex-1' : 'ml-auto min-w-[56%] flex-1'}>
          <Button
            title={primaryTitle}
            variant="ghost"
            size="medium"
            className="w-full px-5 py-3"
            loading={primaryLoading}
            disabled={primaryDisabled || primaryLoading}
            onPress={onPrimary}
            style={{ backgroundColor: colors.text, minHeight: 44 }}
            textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
          />
        </View>
      </View>

      {footerNote ? (
        <Pressable onPress={onFooterNotePress} className="mt-2 active:opacity-80">
          <ThemedText className="text-center text-xs text-light-subtext underline dark:text-dark-subtext">
            {footerNote}
          </ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}