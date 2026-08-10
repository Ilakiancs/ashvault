module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated 4 moved its Babel plugin into react-native-worklets. It must
      // stay LAST in the list — it rewrites function bodies into worklets and
      // expects to see the output of every other transform.
      'react-native-worklets/plugin',
    ],
  };
};
