import { Linking, Platform, StyleSheet, View } from 'react-native';
import { SITE } from '@/constants/config';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import {
  FacebookIcon,
  InstagramIcon,
  YouTubeIcon,
} from './BrandIcons';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

const YOUTUBE_APP_URL =
  Platform.OS === 'android'
    ? 'vnd.youtube://www.youtube.com/@MasjidAsSunnahLakemba'
    : 'youtube://www.youtube.com/@MasjidAsSunnahLakemba';

const SOCIALS = [
  {
    label: 'Facebook',
    Icon: FacebookIcon,
    app: 'fb://facewebmodal/f?href=https://www.facebook.com/masjidassunnahlakemba/',
    web: SITE.socials.facebook,
  },
  {
    label: 'Instagram',
    Icon: InstagramIcon,
    app: 'instagram://user?username=masjid.as.sunnah',
    web: SITE.socials.instagram,
  },
  {
    label: 'YouTube',
    Icon: YouTubeIcon,
    app: YOUTUBE_APP_URL,
    web: SITE.socials.youtube,
  },
];

/**
 * Opens the native app when it is installed; otherwise the masjid's public
 * page. On web the public page always opens.
 */
async function openSocial(appUrl: string, webUrl: string): Promise<void> {
  // `canOpenURL` on web accepts custom schemes, so go straight to the page.
  if (Platform.OS === 'web') {
    await Linking.openURL(webUrl);
    return;
  }
  try {
    const supported = await Linking.canOpenURL(appUrl);
    if (supported) {
      await Linking.openURL(appUrl);
      return;
    }
  } catch {
    // Try the website below.
  }
  await Linking.openURL(webUrl);
}

export function SocialLinks() {
  const { colors } = useAppTheme();

  return (
    <Glass radius={22} variant="regular" style={styles.card}>
      <View style={styles.row}>
        {SOCIALS.map((social, index) => {
          const Icon = social.Icon;
          return (
            <PressableScale
              key={social.label}
              onPress={() =>
                openSocial(social.app, social.web).catch(() => undefined)
              }
              accessibilityRole="link"
              accessibilityLabel={`Open Masjid As-Sunnah on ${social.label}`}
              style={[
                styles.item,
                index < SOCIALS.length - 1
                  ? {
                      borderRightColor: colors.border,
                      borderRightWidth: StyleSheet.hairlineWidth,
                    }
                  : null,
              ]}
            >
              <View style={styles.iconWrap}>
                <Icon size={26} />
              </View>
              <AppText variant="caption" color={colors.textSecondary}>
                {social.label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
    paddingVertical: 14,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
