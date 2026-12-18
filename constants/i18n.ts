import type { AppLanguage } from '@/types';
import { SETTINGS_STRINGS } from './i18n.settings';
import { EXTRA_STRINGS } from './strings';

/**
 * The five languages offered in the app. Navigation, Settings and the language
 * picker are translated here and in `i18n.settings.ts`; Arabic and Urdu are
 * written right-to-left.
 */
export type StringKey =
  | 'greeting'
  | 'tab.home'
  | 'tab.prayer'
  | 'tab.events'
  | 'tab.settings'
  | 'section.todayPrayer'
  | 'section.quickAccess'
  | 'section.upcomingEvents'
  | 'section.hadith'
  | 'quick.timetable'
  | 'quick.events'
  | 'quick.visit'
  | 'quick.widgets'
  | 'action.view'
  | 'action.register'
  | 'action.seeAll'
  | 'events.title'
  | 'events.eyebrow'
  | 'events.subtitle'
  | 'settings.subtitle'
  | 'prayer.title'
  | 'settings.title'
  | 'settings.saved'
  | 'settings.saving'
  | 'settings.language'
  | 'settings.languageDesc'
  | 'settings.notifications'
  | 'settings.groupLook'
  | 'settings.groupReminders'
  | 'settings.groupContent'
  | 'settings.remindersNote'
  | 'settings.savedOnPhone'
  | 'sa.textSizeHelp'
  | 'sa.textSmaller'
  | 'sa.textLarger'
  | 'settings.preferences'
  | 'settings.masjid'
  | 'settings.app'
  | 'settings.profile'
  | 'settings.profileDesc'
  | 'settings.appearance'
  | 'settings.appearanceDesc'
  | 'settings.notificationsDesc'
  | 'settings.prayer'
  | 'settings.prayerDesc'
  | 'settings.silent'
  | 'settings.silentDesc'
  | 'settings.widgets'
  | 'settings.widgetsDesc'
  | 'settings.about'
  | 'settings.call'
  | 'settings.email'
  | 'settings.directions'
  | 'settings.privacy'
  | 'settings.version'
  | 'common.on'
  | 'common.off'
  | 'common.notSet'
  | 'common.yourProfile'
  | 'common.addName'
  | 'language.intro'
  | 'language.title'
  | 'language.rtl'
  | 'language.reopen'
  | 'language.note'
  | 'common.today'
  | 'common.tomorrow'
  | 'common.yesterday'
  | 'common.refresh'
  | 'common.tryAgain'
  | 'common.close'
  | 'common.done'
  | 'common.all'
  | 'prayer.athan'
  | 'prayer.iqamah'
  | 'prayer.jummah'
  | 'prayer.sunrise';

/** A core dictionary: the Settings keys arrive from `i18n.settings.ts`. */
type Dictionary = Partial<Record<StringKey, string>> & {
  [K in StringKey]?: string;
};

export type FullDictionary = Record<StringKey, string>;

const en: Dictionary = {
  greeting: 'As-salamu alaykum',
  'tab.home': 'Home',
  'tab.prayer': 'Prayer',
  'tab.events': 'Events',
  'tab.settings': 'Settings',
  'section.todayPrayer': "Today's prayer",
  'section.quickAccess': 'Quick access',
  'section.upcomingEvents': 'Upcoming events',
  'section.hadith': 'Hadith of the day',
  'quick.timetable': 'Timetable',
  'quick.events': 'Events',
  'quick.visit': 'Visit',
  'quick.widgets': 'Widgets',
  'action.view': 'View',
  'action.register': 'Register',
  'action.seeAll': 'See all',
  'events.title': 'Events',
  'events.eyebrow': 'Programmes',
  'events.subtitle': 'Lectures, classes and community programmes at the masjid.',
  'settings.subtitle': 'Profile, appearance, reminders and the masjid.',
  'prayer.title': 'Prayer times',
  'settings.title': 'Settings',
  'settings.saved': 'Saved',
  'settings.saving': 'Saving',
  'settings.language': 'Language',
  'settings.languageDesc': 'The language of every screen',
  'settings.groupLook': 'Look',
  'settings.groupReminders': 'Reminders',
  'settings.groupContent': 'Content',
  'settings.remindersNote': 'Reminders are scheduled from the masjid timetable for the next five days.',
  'settings.savedOnPhone': 'Saved on this phone only',
  'sa.textSizeHelp': 'Every label in the app follows this size.',
  'sa.textSmaller': 'Smaller text',
  'sa.textLarger': 'Larger text',
  'settings.notifications': 'Notifications',
  'common.today': 'Today',
  'common.tomorrow': 'Tomorrow',
  'common.yesterday': 'Yesterday',
  'common.refresh': 'Refresh',
  'common.tryAgain': 'Try again',
  'common.close': 'Close',
  'common.done': 'Done',
  'common.all': 'All',
  'prayer.athan': 'Athan',
  'prayer.iqamah': 'Iqamah',
  'prayer.jummah': 'Jummah',
  'prayer.sunrise': 'Sunrise',
};

