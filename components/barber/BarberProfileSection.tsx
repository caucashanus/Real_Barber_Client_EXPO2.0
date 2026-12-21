import React, { useEffect, useRef } from 'react';
import { View, type LayoutChangeEvent, type View as RNView } from 'react-native';

import ThemedText from '@/components/ThemedText';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import type { TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';

type Props = {
  id: TeamProfileNavSectionId | 'branches' | 'otherBarbers';
  title: string;
  scrollContentRef?: React.RefObject<RNView | null>;
  remeasureGeneration?: number;
  onMeasure?: (id: TeamProfileNavSectionId, y: number) => void;
  children: React.ReactNode;
};

export default function BarberProfileSection({
  id,
  title,
  scrollContentRef,
  remeasureGeneration = 0,
  onMeasure,
  children,
}: Props) {
  const sectionRef = useRef<RNView>(null);

  const measureInScrollContent = () => {
    if (!onMeasure || id === 'branches' || id === 'otherBarbers') return;
    const section = sectionRef.current;
    const content = scrollContentRef?.current;
    if (!section || !content) return;
    section.measureLayout(
      content,
      (_x, y) => onMeasure(id, y),
      () => {}
    );
  };

  const handleLayout = (_event: LayoutChangeEvent) => {
    measureInScrollContent();
  };

  useEffect(() => {
    requestAnimationFrame(() => measureInScrollContent());
  }, [remeasureGeneration, scrollContentRef]);

  return (
    <View
      ref={sectionRef}
      collapsable={false}
      nativeID={id}
      onLayout={handleLayout}
      className={`w-full max-w-full overflow-hidden ${BARBER_DETAIL_SECTION_SPACING}`}>
      <ThemedText className="mb-3 text-xl font-semibold">{title}</ThemedText>
      {children}
    </View>
  );
}