import React from 'react';

import HomeTodayTeamStoryChip from '@/components/home/stories/HomeTodayTeamStoryChip';
import { useOptionalHomeStoryRings } from '@/contexts/HomeStoryRingsContext';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';

type Props = {
  employeeId: string;
  t: (key: TranslationKey) => string;
};

/** Ring vpravo dole na kartě holiče (home / tým / rozvrh). */
export default function TeamCardStoryRingChip({ employeeId, t }: Props) {
  const rings = useOptionalHomeStoryRings();
  const tile = rings?.tilesByEmployeeId[employeeId];
  if (!tile || !rings) return null;

  return (
    <HomeTodayTeamStoryChip
      tile={tile}
      disabled={rings.loadingEmployeeId != null}
      accessibilityLabel={fillTranslationParams(t('homeStoryRingLabel'), { name: tile.name })}
      onPress={() => void rings.openStoriesFromTile(tile)}
    />
  );
}