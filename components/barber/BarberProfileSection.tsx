import React, { useCallback, useEffect, useRef } from 'react';
import { View, type View as RNView } from 'react-native';

import ThemedText from '@/components/ThemedText';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import type { TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';

type Props = {
  id: TeamProfileNavSectionId | 'branches' | 'otherBarbers';
  title: string;
  /** Profil recenzí má vlastní hlavičku uvnitř `BarberReviewsSection`. */
  showTitle?: boolean;
  /** Horizontální carousel (`CardScroller` s `-mx-global`) — bez `overflow-hidden`. */
  allowHorizontalBleed?: boolean;
  scrollContentRef?: React.RefObject<RNView | null>;
  remeasureGeneration?: number;
  onMeasure?: (id: TeamProfileNavSectionId, y: number) => void;
  children: React.ReactNode;
};

const NON_SPY_IDS = new Set<string>(['branches', 'otherBarbers']);

export default function BarberProfileSection({
  id,
  title,
  showTitle = true,
  allowHorizontalBleed = false,
  scrollContentRef,
  remeasureGeneration = 0,
  onMeasure,
  children,
}: Props) {
  const sectionRef = useRef<RNView>(null);

  const measureInScrollContent = useCallback(() => {
    if (!onMeasure || NON_SPY_IDS.has(id)) return;
    const section = sectionRef.current;
    const content = scrollContentRef?.current;
    if (!section || !content) return;
    section.measureLayout(content, (_x, y) => onMeasure(id as TeamProfileNavSectionId, y), () => {});
  }, [id, onMeasure, scrollContentRef]);

  useEffect(() => {
    requestAnimationFrame(measureInScrollContent);
  }, [measureInScrollContent, remeasureGeneration]);

  return (
    <View
      ref={sectionRef}
      collapsable={false}
      nativeID={id}
      onLayout={measureInScrollContent}
      className={`w-full max-w-full ${allowHorizontalBleed ? 'overflow-visible' : 'overflow-hidden'} ${BARBER_DETAIL_SECTION_SPACING}`}>
      {showTitle ? (
        <ThemedText className="mb-3 text-xl font-semibold">{title}</ThemedText>
      ) : null}
      {children}
    </View>
  );
}