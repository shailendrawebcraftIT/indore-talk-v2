module.exports = {
  presets: ['module:@react-native/babel-preset'],
   plugins: ['react-native-reanimated/plugin'],
   plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@assets': './src/assets',
          '@components': './src/components',
          '@utils': './src/utils',
          '@screens': './src/screens',
          '@constants': './src/constants',
          '@navigation': './src/navigation',
          '@features': './src/features',

        },
      },
    ],
  ],
};
