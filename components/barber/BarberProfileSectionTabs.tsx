import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { TeamProfileNavSection, TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';

const TAB_GAP_PX = 24;
const TAB_EDGE_PADDING_PX = 16;
const PROFILE_CONTENT_INSET_PX = 24;

type Props = {
  sections: TeamProfileNavSection[];
  activeId: TeamProfileNavSectionId | null;
  t: (key: TranslationKey) => string;
  onSelect: (id: TeamProfileNavSectionId) => void;
  className?: string;
  appearance?: 'inline' | 'sticky';
  suppressed?: boolean;
};

function SectionTabItem({
  label,
  selected,
  onPress,
  onMeasure,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  onMeasure: (x: number, width: number) => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onLayout={(e) => {
        const { x, width } = e.nativeEvent.layout;
        onMeasure(x, width);
      }}
      className={`shrink-0 py-3 ${selected ? 'border-b-2 border-black dark:border-white' : 'border-b-2 border-transparent'}`}>
      <ThemedText
        className={`text-sm ${selected ? 'font-semibold' : 'font-normal text-light-subtext dark:text-dark-subtext'}`}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function BarberProfileSectionTabs({
  sections,
  activeId,
  t,
  onSelect,
  className = '',
  appearance = 'inline',
  suppressed = false,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const tabLayoutsRef = useRef<Partial<Record<TeamProfileNavSectionId, { x: number; width: number }>>>({});

  const scrollTabIntoView = useCallback(
    (x: number, width: number) => {
      if (viewportWidth <= 0) return;
      scrollRef.current?.scrollTo({
        x: Math.max(0, x + width / 2 - viewportWidth / 2),
        animated: true,
      });
    },
    [viewportWidth]
  );

  useEffect(() => {
    if (suppressed || !activeId) return;
    const tab = tabLayoutsRef.current[activeId];
    if (tab) scrollTabIntoView(tab.x, tab.width);
  }, [activeId, scrollTabIntoView, suppressed]);

  if (sections.length === 0) return null;

  const isSticky = appearance === 'sticky';

  return (
    <View
      className={`w-full border-b border-light-secondary dark:border-dark-secondary ${className}`}
      style={[
        isSticky ? undefined : { marginHorizontal: -PROFILE_CONTENT_INSET_PX, width: screenWidth },
        suppressed ? { opacity: 0 } : undefined,
      ]}
      pointerEvents={suppressed ? 'none' : 'auto'}
      onLayout={(e) => setViewportWidth(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexDirection: 'row',
          columnGap: TAB_GAP_PX,
          paddingHorizontal: TAB_EDGE_PADDING_PX,
          alignItems: 'flex-end',
        }}>
        {sections.map((section) => (
          <SectionTabItem
            key={section.id}
            label={t(section.titleKey)}
            selected={section.id === activeId}
            onPress={() => onSelect(section.id)}
            onMeasure={(x, width) => {
              tabLayoutsRef.current[section.id] = { x, width };
              if (!suppressed && section.id === activeId) scrollTabIntoView(x, width);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}