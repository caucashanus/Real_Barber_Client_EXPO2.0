import React from 'react';

import HomeTodayTeamStoryChip from '@/components/home/stories/HomeTodayTeamStoryChip';
import { useOptionalHomeStoryRings } from '@/contexts/HomeStoryRingsContext';
import { useEmployeeStoryRingSeen } from '@/hooks/useEmployeeStoryRingSeen';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import { homeStoryRingVariantForTile } from '@/utils/homeStoryRingTiles';

type Props = {
  employeeId: string;
  t: (key: TranslationKey) => string;
};

/** Ring vpravo dole na kartě holiče (home / tým / rozvrh). */
export default function TeamCardStoryRingChip({ employeeId, t }: Props) {
  const rings = useOptionalHomeStoryRings();
  const { store, variantFor } = useEmployeeStoryRingSeen();
  const tile = rings?.tilesByEmployeeId[employeeId];
  if (!tile || !rings) return null;

  const ringIndex = rings.tiles.findIndex((t) => t.employeeId === employeeId);
  const ringVariant =
    rings.unviewedRingCount !== undefined && ringIndex >= 0
      ? homeStoryRingVariantForTile(ringIndex, rings.unviewedRingCount, store, tile)
      : variantFor(tile.employeeId, tile.previewStoryId);

  return (
    <HomeTodayTeamStoryChip
      tile={tile}
      disabled={rings.loadingEmployeeId != null}
      ringVariant={ringVariant}
      accessibilityLabel={fillTranslationParams(t('homeStoryRingLabel'), { name: tile.name })}
      onPress={() => void rings.openStoriesFromTile(tile)}
    />
  );
}