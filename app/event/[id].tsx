import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  CalendarDays,
  CalendarX,
  Clock3,
  ExternalLink,
  Info,
  MapPin,
  MoonStar,
  Repeat,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EventImage } from '@/components/events/EventImage';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Glass } from '@/components/ui/Glass';
import { IconButton } from '@/components/ui/IconButton';
import { ImageViewer } from '@/components/ui/ImageViewer';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { SITE } from '@/constants/config';
import {
  gutter,
  radius,
  spacing,
  stackPageClearance,
} from '@/constants/spacing';
import { useEvents } from '@/hooks/useEvents';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { findEvent } from '@/services/eventService';
import {
  eventDisplayDate,
  eventTimeLabel,
  localizedRecurringLabel,
} from '@/utils/events';

/** Height of the floating action bar, used to keep the copy clear of it. */
const EVENT_BAR_HEIGHT = 88;

/** One audience word from the feed, in the chosen language. */
function audienceWord(
  word: string,
  t: (key: string) => string,
): string {
  const value = word.toLowerCase();
  if (value.includes('sister') || value === 'women' || value === 'female') {
    return t('events.audience.sisters');
  }
  if (value.includes('brother') || value === 'men' || value === 'male') {
    return t('events.audience.brothers');
  }
  if (value.includes('youth') || value.includes('teen')) {
    return t('events.audience.youth');
  }
  if (value.includes('child') || value.includes('kid')) {
    return t('events.audience.children');
  }
  if (value === 'all' || value.includes('everyone')) {
    return t('events.audience.everyone');
  }
  return word;
}

