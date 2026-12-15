import React, { forwardRef, useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import ActionSheet, { ActionSheetProps, ActionSheetRef } from 'react-native-actions-sheet';

import { getSheetHandleIndicatorColor } from '@/components/layout/SurfaceCard';
import useThemeColors from '@/contexts/ThemeColors';

/** Výška drag handle (indicator + margin) v kompaktním sheetu. */
const COMPACT_SHEET_HANDLE_HEIGHT = 16;
/** Odhad obsahu před prvním layoutem — zabrání fullscreen flashi u malých sheetů. */
const COMPACT_SHEET_FALLBACK_CONTENT_HEIGHT = 252;

interface ActionSheetThemedProps extends ActionSheetProps {
  /** Sheet se přizpůsobí obsahu (navigace, menu, call-us). */
  fitContent?: boolean;
  /** Reset měření výšky (např. při otevření jiné položky). */
  fitContentMeasureKey?: string | number | null;
  /** Odhad před prvním onLayout (menší = méně prázdna u kompaktních sheetů). */
  fitContentFallbackHeight?: number;
}

const ActionSheetThemed = forwardRef<ActionSheetRef, ActionSheetThemedProps>(
  (
    {
      containerStyle,
      indicatorStyle,
      fitContent = false,
      fitContentMeasureKey = null,
      fitContentFallbackHeight = COMPACT_SHEET_FALLBACK_CONTENT_HEIGHT,
      overdrawEnabled,
      children,
      ...props
    },
    ref
  ) => {
    const colors = useThemeColors();
    const [contentHeight, setContentHeight] = useState<number | null>(null);

    useEffect(() => {
      if (!fitContent) return;
      setContentHeight(null);
    }, [fitContent, fitContentMeasureKey]);

    const onFitContentLayout = useCallback(
      (height: number) => {
        const next = Math.ceil(height);
        setContentHeight((prev) => (prev === next ? prev : next));
      },
      []
    );

    const resolvedHeight = fitContent
      ? (contentHeight != null && contentHeight > 0
          ? contentHeight
          : fitContentFallbackHeight) + COMPACT_SHEET_HANDLE_HEIGHT
      : undefined;

    return (
      <ActionSheet
        {...props}
        ref={ref}
        overdrawEnabled={fitContent ? false : overdrawEnabled}
        indicatorStyle={{
          backgroundColor: getSheetHandleIndicatorColor(colors.isDark),
          ...indicatorStyle,
        }}
        containerStyle={{
          backgroundColor: colors.sheet,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          ...(resolvedHeight != null ? { height: resolvedHeight } : null),
          ...containerStyle,
        }}>
        {fitContent ? (
          <View
            style={{ flexGrow: 0, flexShrink: 0, width: '100%', alignSelf: 'flex-start' }}
            onLayout={(event) => {
              onFitContentLayout(event.nativeEvent.layout.height);
            }}>
            {children}
          </View>
        ) : (
          children
        )}
      </ActionSheet>
    );
  }
);

export default ActionSheetThemed;
