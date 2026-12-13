import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gutter } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { Reveal } from './Reveal';

type SubScreenProps = {
  title: string;
  children: React.ReactNode;
};

/** Shared header and safe-area frame for stack screens. */
export function SubScreen({ title, children }: SubScreenProps) {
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
            paddingBottom: insets.bottom + 88,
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
    gap: 12,
    paddingBottom: 12,
  },
  titleWrap: { flex: 1 },
  title: { flexShrink: 1 },
  content: { paddingTop: 6 },
});
