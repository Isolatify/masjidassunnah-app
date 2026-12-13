const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Android 11+ hides other apps unless the manifest asks for them.
 * `Linking.canOpenURL` needs these queries before it can see the
 * Facebook, Instagram and YouTube apps. Otherwise every social tap
 * falls through to the website, even when the app is installed.
 */
const SOCIAL_SCHEMES = ['fb', 'instagram', 'youtube', 'vnd.youtube'];
const SOCIAL_PACKAGES = [
  'com.facebook.katana',
  'com.facebook.lite',
  'com.instagram.android',
  'com.google.android.youtube',
];

module.exports = function withSocialAppQueries(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    const queries = manifest.queries?.[0] ?? {};

    queries.intent = queries.intent ?? [];
    queries.package = queries.package ?? [];

    for (const scheme of SOCIAL_SCHEMES) {
      const declared = queries.intent.some((intent) =>
        (intent.data ?? []).some(
          (data) => data.$?.['android:scheme'] === scheme,
        ),
      );
      if (!declared) {
        queries.intent.push({
          action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
          data: [{ $: { 'android:scheme': scheme } }],
        });
      }
    }

    for (const name of SOCIAL_PACKAGES) {
      const declared = queries.package.some(
        (entry) => entry.$?.['android:name'] === name,
      );
      if (!declared) {
        queries.package.push({ $: { 'android:name': name } });
      }
    }

    // Android allows only one <queries> element. Keep the template's
    // https intent and extend that same element.
    manifest.queries = [queries];
    return config;
  });
};
