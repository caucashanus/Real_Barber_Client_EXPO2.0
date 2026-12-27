import React, { useCallback } from 'react';
import { View } from 'react-native';

import { useHomeActiveCardsChrome } from '@/contexts/HomeActiveCardsChromeContext';

export default function HomeActiveCardsTopSection() {
  const {
    hasActiveSlides,
    registerTopSectionAnchor,
    onTopSectionLayout,
    renderRotator,
    renderRestPickups,
  } = useHomeActiveCardsChrome();

  const setAnchor = useCallback(
    (node: View | null) => {
      registerTopSectionAnchor(node);
    },
    [registerTopSectionAnchor]
  );

  if (!hasActiveSlides) return null;

  return (
    <View
      ref={setAnchor}
      collapsable={false}
      onLayout={onTopSectionLayout}
      className="mb-6 gap-2">
      {renderRotator('inline')}
      {renderRestPickups()}
    </View>
  );
}