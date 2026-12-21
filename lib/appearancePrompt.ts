import AsyncStorage from '@react-native-async-storage/async-storage';

/** Parita web `appearancePrompt.ts` — periodicita promptu „Vzhled stránky“. */
export const APPEARANCE_PROMPT_DISMISSED_AT_KEY = 'rb-appearance-prompt-dismissed-at';

const SNOOZE_MONTHS = 6;

export function shouldShowAppearancePrompt(
  dismissedIso: string | null | undefined,
  nowMs = Date.now()
): boolean {
  if (!dismissedIso) return true;
  const dismissedAt = Date.parse(dismissedIso);
  if (!Number.isFinite(dismissedAt)) return true;
  const nextEligible = new Date(dismissedAt);
  nextEligible.setMonth(nextEligible.getMonth() + SNOOZE_MONTHS);
  return nowMs >= nextEligible.getTime();
}

export function appearancePromptDismissedIso(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString();
}

export async function readAppearancePromptDismissedAt(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(APPEARANCE_PROMPT_DISMISSED_AT_KEY);
  } catch {
    return null;
  }
}

export async function markAppearancePromptDismissed(nowMs = Date.now()): Promise<void> {
  try {
    await AsyncStorage.setItem(
      APPEARANCE_PROMPT_DISMISSED_AT_KEY,
      appearancePromptDismissedIso(nowMs)
    );
  } catch {
    /* ignore */
  }
}