import React from 'react';
import { View } from 'react-native';

import BookingCountdownDisplay from '@/components/booking/BookingCountdownDisplay';

type Props = {
  target: Date;
  /** `xs` — pill v seznamu i v detailu. `2xs` — home spotlight. */
  textSize?: 'xs' | 'sm' | '2xs';
  hideSeconds?: boolean;
};

/** Live odpočet v zaobleném status pillu. */
export default function BookingCountdownPill({ target, textSize = 'xs', hideSeconds }: Props) {
  const compact = textSize === '2xs';
  return (
    <View
      className={`shrink-0 rounded-full bg-light-secondary dark:bg-dark-secondary ${
        compact ? 'px-2 py-0.5' : 'px-2.5 py-1'
      }`}>
      <BookingCountdownDisplay
        target={target}
        textSize={textSize}
        variant="pill"
        hideSeconds={hideSeconds}
      />
    </View>
  );
}
