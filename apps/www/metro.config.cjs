const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const library = path.resolve(__dirname, "../../dist");
config.watchFolders.push(library);

config.resolver.resolveRequest = (context, name, platform) => {
  if (name === "cmdk-rnbase") {
    return context.resolveRequest(context, path.join(library, "index.js"), platform);
  }
  if (context.originModulePath.startsWith(library + path.sep) && !name.startsWith(".")) {
    // Resolve the library's peers from this app, including during static rendering.
    return context.resolveRequest({ ...context, originModulePath: __filename }, name, platform);
  }
  return context.resolveRequest(context, name, platform);
};

module.exports = config;
