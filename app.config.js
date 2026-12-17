const fs = require('fs');
const path = require('path');

function loadEnvFile(filename) {
  const filePath = path.join(__dirname, filename);
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] == null || process.env[key] === '') {
      process.env[key] = value;
    }
  }
}

loadEnvFile('.env');
loadEnvFile('.env.local');

/**
 * Dynamická konfigurace Expo – doplní Google Maps API klíč pro Android (react-native-maps).
 * Bez něj MapView na Androidu často spadne při startu.
 *
 * Lokálně: v kořeni projektu vytvoř `.env` s řádkem
 *   GOOGLE_MAPS_ANDROID_API_KEY=tvůj_klíč
 * (v Google Cloud Console: Maps SDK for Android zapnuté, klíč může být omezený na balíček com.realbarber.client)
 *
 * EAS build: `eas env:create --name GOOGLE_MAPS_ANDROID_API_KEY --value ...` (production)
 */
module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY ?? '';
  const isEasProductionBuild = process.env.EAS_BUILD === 'true';
  if (isEasProductionBuild && !apiKey) {
    console.warn(
      '[expo] GOOGLE_MAPS_ANDROID_API_KEY není nastavený — MapView na Androidu pravděpodobně spadne. Nastav secret v EAS nebo proměnnou v eas.json → env.'
    );
  }
  const plugins = [...(config.plugins ?? [])];
  const hasMapsPlugin = plugins.some(
    (p) => p === 'react-native-maps' || (Array.isArray(p) && p[0] === 'react-native-maps')
  );
  if (!hasMapsPlugin) {
    plugins.push([
      'react-native-maps',
      {
        androidGoogleMapsApiKey: apiKey,
      },
    ]);
  }

  return {
    ...config,
    plugins,
    extra: {
      ...config.extra,
      router: {
        ...config.extra?.router,
        // Dev reload (Metro R) can restore web-origin paths as 404; production keeps Universal Links origin.
        origin: isEasProductionBuild ? 'https://realbarber.cz' : false,
      },
    },
    android: {
      ...config.android,
      config: {
        ...config.android?.config,
        googleMaps: {
          apiKey,
        },
      },
    },
  };
};
