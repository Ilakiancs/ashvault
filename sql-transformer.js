/**
 * Metro transformer for .sql files.
 *
 * The drizzle-kit generated `src/db/migrations/migrations.js` imports
 * `0000_init.sql` directly, and drizzle's expo-sqlite migrator calls
 * `.split('--> statement-breakpoint')` on the imported value — so the import
 * must resolve to the SQL **as a string**.
 *
 * Neither of the obvious Metro settings does that:
 *   - `sourceExts` makes Babel parse the SQL as JavaScript (breaks on CREATE TABLE)
 *   - `assetExts` yields an asset object, so `.split` throws and drizzle reports
 *     "Failed to parse migration: 0000_init"
 *
 * So we hand Metro a real module that default-exports the file contents, and
 * delegate every other file type to Expo's default transformer.
 */
// Resolve Expo's own transformer rather than hardcoding a path — it lives under
// a nested node_modules, so a bare require() can resolve to the wrong copy.
const { getDefaultConfig } = require('expo/metro-config');

const upstreamTransformer = require(getDefaultConfig(__dirname).transformer.babelTransformerPath);

module.exports.transform = function transform({ src, filename, options }) {
  if (filename.endsWith('.sql')) {
    return upstreamTransformer.transform({
      src: `module.exports = ${JSON.stringify(src)};`,
      filename,
      options,
    });
  }

  return upstreamTransformer.transform({ src, filename, options });
};
