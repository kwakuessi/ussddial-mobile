// Custom Metro CSS transformer wrapper.
// Intercepts CSS files from node_modules and returns an empty module instead
// of passing them through the NativeWind/react-native-css compiler, which
// cannot handle web-only CSS syntax found in packages like expo-router.

const metroIdx = require.resolve("react-native-css/metro");
const metroDir = metroIdx.replace(/index\.js$/, "");
const upstreamTransformer = require(metroDir + "metro-transformer.js");

const { unstable_transformerPath } = require("@expo/metro-config");
const worker = require(unstable_transformerPath);

module.exports.transform = async function transform(
  config,
  projectRoot,
  filePath,
  data,
  options
) {
  if (filePath.includes("node_modules") && /\.css$/.test(filePath)) {
    const empty = Buffer.from("module.exports = {};");
    return worker.transform(config, projectRoot, filePath + ".js", empty, options);
  }
  return upstreamTransformer.transform(config, projectRoot, filePath, data, options);
};
