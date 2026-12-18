import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  gutter,
  spacing,
  stackPageClearance,
} from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { Reveal } from './Reveal';

type SubScreenProps = {
  title: string;
  children: React.ReactNode;
  /**
   * Height of a floating action bar pinned to the bottom of the page, so the
   * last card never hides under it.
   */
  bottomBarHeight?: number;
};

/**
 * Shared header and safe-area frame for stack screens. The header takes the
 * status bar inset; the content keeps a clear band under the last card so no
 * page ends flush against the edge or under a floating button.
 */
export function SubScreen({ title, children, bottomBarHeight = 0 }: SubScreenProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 10, paddingHorizontal: gutter },
        ]}
      >
        <IconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        />
        <Reveal delay={40} offset={10} style={styles.titleWrap}>
          <AppText variant="heading" style={styles.title} numberOfLines={1}>
            {title}
          </AppText>
        </Reveal>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: gutter,
            paddingBottom: stackPageClearance(insets.bottom, bottomBarHeight),
          },
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.sm + 2,
  },
  titleWrap: { flex: 1 },
  title: { flexShrink: 1 },
  content: { paddingTop: spacing.xs + 2 },
});
