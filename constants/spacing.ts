/** A single 4pt rhythm keeps every screen in the same cadence. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  '2xl': 28,
  pill: 999,
} as const;

/** Horizontal page gutter used by every tab screen. */
export const gutter = 20;

/** Height of the floating Liquid Glass tab bar. */
export const TAB_BAR_HEIGHT = 72;

/** Distance between the tab bar and the bottom edge (plus the safe inset). */
export const TAB_BAR_MARGIN = 6;

/** Lowest offset from the bottom edge, even on devices with no inset. */
export const TAB_BAR_MIN_INSET = 10;

/**
 * Gap kept between the last content of a page and the top of the tab bar.
 * Wide enough that a thumb reaching for a link near the bottom never lands
 * on the bar instead.
 */
export const TAB_BAR_GAP = 40;

/** Distance from the bottom edge to the bottom of the floating tab bar. */
export function tabBarOffset(bottomInset: number): number {
  return Math.max(bottomInset, TAB_BAR_MIN_INSET) + TAB_BAR_MARGIN;
}

/** Bottom room a tab page needs so its last section clears the tab bar. */
export function tabBarClearance(bottomInset: number, extra = 0): number {
  return TAB_BAR_HEIGHT + tabBarOffset(bottomInset) + TAB_BAR_GAP + extra;
}

/** Room above the floating tab bar so content is never hidden. */
export const tabBarSpace = TAB_BAR_HEIGHT + TAB_BAR_MIN_INSET + TAB_BAR_MARGIN + TAB_BAR_GAP;

/** Breath under the last element of a stack page with no bar of its own. */
export const SUB_SCREEN_TAIL = 32;

/**
 * Bottom room for a stack page: clears its floating action bar (back button
 * included) and still ends with air under the last card.
 */
export function stackPageClearance(
  bottomInset: number,
  barHeight = 0,
): number {
  return Math.max(bottomInset, TAB_BAR_MIN_INSET) + SUB_SCREEN_TAIL + barHeight;
}
