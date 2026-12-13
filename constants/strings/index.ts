import type { AppLanguage } from '@/types';
import { CONTENT_STRINGS } from './content';
import { EVENTS_STRINGS } from './events';
import { HOME_STRINGS } from './home';
import { PRAYER_STRINGS } from './prayer';
import { SETTINGS_STRINGS } from './settings';

const TABLES = [
  HOME_STRINGS,
  EVENTS_STRINGS,
  PRAYER_STRINGS,
  CONTENT_STRINGS,
  SETTINGS_STRINGS,
];

export const EXTRA_STRINGS: Record<AppLanguage, Record<string, string>> = {
  en: Object.assign({}, ...TABLES.map((table) => table.en)),
  ar: Object.assign({}, ...TABLES.map((table) => table.ar)),
  ur: Object.assign({}, ...TABLES.map((table) => table.ur)),
  bn: Object.assign({}, ...TABLES.map((table) => table.bn)),
  zh: Object.assign({}, ...TABLES.map((table) => table.zh)),
};
