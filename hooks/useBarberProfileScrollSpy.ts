import { useCallback, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { BARBER_PROFILE_SECTION_SCROLL_OFFSET_PX } from '@/constants/barberDetailLayout';
import type { TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';

const SPY_PAUSE_MS = 650;

export function useBarberProfileScrollSpy(sectionIds: TeamProfileNavSectionId[]) {
  const offsetsRef = useRef<Partial<Record<TeamProfileNavSectionId, number>>>({});
  const [activeId, setActiveId] = useState<TeamProfileNavSectionId | null>(sectionIds[0] ?? null);
  const pauseSpyUntilRef = useRef(0);

  const registerSectionOffset = useCallback((id: TeamProfileNavSectionId, y: number) => {
    offsetsRef.current[id] = y;
  }, []);

  const pickActive = useCallback(
    (scrollY: number) => {
      if (sectionIds.length === 0) return;
      const probe = scrollY + BARBER_PROFILE_SECTION_SCROLL_OFFSET_PX;
      let current = sectionIds[0]!;
      for (const id of sectionIds) {
        const y = offsetsRef.current[id];
        if (y == null) continue;
        if (y <= probe) current = id;
      }
      setActiveId(current);
    },
    [sectionIds]
  );

  const onScrollSpy = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (Date.now() < pauseSpyUntilRef.current) return;
      pickActive(event.nativeEvent.contentOffset.y);
    },
    [pickActive]
  );

  const scrollToSection = useCallback(
    (
      id: TeamProfileNavSectionId,
      scrollRef: React.RefObject<{ scrollTo: (opts: { y: number; animated?: boolean }) => void } | null>
    ) => {
      const y = offsetsRef.current[id];
      if (y == null) return;
      pauseSpyUntilRef.current = Date.now() + SPY_PAUSE_MS;
      setActiveId(id);
      scrollRef.current?.scrollTo({
        y: Math.max(0, y - BARBER_PROFILE_SECTION_SCROLL_OFFSET_PX),
        animated: true,
      });
    },
    []
  );

  return {
    activeId,
    registerSectionOffset,
    onScrollSpy,
    scrollToSection,
  };
}