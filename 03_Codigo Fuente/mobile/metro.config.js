// Metro no sigue enlaces fuera de la carpeta del proyecto: se declara el SDK compartido (../sdk) a mano.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const sdk = path.resolve(__dirname, "../sdk");
const config = getDefaultConfig(__dirname);

config.watchFolders = [...(config.watchFolders || []), sdk];
config.resolver.extraNodeModules = { "@financeflow/sdk": sdk };

module.exports = config;
