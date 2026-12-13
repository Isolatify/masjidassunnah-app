import AsyncStorage from '@react-native-async-storage/async-storage';
import { HADITH_API_URL, HADITH_CACHE_KEY } from '@/constants/config';
import type { Hadith } from '@/types';
import { sydneyDateKey } from '@/utils/time';
import { fetchJson } from './http';

/**
 * Daily hadith. The API returns a random authentic narration; the app pins one
 * per Sydney day so the home card and the daily notification always show the
 * same text. A small offline set keeps the card useful without a connection.
 */
const OFFLINE: Omit<Hadith, 'dateKey'>[] = [
  {
    id: 'offline-1',
    text: 'The most beloved deeds to Allah are those done consistently, even if they are small.',
    arabic: 'أحب الأعمال إلى الله أدومها وإن قل',
    book: 'Sahih al-Bukhari',
    reference: 'Bukhari 6464',
    grade: 'Sahih',
  },
  {
    id: 'offline-2',
    text: 'Actions are judged by intentions, and every person will have what they intended.',
    arabic: 'إنما الأعمال بالنيات',
    book: 'Sahih al-Bukhari',
    reference: 'Bukhari 1',
    grade: 'Sahih',
  },
  {
    id: 'offline-3',
    text: 'None of you truly believes until he loves for his brother what he loves for himself.',
    arabic: 'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه',
    book: 'Sahih al-Bukhari',
    reference: 'Bukhari 13',
    grade: 'Sahih',
  },
  {
    id: 'offline-4',
    text: 'Whoever believes in Allah and the Last Day should speak good or remain silent.',
    arabic: 'من كان يؤمن بالله واليوم الآخر فليقل خيرا أو ليصمت',
    book: 'Sahih al-Bukhari',
    reference: 'Bukhari 6018',
    grade: 'Sahih',
  },
  {
    id: 'offline-5',
    text: 'Allah is gentle and loves gentleness in all matters.',
    arabic: 'إن الله رفيق يحب الرفق في الأمر كله',
    book: 'Sahih al-Bukhari',
    reference: 'Bukhari 6927',
    grade: 'Sahih',
  },
];

type ApiHadith = {
  id?: number;
  book?: string;
  chapter_name_en?: string;
  hadith_no?: string;
  text_en?: string;
  text_ar?: string;
  grade?: string | null;
};

type Stored = { dateKey: string; hadith: Hadith };

let memory: Stored | null = null;
/** Failed requests wait before retrying, so the home card never spams. */
let lastAttempt = 0;
const RETRY_MS = 30 * 60_000;

function normalizeTime(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

function normalize(raw: ApiHadith, dateKey: string): Hadith | null {
  const text = normalizeTime(raw.text_en).trim();
  if (!text) return null;
  const book = normalizeTime(raw.book).trim() || 'Sahih al-Bukhari';
  const number = normalizeTime(raw.hadith_no).trim() || normalizeTime(raw.id);
  return {
    id: `${book}-${number}`,
    text,
    arabic: raw.text_ar ? normalizeTime(raw.text_ar).trim() : null,
    book,
    reference: number ? `${book.split(' ').slice(-1)[0]} ${number}` : book,
    grade: raw.grade ? normalizeTime(raw.grade).trim() : null,
    dateKey,
  };
}

function offline(dateKey: string): Hadith {
  const index =
    Number(dateKey.replace(/-/g, '')) % OFFLINE.length;
  return { ...OFFLINE[index], dateKey };
}

async function readCache(): Promise<Stored | null> {
  if (memory) return memory;
  try {
    const raw = await AsyncStorage.getItem(HADITH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    if (!parsed?.hadith?.text || !parsed.dateKey) return null;
    memory = parsed;
    return parsed;
  } catch {
    return null;
  }
}

/** The hadith for a given Sydney day. Cached, never empty. */
export async function getDailyHadith(
  dateKey: string = sydneyDateKey(),
): Promise<Hadith> {
  const cached = await readCache();
  if (cached?.dateKey === dateKey) return cached.hadith;
  if (cached && Date.now() - lastAttempt < RETRY_MS) {
    return { ...cached.hadith, dateKey };
  }

  // A non-today pick still needs a daily hadith; the API has no date filter,
  // so keep the pinned text for the requested day when one exists.
  lastAttempt = Date.now();
  try {
    const payload = (await fetchJson(HADITH_API_URL, 10_000)) as ApiHadith;
    const hadith = normalize(payload ?? {}, dateKey);
    if (hadith) {
      memory = { dateKey, hadith };
      await AsyncStorage.setItem(
        HADITH_CACHE_KEY,
        JSON.stringify(memory),
      ).catch(() => undefined);
      return hadith;
    }
  } catch {
    // Offline: keep the last known hadith, then the bundled set.
  }

  if (cached?.hadith) return { ...cached.hadith, dateKey };
  return offline(dateKey);
}

/** Synchronous snapshot for notification bodies. */
export function getCachedHadith(): Hadith | null {
  return memory?.hadith ?? null;
}

/** Warms the cache at launch so the first home render has text. */
export async function primeDailyHadith(): Promise<Hadith> {
  return getDailyHadith();
}
