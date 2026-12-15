import {
  buildPhoneCountryCodeOptions,
  buildPhoneCountryFilterRows,
  buildProfileCountryOptions,
  findPhoneCountryByIso2,
  findPhoneCountryByValue,
  normalizeDialCode,
  phoneCountrySelectValueFromIso2,
  PHONE_COUNTRIES,
} from '@/utils/phoneCountryData';

/** Country code options for phone inputs (login, forgot password, etc.) */
export const COUNTRY_CODE_OPTIONS = buildPhoneCountryCodeOptions();

/** Ordered rows for filterCountries (priority block + abeceda). */
export const PHONE_COUNTRY_FILTER_ROWS = buildPhoneCountryFilterRows();

/** Country options for profile address (ISO3, same order as phone picker). */
export const COUNTRY_OPTIONS = buildProfileCountryOptions();

export {
  normalizeDialCode,
  findPhoneCountryByValue,
  findPhoneCountryByIso2,
  phoneCountrySelectValueFromIso2,
  PHONE_COUNTRIES,
};

/** Národní část čísla (bez předvolby, bez úvodní nuly) — min/max délka. */
const NATIONAL_PHONE_LENGTH_BY_ISO2: Record<string, { min: number; max: number }> = {
  CZ: { min: 9, max: 9 },
  SK: { min: 9, max: 9 },
  UA: { min: 9, max: 9 },
  PL: { min: 9, max: 9 },
  HU: { min: 9, max: 9 },
  RO: { min: 9, max: 9 },
  DE: { min: 10, max: 11 },
  AT: { min: 10, max: 13 },
  CH: { min: 9, max: 9 },
  GB: { min: 10, max: 10 },
  FR: { min: 9, max: 9 },
  IT: { min: 9, max: 10 },
  ES: { min: 9, max: 9 },
  NL: { min: 9, max: 9 },
  BE: { min: 9, max: 9 },
  US: { min: 10, max: 10 },
  CA: { min: 10, max: 10 },
};

const DEFAULT_NATIONAL_PHONE_LENGTH = { min: 9, max: 15 };

export function getNationalPhoneLengthBounds(countrySelectValue: string): {
  min: number;
  max: number;
} {
  const row = findPhoneCountryByValue(countrySelectValue);
  if (!row) return DEFAULT_NATIONAL_PHONE_LENGTH;
  return NATIONAL_PHONE_LENGTH_BY_ISO2[row.iso2] ?? DEFAULT_NATIONAL_PHONE_LENGTH;
}

/** Max. počet znaků v poli včetně mezer (bloky po 3 číslicích). */
export function phoneDisplayMaxLength(maxDigits: number): number {
  if (maxDigits <= 0) return 0;
  return maxDigits + Math.floor((maxDigits - 1) / 3);
}

export function formatPhoneDisplay(text: string, maxDigits?: number): string {
  let cleaned = digitsOnlyPhone(text);
  if (maxDigits != null) cleaned = cleaned.slice(0, maxDigits);
  return cleaned.replace(/(\d{3})(?=\d)/g, '$1 ');
}

export function digitsOnlyPhone(value: string): string {
  return value.replace(/\D/g, '');
}

export function buildFullPhone(countryCode: string, localPhone: string): string {
  return `${normalizeDialCode(countryCode)}${digitsOnlyPhone(localPhone)}`;
}

export interface PhoneValidationResult {
  valid: boolean;
  errorKey?: 'signupPhoneRequired' | 'signupPhoneInvalid';
}

export type ValidatePhoneDigitsOptions = {
  countryCode?: string;
  minDigits?: number;
  maxDigits?: number;
};

/** Validace národní části — s předvolbou podle ISO2, jinak min 9 / max 15. */
export function validatePhoneDigits(
  value: string,
  options?: ValidatePhoneDigitsOptions | number
): PhoneValidationResult {
  let min = 9;
  let max = DEFAULT_NATIONAL_PHONE_LENGTH.max;

  if (typeof options === 'number') {
    min = options;
  } else if (options?.countryCode) {
    const bounds = getNationalPhoneLengthBounds(options.countryCode);
    min = bounds.min;
    max = bounds.max;
  } else {
    min = options?.minDigits ?? 9;
    max = options?.maxDigits ?? DEFAULT_NATIONAL_PHONE_LENGTH.max;
  }

  const digits = digitsOnlyPhone(value);
  if (digits.length === 0) {
    return { valid: false, errorKey: 'signupPhoneRequired' };
  }
  if (digits.length < min || digits.length > max) {
    return { valid: false, errorKey: 'signupPhoneInvalid' };
  }
  return { valid: true };
}

function normalizeLanguageKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** First grapheme from labels like `🇨🇿 +420` (same as phone prefix picker). */
export function extractCountryFlagEmoji(label: string): string {
  const trimmed = label.trim();
  const spaceIndex = trimmed.indexOf(' ');
  return spaceIndex === -1 ? trimmed : trimmed.slice(0, spaceIndex);
}

export function isoAlpha2ToFlagEmoji(iso2: string): string | null {
  const code = iso2.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  return String.fromCodePoint(...code.split('').map((char) => 0x1f1e6 + char.charCodeAt(0) - 65));
}

export function getCountryCodeFlagEmoji(countryCode: string): string | null {
  const row =
    findPhoneCountryByValue(countryCode) ??
    PHONE_COUNTRIES.find((entry) => entry.dialCode === normalizeDialCode(countryCode));
  if (!row) return null;
  return isoAlpha2ToFlagEmoji(row.iso2);
}

const ISO3_TO_DIAL_CODE = PHONE_COUNTRIES.reduce<Record<string, string>>((acc, row) => {
  acc[row.iso3.toLowerCase()] = row.dialCode;
  return acc;
}, {});

const LANGUAGE_TO_COUNTRY_CODE: Array<[string, string]> = [
  ['anglictina', '+44'],
  ['english', '+44'],
  ['nemcina', '+49'],
  ['german', '+49'],
  ['deutsch', '+49'],
  ['cestina', '+420'],
  ['czech', '+420'],
  ['slovencina', '+421'],
  ['slovak', '+421'],
  ['ukrajin', '+380'],
  ['ukrainian', '+380'],
  ['polstina', '+48'],
  ['polish', '+48'],
  ['rustina', '+7-RU'],
  ['russian', '+7-RU'],
  ['francouzstina', '+33'],
  ['french', '+33'],
  ['spanelsky', '+34'],
  ['spanish', '+34'],
  ['italstina', '+39-IT'],
  ['italian', '+39-IT'],
  ['portugal', '+351'],
  ['portuguese', '+351'],
  ['madarsky', '+36'],
  ['hungarian', '+36'],
  ['en', '+44'],
  ['de', '+49'],
  ['cs', '+420'],
  ['sk', '+421'],
  ['uk', '+380'],
  ['pl', '+48'],
  ['ru', '+7-RU'],
  ['fr', '+33'],
  ['es', '+34'],
  ['it', '+39-IT'],
  ['pt', '+351'],
  ['hu', '+36'],
];

export function getLanguageFlagEmoji(language: string): string | null {
  const trimmed = language.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('+')) {
    return getCountryCodeFlagEmoji(trimmed);
  }

  const normalized = normalizeLanguageKey(trimmed);
  if (!normalized) return null;

  if (normalized.length === 3 && ISO3_TO_DIAL_CODE[normalized]) {
    return getCountryCodeFlagEmoji(ISO3_TO_DIAL_CODE[normalized]);
  }

  const langTag = normalized.split(/[-_]/)[0];
  if (langTag && langTag !== normalized) {
    const fromTag = getLanguageFlagEmoji(langTag);
    if (fromTag) return fromTag;
  }

  const sorted = [...LANGUAGE_TO_COUNTRY_CODE].sort((a, b) => b[0].length - a[0].length);

  for (const [key, countryCode] of sorted) {
    if (normalized === key) return getCountryCodeFlagEmoji(countryCode);
  }

  for (const [key, countryCode] of sorted) {
    if (key.length >= 4 && normalized.includes(key)) {
      return getCountryCodeFlagEmoji(countryCode);
    }
  }

  for (const option of COUNTRY_CODE_OPTIONS) {
    if (normalizeLanguageKey(option.label) === normalized) {
      return extractCountryFlagEmoji(option.shortLabel ?? option.label);
    }
  }

  return null;
}
