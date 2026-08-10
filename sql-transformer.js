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

/**
 * Expo's transformer is resolved lazily, on the first transform call.
 *
 * Resolving it at module scope would mean calling `getDefaultConfig()` while
 * Metro is still loading its own config, which leaves the upstream transformer
 * half-initialised and fails with
 * "Cannot read properties of undefined (reading 'transformFile')".
 */
let upstream;

function getUpstream() {
  if (!upstream) {
    // @expo/metro-config lives under expo's own node_modules, so it is resolved
    // relative to the `expo` package rather than from this file.
    upstream = require(
      require.resolve('@expo/metro-config/build/babel-transformer', {
        paths: [require.resolve('expo/package.json')],
      }),
    );
  }
  return upstream;
}

module.exports.transform = function transform({ src, filename, options }) {
  if (filename.endsWith('.sql')) {
    return getUpstream().transform({
      src: `module.exports = ${JSON.stringify(src)};`,
      filename,
      options,
    });
  }

  return getUpstream().transform({ src, filename, options });
};
