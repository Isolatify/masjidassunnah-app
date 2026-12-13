import {
  CalendarDays,
  Clock3,
  ExternalLink,
  MapPin,
  Repeat,
  type LucideIcon,
} from 'lucide-react-native';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { PressableScale } from '../ui/PressableScale';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { MasjidEvent } from '@/types';
import {
  eventAudienceLabel,
  eventDisplayDate,
  eventTimeLabel,
} from '@/utils/events';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { EventImage } from './EventImage';

type EventCardProps = {
  event: MasjidEvent;
  onPress: () => void;
  compact?: boolean;
};

/**
 * Every card shows View. Register appears only when the masjid published a
 * registration link for that event.
 */
export function EventCard({ event, onPress, compact = false }: EventCardProps) {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const language = settings.language;
  const dateLabel = eventDisplayDate(event, language);
  const timeLabel = eventTimeLabel(event, language);

  const register = async () => {
    if (!event.registerUrl) return;
    try {
      await Linking.openURL(event.registerUrl);
    } catch {
      Alert.alert(
        t('events.registerError.title'),
        t('events.registerError.body'),
      );
    }
  };

  return (
    // The card is a plain surface: View and Register are the two actions, so
    // there is no third invisible tap target (and no nested buttons).
    <View style={styles.wrap}>
      <Card padded={false}>
        <View>
          <EventImage
            uri={event.coverImage}
            height={compact ? 148 : 176}
            category={event.category}
            title={event.title}
          />
          <View
            style={[
              styles.categoryPill,
              {
                backgroundColor: event.audienceColor,
                borderColor: 'rgba(255,255,255,0.45)',
              },
            ]}
          >
            <AppText style={styles.categoryText}>
              {eventAudienceLabel(event, language)}
            </AppText>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText variant="subheading" style={styles.title} numberOfLines={2}>
              {event.title}
            </AppText>
            {event.isRecurring ? (
              <Repeat size={14} color={colors.textMuted} strokeWidth={1.8} />
            ) : null}
          </View>

          {event.summary ? (
            <AppText
              variant="small"
              color={colors.textSecondary}
              numberOfLines={2}
              style={styles.summary}
            >
              {event.summary}
            </AppText>
          ) : null}

          <View style={styles.metaRow}>
            <Meta icon={CalendarDays} text={dateLabel} />
            {timeLabel ? <Meta icon={Clock3} text={timeLabel} /> : null}
          </View>

          {event.location ? (
            <Meta icon={MapPin} text={event.location} numberOfLines={1} />
          ) : null}

          <View style={styles.actions}>
            <PressableScale
              onPress={onPress}
              scaleTo={0.95}
              accessibilityRole="button"
              accessibilityLabel={t('events.viewA11y').replace(
                '{title}',
                event.title,
              )}
              style={[
                styles.action,
                {
                  borderColor: colors.primaryBorder,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <AppText variant="smallMedium" color={colors.primary} numberOfLines={1}>
                {t('action.view')}
              </AppText>
            </PressableScale>

            {event.registerUrl ? (
              <PressableScale
                onPress={register}
                scaleTo={0.95}
                accessibilityRole="link"
                accessibilityLabel={t('events.registerA11y').replace(
                  '{title}',
                  event.title,
                )}
                style={[styles.action, styles.register]}
              >
                <ExternalLink size={13} color="#FFFFFF" strokeWidth={2.1} />
                <AppText variant="smallMedium" color="#FFFFFF" numberOfLines={1}>
                  {t('action.register')}
                </AppText>
              </PressableScale>
            ) : null}
          </View>
        </View>
      </Card>
    </View>
  );
}

function Meta({
  icon: Icon,
  text,
  numberOfLines,
}: {
  icon: LucideIcon;
  text: string;
  numberOfLines?: number;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.meta}>
      <Icon size={13} color={colors.gold} strokeWidth={1.9} />
      <AppText
        variant="caption"
        color={colors.textSecondary}
        numberOfLines={numberOfLines}
        style={styles.metaText}
      >
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.xl },
  pressed: { opacity: 0.9 },
  categoryPill: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.sm + 3,
    paddingVertical: 5,
    borderRadius: radius.pill,
    shadowColor: '#04180E',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  categoryText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  body: {
    padding: spacing.base,
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: { flex: 1 },
  summary: { marginTop: -2 },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.base,
    rowGap: spacing.xs,
    marginTop: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
  },
  metaText: { flexShrink: 1 },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  register: {
    flex: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: '#046B3E',
  },
  actionPressed: { opacity: 0.7 },
});
