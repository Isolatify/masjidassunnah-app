import type { AppLanguage } from '@/types';
import type { StringKey } from './i18n';

/**
 * The Settings surface, translated for every language the app offers. Kept in
 * its own file so the shared navigation strings stay short.
 */
export type SettingsStringKey = Extract<
  StringKey,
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
>;

export const SETTINGS_STRINGS: Record<AppLanguage, Record<SettingsStringKey, string>> = {
  en: {
    'settings.preferences': 'Preferences',
    'settings.masjid': 'Masjid',
    'settings.app': 'App',
    'settings.profile': 'User profile',
    'settings.profileDesc': 'Name used for your greeting',
    'settings.appearance': 'Appearance',
    'settings.appearanceDesc': 'Theme, orientation and text size',
    'settings.notificationsDesc': 'Athan, iqama, hadith and more',
    'settings.prayer': 'Prayer',
    'settings.prayerDesc': 'Qibla, offline times and refresh',
    'settings.silent': 'Silent in Mosque',
    'settings.silentDesc': 'Quiet your phone at the masjid',
    'settings.widgets': 'Widgets',
    'settings.widgetsDesc': 'Sizes, components and resizing',
    'settings.about': 'About Masjid As-Sunnah',
    'settings.call': 'Call the masjid',
    'settings.email': 'Email',
    'settings.directions': 'Directions',
    'settings.privacy': 'Privacy Policy',
    'settings.version': 'App version',
    'common.on': 'On',
    'common.off': 'Off',
    'common.notSet': 'Not set',
    'common.yourProfile': 'Your profile',
    'common.addName': 'Add your name for the greeting',
    'language.intro': 'Choose the language for the app. Every screen follows it.',
    'language.title': 'App language',
    'language.rtl': 'right to left',
    'language.reopen': 'Arabic and Urdu read right to left. Close and open the app again to flip the layout.',
    'language.note': 'Changing the language updates the app at once.',
  },
  ar: {
    'settings.preferences': 'التفضيلات',
    'settings.masjid': 'المسجد',
    'settings.app': 'التطبيق',
    'settings.profile': 'الملف الشخصي',
    'settings.profileDesc': 'الاسم المستخدم في التحية',
    'settings.appearance': 'المظهر',
    'settings.appearanceDesc': 'المظهر والاتجاه وحجم النص',
    'settings.notificationsDesc': 'الأذان والإقامة والحديث وغيرها',
    'settings.prayer': 'الصلاة',
    'settings.prayerDesc': 'القبلة وأوقات دون اتصال والتحديث',
    'settings.silent': 'الصامت في المسجد',
    'settings.silentDesc': 'إسكات الهاتف داخل المسجد',
    'settings.widgets': 'الأدوات',
    'settings.widgetsDesc': 'الأحجام والمكونات وتغيير الحجم',
    'settings.about': 'عن مسجد السنة',
    'settings.call': 'اتصل بالمسجد',
    'settings.email': 'البريد الإلكتروني',
    'settings.directions': 'الاتجاهات',
    'settings.privacy': 'سياسة الخصوصية',
    'settings.version': 'إصدار التطبيق',
    'common.on': 'مفعّل',
    'common.off': 'متوقف',
    'common.notSet': 'غير محدد',
    'common.yourProfile': 'ملفك الشخصي',
    'common.addName': 'أضف اسمك للتحية',
    'language.intro': 'اختر لغة التطبيق. كل الشاشات تتبعها.',
    'language.title': 'لغة التطبيق',
    'language.rtl': 'من اليمين إلى اليسار',
    'language.reopen': 'العربية والأردية تُقرأ من اليمين إلى اليسار. أغلق التطبيق وافتحه مرة أخرى لقلب الاتجاه.',
    'language.note': 'تغيير اللغة يحدّث التطبيق فورًا.',
  },
  ur: {
    'settings.preferences': 'ترجیحات',
    'settings.masjid': 'مسجد',
    'settings.app': 'ایپ',
    'settings.profile': 'پروفائل',
    'settings.profileDesc': 'سلام میں استعمال ہونے والا نام',
    'settings.appearance': 'ظاہری شکل',
    'settings.appearanceDesc': 'تھیم، سمت اور متن کا سائز',
    'settings.notificationsDesc': 'اذان، اقامت، حدیث اور مزید',
    'settings.prayer': 'نماز',
    'settings.prayerDesc': 'قبلہ، آف لائن اوقات اور تازہ کاری',
    'settings.silent': 'مسجد میں خاموش',
    'settings.silentDesc': 'مسجد میں فون خاموش رکھیں',
    'settings.widgets': 'ویجٹس',
    'settings.widgetsDesc': 'سائز، اجزاء اور تبدیل کرنا',
    'settings.about': 'مسجد السنہ کے بارے میں',
    'settings.call': 'مسجد کو کال کریں',
    'settings.email': 'ای میل',
    'settings.directions': 'راستہ',
    'settings.privacy': 'رازداری کی پالیسی',
    'settings.version': 'ایپ کا ورژن',
    'common.on': 'آن',
    'common.off': 'آف',
    'common.notSet': 'مقرر نہیں',
    'common.yourProfile': 'آپ کی پروفائل',
    'common.addName': 'سلام کے لیے اپنا نام شامل کریں',
    'language.intro': 'ایپ کی زبان منتخب کریں۔ ہر اسکرین اسی کی پیروی کرتی ہے۔',
    'language.title': 'ایپ کی زبان',
    'language.rtl': 'دائیں سے بائیں',
    'language.reopen': 'عربی اور اردو دائیں سے بائیں پڑھی جاتی ہیں۔ ترتیب بدلنے کے لیے ایپ بند کر کے دوبارہ کھولیں۔',
    'language.note': 'زبان بدلنے سے ایپ فوراً اپ ڈیٹ ہو جاتی ہے۔',
  },
  bn: {
    'settings.preferences': 'পছন্দ',
    'settings.masjid': 'মসজিদ',
    'settings.app': 'অ্যাপ',
    'settings.profile': 'প্রোফাইল',
    'settings.profileDesc': 'শুভেচ্ছায় ব্যবহৃত নাম',
    'settings.appearance': 'চেহারা',
    'settings.appearanceDesc': 'থিম, দিক ও লেখার আকার',
    'settings.notificationsDesc': 'আজান, ইকামত, হাদিস ও আরও',
    'settings.prayer': 'নামাজ',
    'settings.prayerDesc': 'কিবলা, অফলাইন সময় ও রিফ্রেশ',
    'settings.silent': 'মসজিদে নীরব',
    'settings.silentDesc': 'মসজিদে ফোন নীরব রাখুন',
    'settings.widgets': 'উইজেট',
    'settings.widgetsDesc': 'আকার, অংশ ও আকার পরিবর্তন',
    'settings.about': 'মসজিদ আস-সুন্নাহ সম্পর্কে',
    'settings.call': 'মসজিদে কল করুন',
    'settings.email': 'ইমেইল',
    'settings.directions': 'দিকনির্দেশ',
    'settings.privacy': 'গোপনীয়তা নীতি',
    'settings.version': 'অ্যাপ সংস্করণ',
    'common.on': 'চালু',
    'common.off': 'বন্ধ',
    'common.notSet': 'নির্ধারিত নয়',
    'common.yourProfile': 'আপনার প্রোফাইল',
    'common.addName': 'শুভেচ্ছার জন্য আপনার নাম যোগ করুন',
    'language.intro': 'অ্যাপের ভাষা বেছে নিন। প্রতিটি স্ক্রিন এই ভাষা অনুসরণ করে।',
    'language.title': 'অ্যাপের ভাষা',
    'language.rtl': 'ডান থেকে বাঁয়া',
    'language.reopen': 'আরবি ও উর্দু ডান থেকে বাঁয়া পড়া হয়। বিন্যাস বদলাতে অ্যাপ বন্ধ করে আবার খুলুন।',
    'language.note': 'ভাষা বদলালে অ্যাপ সাথে সাথে বদলে যায়।',
  },
  zh: {
    'settings.preferences': '偏好设置',
    'settings.masjid': '清真寺',
    'settings.app': '应用',
    'settings.profile': '个人资料',
    'settings.profileDesc': '问候语中使用的名字',
    'settings.appearance': '外观',
    'settings.appearanceDesc': '主题、方向与文字大小',
    'settings.notificationsDesc': '宣礼、成拜、圣训等',
    'settings.prayer': '礼拜',
    'settings.prayerDesc': '朝向、离线时间与刷新',
    'settings.silent': '寺内静音',
    'settings.silentDesc': '在清真寺内让手机静音',
    'settings.widgets': '小组件',
    'settings.widgetsDesc': '尺寸、组件与调整大小',
    'settings.about': '关于 Masjid As-Sunnah',
    'settings.call': '致电清真寺',
    'settings.email': '电子邮件',
    'settings.directions': '路线',
    'settings.privacy': '隐私政策',
    'settings.version': '应用版本',
    'common.on': '开启',
    'common.off': '关闭',
    'common.notSet': '未设置',
    'common.yourProfile': '你的资料',
    'common.addName': '添加名字以显示问候语',
    'language.intro': '选择应用语言。所有界面都会跟随。',
    'language.title': '应用语言',
    'language.rtl': '从右到左',
    'language.reopen': '阿拉伯语和乌尔都语从右到左阅读。请关闭并重新打开应用以切换布局。',
    'language.note': '更改语言会立即更新应用。',
  },
};
