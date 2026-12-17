import Constants from 'expo-constants';

import packageJson from '../package.json';

/** Marketing verze pro UI (profil, support) — `app.json` / nativní install / package.json. */
export function getAppMarketingVersionLabel(): string {
  return (
    Constants.expoConfig?.version?.trim() ||
    Constants.nativeApplicationVersion?.trim() ||
    packageJson.version?.trim() ||
    '—'
  );
}