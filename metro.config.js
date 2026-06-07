const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");
const path = require("path");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const nativewindConfig = withNativewind(config, {
  inlineVariables: false,
  globalClassNamePolyfill: false,
});

// Replace the CSS transformer with a wrapper that returns empty modules for
// CSS files inside node_modules. Without this, Metro tries to compile web-only
// CSS syntax from packages like expo-router and crashes on native with a 500 error.
nativewindConfig.transformerPath = path.resolve(__dirname, "css-transformer.js");

module.exports = nativewindConfig;
