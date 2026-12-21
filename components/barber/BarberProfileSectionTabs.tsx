import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { TeamProfileNavSection } from '@/utils/buildTeamProfileNavSections';
import type { TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';

const TAB_GAP_PX = 24;
/** Stejný inset jako sticky řádek — od levého/pravého okraje obrazovky. */
const TAB_EDGE_PADDING_PX = 16;
/** `px-global` na rodiči obsahu profilu. */
const PROFILE_CONTENT_INSET_PX = 24;

type Props = {
  sections: TeamProfileNavSection[];
  activeId: TeamProfileNavSectionId | null;
  t: (key: TranslationKey) => string;
  onSelect: (id: TeamProfileNavSectionId) => void;
  className?: string;
  /** `inline` pod CTA; `sticky` v přichycené hlavičce — stejný textový nav. */
  appearance?: 'inline' | 'sticky';
  /** Skryje inline řádek při pin ve sticky (layout zůstává). */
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
  const tabLayoutsRef = useRef<Partial<Record<TeamProfileNavSectionId, { x: number; width: number }>>>(
    {}
  );

  useEffect(() => {
    if (!activeId || viewportWidth <= 0) return;
    const tab = tabLayoutsRef.current[activeId];
    if (!tab) return;
    const targetX = tab.x + tab.width / 2 - viewportWidth / 2;
    scrollRef.current?.scrollTo({ x: Math.max(0, targetX), animated: true });
  }, [activeId, viewportWidth]);

  if (sections.length === 0) return null;

  const isSticky = appearance === 'sticky';
  const inlineBleedStyle = isSticky
    ? undefined
    : {
        marginHorizontal: -PROFILE_CONTENT_INSET_PX,
        width: screenWidth,
      };

  return (
    <View
      className={`w-full border-b border-light-secondary dark:border-dark-secondary ${className}`}
      style={[
        inlineBleedStyle,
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
          paddingBottom: 0,
        }}>
        {sections.map((section) => (
          <SectionTabItem
            key={section.id}
            label={t(section.titleKey)}
            selected={section.id === activeId}
            onPress={() => onSelect(section.id)}
            onMeasure={(x, width) => {
              tabLayoutsRef.current[section.id] = { x, width };
              if (section.id === activeId && viewportWidth > 0) {
                const targetX = x + width / 2 - viewportWidth / 2;
                scrollRef.current?.scrollTo({ x: Math.max(0, targetX), animated: true });
              }
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}