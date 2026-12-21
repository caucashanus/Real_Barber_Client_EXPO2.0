import { Platform } from 'react-native';

/** Parita web `IS_NEW_GLASS_PILL_CLASS` — skleněná pilulka „Nový“. */
export const IS_NEW_GLASS_PILL_BG = 'rgba(0, 0, 0, 0.55)';
export const IS_NEW_GLASS_PILL_RING = 'rgba(255, 255, 255, 0.28)';
export const IS_NEW_GLASS_BLUR_INTENSITY = Platform.OS === 'ios' ? 16 : 24;