const ar: Dictionary = {
  greeting: 'السلام عليكم',
  'tab.home': 'الرئيسية',
  'tab.prayer': 'الصلاة',
  'tab.events': 'البرامج',
  'tab.settings': 'الإعدادات',
  'section.todayPrayer': 'صلاة اليوم',
  'section.quickAccess': 'وصول سريع',
  'section.upcomingEvents': 'البرامج القادمة',
  'section.hadith': 'حديث اليوم',
  'quick.timetable': 'الجدول',
  'quick.events': 'البرامج',
  'quick.visit': 'زيارة',
  'quick.widgets': 'الأدوات',
  'action.view': 'عرض',
  'action.register': 'تسجيل',
  'action.seeAll': 'الكل',
  'events.title': 'البرامج',
  'events.eyebrow': 'الأنشطة',
  'events.subtitle': 'دروس وحلقات وبرامج مجتمعية في المسجد.',
  'settings.subtitle': 'الملف الشخصي والمظهر والتذكيرات والمسجد.',
  'prayer.title': 'مواقيت الصلاة',
  'settings.title': 'الإعدادات',
  'settings.saved': 'تم الحفظ',
  'settings.saving': 'جارٍ الحفظ',
  'settings.language': 'اللغة',
  'settings.languageDesc': 'لغة جميع الشاشات',
  'settings.groupLook': 'المظهر',
  'settings.groupReminders': 'التذكيرات',
  'settings.groupContent': 'المحتوى',
  'settings.remindersNote': 'التذكيرات تُجدول من جدول المسجد للأيام الخمسة القادمة.',
  'settings.savedOnPhone': 'محفوظ على هذا الهاتف فقط',
  'sa.textSizeHelp': 'كل نص في التطبيق يتبع هذا الحجم.',
  'sa.textSmaller': 'نص أصغر',
  'sa.textLarger': 'نص أكبر',
  'settings.notifications': 'الإشعارات',
  'common.today': 'اليوم',
  'common.tomorrow': 'غدًا',
  'common.yesterday': 'أمس',
  'common.refresh': 'تحديث',
  'common.tryAgain': 'حاول مرة أخرى',
  'common.close': 'إغلاق',
  'common.done': 'تم',
  'common.all': 'الكل',
  'prayer.athan': 'الأذان',
  'prayer.iqamah': 'الإقامة',
  'prayer.jummah': 'الجمعة',
  'prayer.sunrise': 'الشروق',
};

