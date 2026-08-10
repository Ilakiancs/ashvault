const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// The drizzle-kit generated migrations.js imports 0000_init.sql directly, and
// drizzle's migrator calls .split() on it — so it must resolve to a STRING.
// sql-transformer.js turns .sql into a string module; `sourceExts` (not
// `assetExts`) is what routes the file through a transformer at all.
// See docs/03-architecture.md §Metro and .sql files.
config.transformer.babelTransformerPath = require.resolve('./sql-transformer.js');
config.resolver.sourceExts.push('sql');

module.exports = config;
