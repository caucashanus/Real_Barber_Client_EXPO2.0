import React from 'react';
import { View } from 'react-native';

import Favorite from '@/components/Favorite';
import ProfileActionsMenu from '@/components/profile/ProfileActionsMenu';
import type { TranslationKey } from '@/locales';

interface BarberProfileHeaderActionsProps {
  employeeId: string;
  displayName: string;
  shareUrl: string;
  shareTitle: string;
  shareEmailSubject: string;
  shareEmailBody: string;
  onScrollToReviews: () => void;
  t: (key: TranslationKey) => string;
  /** Srdíčko je na hero médiu (detail Propia-style). */
  showFavorite?: boolean;
}

export default function BarberProfileHeaderActions({
  employeeId,
  displayName,
  shareUrl,
  shareTitle,
  shareEmailSubject,
  shareEmailBody,
  onScrollToReviews,
  t,
  showFavorite = true,
}: BarberProfileHeaderActionsProps) {
  return (
    <View className="shrink-0 flex-row items-center">
      {showFavorite ? (
        <Favorite
          productName={displayName}
          title={displayName}
          entityType="employee"
          entityId={employeeId}
          size={22}
        />
      ) : null}
      <View className={showFavorite ? 'ml-1' : undefined}>
        <ProfileActionsMenu
        mode="employee"
        displayName={displayName}
        employeeId={employeeId}
        shareUrl={shareUrl}
        shareTitle={shareTitle}
        shareEmailSubject={shareEmailSubject}
        shareEmailBody={shareEmailBody}
        onScrollToReviews={onScrollToReviews}
        menuDots="horizontal"
          t={t}
        />
      </View>
    </View>
  );
}
