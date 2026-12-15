/* eslint-env node */
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Keep non-default asset extensions we use.
config.resolver = {
  ...config.resolver,
  assetExts: [...config.resolver.assetExts, 'avif'],
  unstable_enablePackageExports: true,
};

config.transformer = {
  ...config.transformer,
  unstable_allowRequireContext: true,
};

module.exports = config;
