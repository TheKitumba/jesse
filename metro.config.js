const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// The welcome book ships inside the app (assets/books) and is imported on first launch.
config.resolver.assetExts.push("epub");

module.exports = withNativeWind(config, { input: "./global.css", inlineRem: 16 });
