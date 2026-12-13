import { Image } from 'expo-image';
import { Globe, Mail, MapPin, MoonStar, Phone } from 'lucide-react-native';
import { useEffect } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SettingRow } from '@/components/settings/SettingRow';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { SubScreen } from '@/components/ui/SubScreen';
import { APP, SITE } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { useSettings } from '@/providers/SettingsProvider';

export default function AboutScreen() {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const reduceMotion = useReducedMotion();
  const zoom = useSharedValue(1);

  // A slow breath on the photo, so the page feels alive without motion noise.
  useEffect(() => {
    if (reduceMotion) {
      zoom.value = 1;
      return;
    }
    zoom.value = withRepeat(
      withTiming(1.06, { duration: 9000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [reduceMotion, zoom]);

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ scale: zoom.value }],
  }));

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('about.error.title'), t('about.error.message'));
    }
  };

  return (
    <SubScreen title={t('about.title')}>
      <Reveal offset={20}>
        <View style={styles.heroClip}>
          <Animated.View style={heroStyle}>
            <Image
              source={require('@/assets/images/masjid-interior.jpg')}
              style={[styles.hero, { backgroundColor: colors.surfaceMuted }]}
              contentFit="cover"
              transition={200}
              accessibilityLabel={t('about.imageA11y')}
            />
          </Animated.View>
        </View>
      </Reveal>

      <Reveal delay={70} style={styles.intro}>
        <AppText variant="label" color={colors.primary}>
          {t('about.eyebrow')}
        </AppText>
        <AppText variant="title" style={styles.title}>
          Masjid As-Sunnah
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={styles.body}>
          {t('about.intro')}
        </AppText>
      </Reveal>

      <Reveal delay={120} style={styles.card}>
        <Card padded={false}>
          <SettingRow
            icon={MapPin}
            title={t('about.visit')}
            description={SITE.address}
            onPress={() => openLink(SITE.mapsUrl)}
          />
          <View style={[styles.rule, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={Phone}
            title={t('about.call')}
            description={SITE.phone}
            onPress={() => openLink(SITE.phoneHref)}
          />
          <View style={[styles.rule, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={Mail}
            title={t('about.email')}
            description={SITE.email}
            onPress={() => openLink(SITE.emailHref)}
          />
          <View style={[styles.rule, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={Globe}
            title={t('about.website')}
            description="masjidassunnah.vercel.app"
            onPress={() => openLink(SITE.website)}
          />
        </Card>
      </Reveal>

      <Reveal delay={170} style={styles.section}>
        <AppText variant="heading" style={styles.sectionTitle}>
          {t('about.jummah')}
        </AppText>
        <Card tone="goldSoft" style={styles.jummahCard}>
          <View style={styles.jummahRow}>
            <View style={[styles.jummahIcon, { backgroundColor: colors.surface }]}>
              <MoonStar size={18} color={colors.gold} strokeWidth={1.9} />
            </View>
            <View style={styles.jummahText}>
              <AppText variant="smallMedium">{t('about.khutbah')}</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {t('about.jummahHint')}
              </AppText>
            </View>
          </View>
        </Card>
      </Reveal>

      <Reveal delay={210} style={styles.section}>
        <AppText variant="heading" style={styles.sectionTitle}>
          {t('about.connect')}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} style={styles.socialHint}>
          {t('about.socialHint')}
        </AppText>
        <SocialLinks />
      </Reveal>

      <Reveal delay={250} style={styles.footer}>
        <AppText variant="caption" color={colors.textMuted}>
          {SITE.name} · {t('about.version')} {APP.version}
        </AppText>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  heroClip: {
    width: '100%',
    height: 210,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  hero: {
    width: '100%',
    height: 210,
  },
  intro: { marginTop: spacing.xl, gap: 4 },
  title: { marginTop: 2 },
  body: { marginTop: spacing.sm },
  card: { marginTop: spacing.xl },
  rule: { height: StyleSheet.hairlineWidth, marginLeft: spacing['4xl'] + spacing.md },
  section: { marginTop: spacing.xl },
  sectionTitle: { marginBottom: spacing.sm },
  socialHint: { marginTop: -2, marginBottom: 2 },
  jummahCard: { padding: spacing.base },
  jummahRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  jummahIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jummahText: { flex: 1, gap: 2 },
  footer: { alignItems: 'center', marginTop: spacing['2xl'] },
});
