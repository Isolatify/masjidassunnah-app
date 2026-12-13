import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { PERMISSION_COPY, type PermissionState } from '@/hooks/usePermissions';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';

type PermissionCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  state: PermissionState;
  busy?: boolean;
  onAllow: () => void;
  onOpenSettings: () => void;
};

/**
 * One device permission, with its live state and the two actions that can
 * change it: ask the system, or open the phone's own settings.
 */
export function PermissionCard({
  icon: Icon,
  title,
  description,
  state,
  busy = false,
  onAllow,
  onOpenSettings,
}: PermissionCardProps) {
  const { colors } = useAppTheme();
  const copy = PERMISSION_COPY[state];
  const granted = state === 'granted';
  const unsupported = state === 'unsupported';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.head}>
        <View
          style={[
            styles.iconTile,
            {
              backgroundColor: granted ? colors.primarySoft : colors.goldSoft,
            },
          ]}
        >
          <Icon
            size={18}
            color={granted ? colors.primary : colors.gold}
            strokeWidth={1.9}
          />
        </View>
        <View style={styles.textBlock}>
          <AppText variant="bodyMedium" numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} style={styles.body}>
            {description}
          </AppText>
        </View>
      </View>

      <View
        style={[
          styles.stateRow,
          {
            backgroundColor: granted ? colors.primarySoft : colors.surfaceMuted,
          },
        ]}
      >
        <View
          style={[
            styles.stateDot,
            {
              backgroundColor: granted
                ? colors.primary
                : state === 'denied'
                  ? colors.danger
                  : colors.gold,
            },
          ]}
        />
        <AppText
          variant="caption"
          color={granted ? colors.primary : colors.textSecondary}
          numberOfLines={1}
          style={styles.stateLabel}
        >
          {copy.label}
        </AppText>
      </View>

      {!granted && !unsupported ? (
        <AppText variant="caption" color={colors.textMuted} style={styles.hint}>
          {copy.detail}
        </AppText>
      ) : null}

      {unsupported ? (
        <AppText variant="caption" color={colors.textMuted} style={styles.hint}>
          {copy.detail}
        </AppText>
      ) : null}

      {!granted && !unsupported ? (
        <View style={styles.actions}>
          {state === 'undetermined' ? (
            <Pressable
              onPress={onAllow}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={`Allow ${title.toLowerCase()}`}
              style={({ pressed }) => [
                styles.button,
                styles.primaryButton,
                pressed ? styles.pressed : null,
                busy ? styles.disabled : null,
              ]}
            >
              {busy ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <AppText variant="smallMedium" color="#FFFFFF" numberOfLines={1}>
                  Allow
                </AppText>
              )}
            </Pressable>
          ) : null}
          <Pressable
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="Open phone settings"
            style={({ pressed }) => [
              styles.button,
              { borderColor: colors.border, backgroundColor: colors.surface },
              pressed ? styles.pressed : null,
            ]}
          >
            <AppText variant="smallMedium" color={colors.primary} numberOfLines={1}>
              Open phone settings
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.base,
    gap: spacing.sm,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { flex: 1, gap: 3 },
  body: { lineHeight: 16 },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
  },
  stateDot: { width: 6, height: 6, borderRadius: 3 },
  stateLabel: { fontSize: 11, lineHeight: 14 },
  hint: { lineHeight: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 2 },
  button: {
    minHeight: 38,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#046B3E',
    borderColor: 'rgba(255,255,255,0.2)',
    minWidth: 92,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
});
