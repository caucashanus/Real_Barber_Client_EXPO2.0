import React from 'react';
import { Pressable, View } from 'react-native';

import Icon, { type IconName } from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { shopCheckoutOrder2Styles } from '@/constants/shopCheckoutLayout';
import { useAccentColor } from '@/contexts/AccentColorContext';

type Props = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
};

function RadioMark({ selected }: { selected: boolean }) {
  const { accentColor } = useAccentColor();
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: selected ? accentColor : 'rgba(128,128,128,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {selected ? (
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: accentColor,
          }}
        />
      ) : null}
    </View>
  );
}

/** Radio řádek — doručení / platba Order 2. */
export default function ShopCheckoutChoiceRow({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className="w-full self-stretch active:opacity-90">
      <View style={shopCheckoutOrder2Styles.choiceRowInner}>
        <RadioMark selected={selected} />
        {icon ? (
          <Icon
            name={icon}
            size={20}
            className="shrink-0 text-light-text dark:text-dark-text"
          />
        ) : null}
        <View className="min-w-0 flex-1 justify-center">
          <ThemedText className="font-semibold leading-6 text-light-text dark:text-dark-text">
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText className="mt-0.5 text-sm leading-5 text-light-subtext dark:text-dark-subtext">
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}