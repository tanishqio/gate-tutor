// Metro turns our TypeScript into code the phone can run.
// By default it saves its working files in the system temp folder.
// Keeping them inside the project stops them filling up the system drive.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { FileStore } = require('metro-cache');

const config = getDefaultConfig(__dirname);
const cacheFolder = path.join(__dirname, 'node_modules', '.cache');

config.cacheStores = [new FileStore({ root: path.join(cacheFolder, 'metro') })];
config.fileMapCacheDirectory = path.join(cacheFolder, 'metro-file-map');

// Secret keys are kept in a file outside this project. SECRETS_FILE, set in .env.local, says where.
// They are loaded only into this server process and never go into the app.
if (process.env.SECRETS_FILE) process.loadEnvFile(process.env.SECRETS_FILE);

module.exports = config;