const ur: Dictionary = {
  greeting: 'السلام علیکم',
  'tab.home': 'ہوم',
  'tab.prayer': 'نماز',
  'tab.events': 'تقریبات',
  'tab.settings': 'ترتیبات',
  'section.todayPrayer': 'آج کی نماز',
  'section.quickAccess': 'فوری رسائی',
  'section.upcomingEvents': 'آنے والی تقریبات',
  'section.hadith': 'آج کی حدیث',
  'quick.timetable': 'ٹائم ٹیبل',
  'quick.events': 'تقریبات',
  'quick.visit': 'زیارت',
  'quick.widgets': 'ویجٹس',
  'action.view': 'دیکھیں',
  'action.register': 'رجسٹر',
  'action.seeAll': 'سب دیکھیں',
  'events.title': 'تقریبات',
  'events.eyebrow': 'پروگرام',
  'events.subtitle': 'مسجد میں دروس، کلاسز اور کمیونٹی پروگرام۔',
  'settings.subtitle': 'پروفائل، ظاہری شکل، یاد دہانیاں اور مسجد۔',
  'prayer.title': 'نماز کے اوقات',
  'settings.title': 'ترتیبات',
  'settings.saved': 'محفوظ ہو گیا',
  'settings.saving': 'محفوظ ہو رہا ہے',
  'settings.language': 'زبان',
  'settings.languageDesc': 'ہر اسکرین کی زبان',
  'settings.groupLook': 'ظاہری شکل',
  'settings.groupReminders': 'یاد دہانیاں',
  'settings.groupContent': 'مواد',
  'settings.remindersNote': 'یاد دہانیاں مسجد کے ٹائم ٹیبل سے اگلے پانچ دن کے لیے شیڈیول ہوتی ہیں۔',
  'settings.savedOnPhone': 'صرف اس فون پر محفوظ',
  'sa.textSizeHelp': 'ایپ کا ہر متن اس سائز کی پیروی کرتا ہے۔',
  'sa.textSmaller': 'چھوٹا متن',
  'sa.textLarger': 'بڑا متن',
  'settings.notifications': 'اطلاعات',
  'common.today': 'آج',
  'common.tomorrow': 'کل',
  'common.yesterday': 'گزشتہ کل',
  'common.refresh': 'تازہ کریں',
  'common.tryAgain': 'دوبارہ کوشش کریں',
  'common.close': 'بند کریں',
  'common.done': 'ہو گیا',
  'common.all': 'سب',
  'prayer.athan': 'اذان',
  'prayer.iqamah': 'اقامت',
  'prayer.jummah': 'جمعہ',
  'prayer.sunrise': 'طلوعِ آفتاب',
};

const bn: Dictionary = {
  greeting: 'আসসালামু আলাইকুম',
  'tab.home': 'হোম',
  'tab.prayer': 'নামাজ',
  'tab.events': 'অনুষ্ঠান',
  'tab.settings': 'সেটিংস',
  'section.todayPrayer': 'আজকের নামাজ',
  'section.quickAccess': 'দ্রুত অ্যাক্সেস',
  'section.upcomingEvents': 'আসন্ন অনুষ্ঠান',
  'section.hadith': 'আজকের হাদিস',
  'quick.timetable': 'সময়সূচি',
  'quick.events': 'অনুষ্ঠান',
  'quick.visit': 'দর্শন',
  'quick.widgets': 'উইজেট',
  'action.view': 'দেখুন',
  'action.register': 'নিবন্ধন',
  'action.seeAll': 'সব দেখুন',
  'events.title': 'অনুষ্ঠান',
  'events.eyebrow': 'কার্যক্রম',
  'events.subtitle': 'মসজিদে বক্তৃতা, ক্লাস ও কমিউনিটি কার্যক্রম।',
  'settings.subtitle': 'প্রোফাইল, চেহারা, রিমাইন্ডার ও মসজিদ।',
  'prayer.title': 'নামাজের সময়',
  'settings.title': 'সেটিংস',
  'settings.saved': 'সংরক্ষিত',
  'settings.saving': 'সংরক্ষণ হচ্ছে',
  'settings.language': 'ভাষা',
  'settings.languageDesc': 'প্রতিটি স্ক্রিনের ভাষা',
  'settings.groupLook': 'চেহারা',
  'settings.groupReminders': 'মনে করানো',
  'settings.groupContent': 'কনটেন্ট',
  'settings.remindersNote': 'মনে করানো মসজিদের সময়সূচি থেকে পরের পাঁচ দিনের জন্য নির্ধারিত হয়।',
  'settings.savedOnPhone': 'শুধু এই ফোনে সংরক্ষিত',
  'sa.textSizeHelp': 'অ্যাপের প্রতিটি লেখা এই আকার অনুসরণ করে।',
  'sa.textSmaller': 'ছোট লেখা',
  'sa.textLarger': 'বড় লেখা',
  'settings.notifications': 'বিজ্ঞপ্তি',
  'common.today': 'আজ',
  'common.tomorrow': 'আগামীকাল',
  'common.yesterday': 'গতকাল',
  'common.refresh': 'রিফ্রেশ',
  'common.tryAgain': 'আবার চেষ্টা করুন',
  'common.close': 'বন্ধ',
  'common.done': 'হয়ে গেছে',
  'common.all': 'সব',
  'prayer.athan': 'আজান',
  'prayer.iqamah': 'ইকামত',
  'prayer.jummah': 'জুমআ',
  'prayer.sunrise': 'সূর্যোদয়',
};

