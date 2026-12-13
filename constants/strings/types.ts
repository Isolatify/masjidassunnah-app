import type { AppLanguage } from '@/types';

/**
 * Each screen keeps its own string table, in its own file, so a feature can be
 * translated without touching the shared dictionary. Every table must carry
 * all five languages.
 */
export type StringTable = Record<AppLanguage, Record<string, string>>;
