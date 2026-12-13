# Masjid As-Sunnah

Mobile app for Masjid As-Sunnah, Lakemba (Sydney). It shows the daily prayer
times, community events, a daily hadith, the Qibla direction and app settings.

Built with Expo (React Native) and TypeScript. One code base runs on iOS,
Android and the web.

## Screens

- **Home** — greeting, next prayer, daily hadith, quick links.
- **Prayer** — today's times, the current prayer, the monthly table.
- **Events** — the masjid's published programmes with register links.
- **Settings** — profile, appearance, notifications, prayer, silent-mosque mode
  and app information. Each row opens its own page.
- **Qibla** — compass and map bearing to the Kaaba.
- **Onboarding** — 8 steps shown once, followed by the splash screen.

## Requirements

- Node.js 20 or newer
- npm
- For local development builds: Android SDK, or macOS with Xcode for iOS
- For installable cloud builds: an Expo account and EAS CLI (`npm install -g eas-cli`)
- For an iOS device `.ipa`: Apple Developer signing credentials and a registered
  device (the `preview` profile uses internal/ad-hoc distribution)

## Start

```bash
npm install
npm start          # pick a platform in the terminal
npm run web        # http://localhost:8081
npm run android    # phone or emulator with Expo Go
npm run typecheck  # TypeScript check
```

## Build files

The `preview` profile creates an installable Android `.apk` and an internal iOS
`.ipa` using EAS Build (iOS requires Apple signing credentials and registered
devices):

```bash
npx eas login
npx eas build --platform android --profile preview
npx eas build --platform ios --profile preview
```

Download a completed build from the EAS build page or by its build ID with
`npx eas build:download --build-id <BUILD_ID>`. The `production` profile makes
an Android `.aab` for Google Play.

To build from GitHub, add an `EAS_TOKEN` repository secret under **Settings →
Secrets and variables → Actions**, then run **Actions → Build installable apps →
Run workflow**. The workflow uploads the `.apk`/`.ipa` as a downloadable artifact
for 14 days. EAS must already have Android signing set up; iOS also needs Apple
Developer signing credentials and registered devices for the internal profile.

Store notes: iOS bundle id and Android package are both
`com.masjidassunnah.app`. Change them before the first store upload if the
masjid uses another account.

## Web build

```bash
npx expo export --platform web     # output in dist/
```

On the web, the masjid APIs send no CORS headers, so the website deployment must
provide same-origin proxy routes for prayer times, events and hadith. The native
app uses the public API URLs directly.

## Data

| Data | Source |
| --- | --- |
| Prayer times | Masjidbox MCP `mcp.masjidbox.com/public` |
| Events | `masjidassunnah-admin.vercel.app/api/events/public` |
| Hadith | `randomhadith.com/api` (bundled authentic hadith as fallback) |

Times are calculated for the masjid's Sydney location. A cached copy and a
bundled fallback keep the app usable when the network is down.

Override the endpoints with `EXPO_PUBLIC_*` variables; see `.env.example`.

## Structure

```
app/                 Expo Router routes (tabs, settings pages, hadith, qibla)
components/          UI: glass surfaces, cards, widgets, onboarding, brand icons
providers/           Settings, theme and prayer state
services/            Prayer, event, hadith and notification data access
hooks/               Permissions, silent-mosque mode, refresh helpers
constants/           Config, prayer labels, strings
theme/               Colours, glass tokens, spacing
plugins/             Config plugins (iOS social app queries)
assets/images/       Logo, icons, splash art, photos
scripts/make-icons.py  Rebuilds the store icon, adaptive icon and favicon
```

## Notes

- Settings save as you change them. The bar shows "Saving…" and "Saved".
- Silent in Mosque detects when you are at the masjid and asks you to open the
  sound settings. True automatic muting needs a native module.
- Widgets are in-app previews on the Widgets page, not home-screen widgets.
- Notifications are local reminders. They work on a phone; the web preview
  cannot show them.
