import { CalendarDays } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useEvents } from '@/hooks/useEvents';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Skeleton } from '../ui/Skeleton';
import { WIDGET_ROW, WidgetFrame, type WidgetProps } from './WidgetFrame';

/** The next published events, from the masjid feed. */
export function EventsWidget({ rows, compact }: WidgetProps) {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const router = useRouter();
  const events = useEvents();

  const height = rows * WIDGET_ROW;
  const upcoming = events.events.filter(
    (event) => event.category !== 'announcement',
  );
  const count = rows <= 2 ? 1 : rows <= 4 ? 2 : 3;
  const visible = upcoming.slice(0, count);

  return (
    <WidgetFrame
      title={t('widget.events')}
      icon={CalendarDays}
      height={height}
      compact={compact}
      right={
        visible.length > 0 && !compact ? (
          <Pressable
            onPress={() => router.push('/events')}
            accessibilityRole="button"
            accessibilityLabel="See all events"
            hitSlop={8}
          >
            <AppText variant="caption" color={colors.primary}>
              See all
            </AppText>
          </Pressable>
        ) : null
      }
    >
      {events.loading && visible.length === 0 ? (
        <View style={styles.loading}>
          <Skeleton width="84%" height={12} />
          <Skeleton width="58%" height={10} />
        </View>
      ) : visible.length === 0 ? (
        <AppText variant="caption" color={colors.textMuted} numberOfLines={3}>
          {events.error ?? 'No upcoming events published yet.'}
        </AppText>
      ) : (
        <View style={styles.list}>
          {visible.map((event) => (
            <Pressable
              key={event.id}
              onPress={() => router.push(`/event/${event.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${event.title}, ${event.displayDate}`}
              style={({ pressed }) => [
                styles.item,
                pressed ? { opacity: 0.7 } : null,
              ]}
            >
              <View
                style={[
                  styles.accent,
                  { backgroundColor: event.audienceColor },
                ]}
              />
              <View style={styles.itemText}>
                <AppText
                  variant="caption"
                  color={colors.gold}
                  numberOfLines={1}
                >
                  {event.displayDate}
                </AppText>
                <AppText
                  variant="smallMedium"
                  numberOfLines={rows >= 3 ? 2 : 1}
                  style={styles.title}
                >
                  {event.title}
                </AppText>
                {rows >= 4 && event.timeLabel ? (
                  <AppText
                    variant="caption"
                    color={colors.textMuted}
                    numberOfLines={1}
                  >
                    {event.timeLabel}
                  </AppText>
                ) : null}
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </WidgetFrame>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 8, paddingTop: 2 },
  list: { gap: 8, flex: 1 },
  item: { flexDirection: 'row', gap: 8, flexShrink: 1 },
  accent: { width: 2.5, borderRadius: 2, marginTop: 2, marginBottom: 2 },
  itemText: { flex: 1, gap: 0, minWidth: 0 },
  title: { letterSpacing: -0.2 },
});
