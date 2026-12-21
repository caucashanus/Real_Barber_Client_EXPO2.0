import React, { useEffect, useRef } from 'react';
import { ActionSheetRef } from 'react-native-actions-sheet';

import { ThemeAppearanceSheet } from '@/components/profile/ThemeAppearanceSheet';
import { useAuth } from '@/contexts/AuthContext';
import {
  markAppearancePromptDismissed,
  readAppearancePromptDismissedAt,
  shouldShowAppearancePrompt,
} from '@/lib/appearancePrompt';

/**
 * Homepage — max 1× za 6 měsíců „Vzhled stránky“ (parita web `HomeAppearancePrompt`).
 */
export default function HomeAppearancePrompt() {
  const { isLoading } = useAuth();
  const sheetRef = useRef<ActionSheetRef>(null);
  const promptedRef = useRef(false);

  useEffect(() => {
    if (isLoading || promptedRef.current) return;

    let cancelled = false;
    void (async () => {
      const dismissedAt = await readAppearancePromptDismissedAt();
      if (cancelled || promptedRef.current) return;
      if (!shouldShowAppearancePrompt(dismissedAt)) return;

      promptedRef.current = true;
      setTimeout(() => sheetRef.current?.show(), 150);
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading]);

  const handleClose = () => {
    if (promptedRef.current) {
      void markAppearancePromptDismissed();
    }
  };

  return <ThemeAppearanceSheet ref={sheetRef} onClose={handleClose} />;
}