const zh: Dictionary = {
  greeting: '愿主赐你平安',
  'tab.home': '首页',
  'tab.prayer': '礼拜',
  'tab.events': '活动',
  'tab.settings': '设置',
  'section.todayPrayer': '今日礼拜',
  'section.quickAccess': '快速入口',
  'section.upcomingEvents': '即将举行的活动',
  'section.hadith': '每日圣训',
  'quick.timetable': '时间表',
  'quick.events': '活动',
  'quick.visit': '来访',
  'quick.widgets': '小组件',
  'action.view': '查看',
  'action.register': '报名',
  'action.seeAll': '全部',
  'events.title': '活动',
  'events.eyebrow': '课程与活动',
  'events.subtitle': '清真寺的讲座、课程与社区活动。',
  'settings.subtitle': '资料、外观、提醒与清真寺。',
  'prayer.title': '礼拜时间',
  'settings.title': '设置',
  'settings.saved': '已保存',
  'settings.saving': '保存中',
  'settings.language': '语言',
  'settings.languageDesc': '所有界面的语言',
  'settings.groupLook': '外观',
  'settings.groupReminders': '提醒',
  'settings.groupContent': '内容',
  'settings.remindersNote': '提醒根据清真寺时间表安排未来五天。',
  'settings.savedOnPhone': '仅保存在此手机上',
  'sa.textSizeHelp': '应用中的每个文字都跟随此大小。',
  'sa.textSmaller': '更小文字',
  'sa.textLarger': '更大文字',
  'settings.notifications': '通知',
  'common.today': '今天',
  'common.tomorrow': '明天',
  'common.yesterday': '昨天',
  'common.refresh': '刷新',
  'common.tryAgain': '重试',
  'common.close': '关闭',
  'common.done': '完成',
  'common.all': '全部',
  'prayer.athan': '宣礼',
  'prayer.iqamah': '成拜',
  'prayer.jummah': '主麻',
  'prayer.sunrise': '日出',
};

const merge = (core: Dictionary, language: AppLanguage): FullDictionary =>
  ({ ...en, ...core, ...SETTINGS_STRINGS[language] }) as FullDictionary;

export const DICTIONARIES: Record<AppLanguage, FullDictionary> = {
  en: merge(en, 'en'),
  ar: merge(ar, 'ar'),
  ur: merge(ur, 'ur'),
  bn: merge(bn, 'bn'),
  zh: merge(zh, 'zh'),
};

export const LANGUAGES: {
  id: AppLanguage;
  label: string;
  native: string;
  rtl: boolean;
}[] = [
  { id: 'en', label: 'English', native: 'English', rtl: false },
  { id: 'ar', label: 'Arabic', native: 'العربية', rtl: true },
  { id: 'ur', label: 'Urdu', native: 'اردو', rtl: true },
  { id: 'bn', label: 'Bangla', native: 'বাংলা', rtl: false },
  { id: 'zh', label: 'Chinese', native: '中文', rtl: false },
];

export function translate(language: AppLanguage, key: string): string {
  const table = DICTIONARIES[language] as Record<string, string> | undefined;
  const value = table?.[key] ?? EXTRA_STRINGS[language]?.[key];
  if (value) return value;
  const fallback =
    (DICTIONARIES.en as Record<string, string>)[key] ??
    EXTRA_STRINGS.en[key];
  return fallback ?? key;
}

export function isRtlLanguage(language: AppLanguage): boolean {
  return LANGUAGES.find((entry) => entry.id === language)?.rtl ?? false;
}

/** Fills `{name}` placeholders in a translated template. */
export function formatString(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