export default function EventDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const identifier = Array.isArray(params.id) ? params.id[0] : params.id;
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const language = settings.language;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const events = useEvents();
  const [photoOpen, setPhotoOpen] = useState(false);

  const event = useMemo(
    () => findEvent(events.events, identifier ?? ''),
    [events.events, identifier],
  );

  if (events.loading && !event) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <View style={[styles.floatingBack, { top: insets.top + 10 }]}>
          <IconButton
            icon={ArrowLeft}
            onPress={() => router.back()}
            accessibilityLabel={t('event.goBack')}
          />
        </View>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </View>
    );
  }

  if (!event) {
    return (
      <SubScreen title={t('event.title')}>
        <EmptyState
          icon={CalendarX}
          title={t('event.notFound.title')}
          message={events.error ?? t('event.notFound.body')}
          actionLabel={t('event.backToEvents')}
          onAction={() => router.replace('/events')}
        />
      </SubScreen>
    );
  }

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('event.linkError.title'), t('event.linkError.body'));
    }
  };

  const paragraphs = event.description
    ? event.description.split(/\n{2,}/).filter(Boolean)
    : [];

  const primaryAction = event.registerUrl
    ? {
        label: t('event.register'),
        url: event.registerUrl,
        icon: ExternalLink,
      }
    : {
        label: t('event.directions'),
        url: SITE.mapsUrl,
        icon: MapPin,
      };
  const recurringLabel = event.isRecurring
    ? localizedRecurringLabel(event.dates[0] ?? {
        startKey: event.nextDateKey,
        endKey: null,
        timeStart: null,
        timeEnd: null,
        afterPrayer: null,
        pattern: null,
        weekdays: null,
        display: null,
      }, language)
    : null;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          // Clears the floating action bar and its glass, with air under it.
          paddingBottom: stackPageClearance(insets.bottom, EVENT_BAR_HEIGHT),
        }}
      >
        <View style={styles.hero}>
          <Pressable
            onPress={() => setPhotoOpen(true)}
            disabled={!event.coverImage}
            accessibilityRole="imagebutton"
            accessibilityLabel={t('event.viewPhoto').replace(
              '{title}',
              event.title,
            )}
          >
            <EventImage
              uri={event.coverImage}
              height={300}
              category={event.category}
              title={event.title}
            />
          </Pressable>
          <LinearGradient
            colors={['rgba(4,20,12,0)', 'rgba(4,20,12,0.55)']}
            style={styles.scrim}
            pointerEvents="none"
          />
          <View style={[styles.floatingBack, { top: insets.top + 10 }]}>
            <IconButton
              icon={ArrowLeft}
              onPress={() => router.back()}
              accessibilityLabel={t('event.goBack')}
              tone="dark"
            />
          </View>
          <View
            style={[
              styles.imageCategory,
              {
                top: insets.top + 16,
                backgroundColor: event.audienceColor,
              },
            ]}
          >
            <AppText style={styles.imageCategoryText}>
              {t(
                event.audienceGroup === 'mixed'
                  ? 'events.audience.mixed'
                  : event.audienceGroup === 'youth'
                    ? 'events.audience.youth'
                    : event.audienceGroup === 'children'
                      ? 'events.audience.children'
                      : event.audienceGroup === 'sisters'
                        ? 'events.audience.sisters'
                        : 'events.audience.brothers',
              )}
            </AppText>
          </View>
        </View>

        <View style={styles.body}>
          <Reveal delay={60} offset={18}>
          <Card style={styles.titleCard} elevated>
            <View style={styles.titleRow}>
              <AppText variant="title" style={styles.title}>
                {event.title}
              </AppText>
              {event.isRecurring ? (
                <Repeat size={16} color={colors.textMuted} strokeWidth={1.8} />
              ) : null}
            </View>
            {recurringLabel ? (
              <AppText variant="caption" color={colors.textMuted}>
                {recurringLabel}
              </AppText>
            ) : null}

            {event.audience.length > 0 ? (
              <View style={styles.whoBlock}>
                <View style={styles.whoLabelRow}>
                  <Users size={14} color={colors.gold} strokeWidth={1.9} />
                  <AppText variant="label" color={colors.textMuted}>
                    {t('event.whoFor')}
                  </AppText>
                </View>
                <View style={styles.audienceRow}>
                  {event.audience.map((audience) => (
                    <View
                      key={audience}
                      style={[
                        styles.audiencePill,
                        { backgroundColor: event.audienceSoft },
                      ]}
                    >
                      <AppText
                        variant="caption"
                        color={event.audienceColor}
                        style={styles.audienceText}
                      >
                        {audienceWord(audience, t)}
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={[styles.rule, { backgroundColor: colors.border }]} />

            <View style={styles.detailList}>
              <DetailRow
                icon={CalendarDays}
                label={t('event.date')}
                value={eventDisplayDate(event, language)}
              />
              {eventTimeLabel(event, language) ? (
                <DetailRow
                  icon={Clock3}
                  label={t('event.time')}
                  value={eventTimeLabel(event, language) ?? ''}
                />
              ) : null}
              {event.location ? (
                <DetailRow
                  icon={MapPin}
                  label={t('event.location')}
                  value={event.location}
                />
              ) : null}
              {event.cost ? (
                <DetailRow icon={Info} label={t('event.cost')} value={event.cost} />
              ) : null}
            </View>
          </Card>

          </Reveal>

          {paragraphs.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="heading" style={styles.sectionTitle}>
                {t('event.about')}
              </AppText>
              {paragraphs.map((paragraph, index) => (
                <AppText
                  key={index}
                  variant="body"
                  color={colors.textSecondary}
                  style={styles.paragraph}
                >
                  {paragraph}
                </AppText>
              ))}
            </View>
          ) : null}

          {event.persons.length > 0 ? (
            <View style={styles.section}>
              <AppText variant="heading" style={styles.sectionTitle}>
                {t('event.speakers')}
              </AppText>
              <Card padded={false}>
                {event.persons.map((person, index) => (
                  <View key={`${person.name}-${index}`}>
                    <View style={styles.personRow}>
                      <View
                        style={[
                          styles.personIcon,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <Users size={15} color={colors.primary} strokeWidth={1.9} />
                      </View>
                      <View style={styles.personText}>
                        <AppText variant="smallMedium">{person.name}</AppText>
                        {person.role ? (
                          <AppText variant="caption" color={colors.textMuted}>
                            {person.role}
                          </AppText>
                        ) : null}
                      </View>
                    </View>
                    {index < event.persons.length - 1 ? (
                      <View
                        style={[
                          styles.rule,
                          { backgroundColor: colors.border, marginLeft: 56 },
                        ]}
                      />
                    ) : null}
                  </View>
                ))}
              </Card>
            </View>
          ) : null}

          <Card style={styles.visitCard}>
            <View style={styles.visitHeader}>
              <View
                style={[styles.visitIcon, { backgroundColor: colors.primarySoft }]}
              >
                <MoonStar size={17} color={colors.primary} strokeWidth={1.9} />
              </View>
              <View style={styles.visitText}>
                <AppText variant="smallMedium">{SITE.name}</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {SITE.addressShort}
                </AppText>
              </View>
            </View>
            <Button
              label={t('event.directions')}
              onPress={() => openLink(SITE.mapsUrl)}
              variant="secondary"
              icon={MapPin}
              style={styles.visitButton}
            />
          </Card>
        </View>
      </ScrollView>

      <View
        pointerEvents="box-none"
        style={[
          styles.actionBar,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <Glass radius={32} variant="strong" style={styles.actionGlass}>
          <View style={styles.actionRow}>
            <Button
              label={primaryAction.label}
              onPress={() => openLink(primaryAction.url)}
              icon={primaryAction.icon}
              style={styles.actionButton}
            />
            {event.registerUrl ? (
              <Button
                label={t('event.directionsShort')}
                onPress={() => openLink(SITE.mapsUrl)}
                icon={MapPin}
                variant="secondary"
                style={styles.secondaryAction}
              />
            ) : null}
          </View>
        </Glass>
      </View>

      <ImageViewer
        visible={photoOpen}
        uri={event.coverImage}
        title={event.title}
        onClose={() => setPhotoOpen(false)}
      />
    </View>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.detailRow}>
      <Icon size={16} color={colors.gold} strokeWidth={1.9} />
      <View style={styles.detailText}>
        <AppText variant="caption" color={colors.textMuted}>
          {label}
        </AppText>
        <AppText variant="smallMedium">{value}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 300 },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
  floatingBack: { position: 'absolute', left: gutter, zIndex: 2 },
  imageCategory: {
    position: 'absolute',
    right: gutter,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.5)',
    zIndex: 2,
    shadowColor: '#04180E',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  imageCategoryText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  body: { paddingHorizontal: gutter, marginTop: -30 },
  titleCard: { padding: spacing.lg, gap: spacing.xs },
  titleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  title: { flex: 1 },
  whoBlock: { gap: spacing.sm, marginTop: spacing.md },
  whoLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  audienceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  audiencePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  audienceText: { fontSize: 11.5, lineHeight: 16, fontFamily: 'Poppins_500Medium' },
  rule: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.md,
  },
  detailList: { gap: spacing.md },
  detailRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  detailText: { flex: 1, gap: 1 },
  section: { marginTop: spacing.xl },
  sectionTitle: { marginBottom: spacing.sm },
  paragraph: { marginBottom: spacing.md },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
  },
  personIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personText: { flex: 1, gap: 1 },
  visitCard: { marginTop: spacing.xl, gap: spacing.md },
  visitHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  visitIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitText: { flex: 1, gap: 2 },
  visitButton: { minHeight: 44 },
  actionBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: gutter,
  },
  actionGlass: { padding: 6 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionButton: { minHeight: 52, flex: 1 },
  secondaryAction: { minHeight: 52, paddingHorizontal: 16 },
});
