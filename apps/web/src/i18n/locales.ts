export type LocaleCode =
  | 'en'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'hi'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur';

export type LocaleRecord = {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  script: string;
  dir: 'ltr' | 'rtl';
  fontStack: string;
  numberingSystemOptions: string[];
  fallbacks: LocaleCode[];
  translationStatus: 'reviewed' | 'machine_draft' | 'partial';
};

const indic = 'var(--font-indic), "Noto Sans", sans-serif';
const devanagari = 'var(--font-devanagari), "Noto Sans Devanagari", sans-serif';
const arabic = 'var(--font-arabic), "Noto Nastaliq Urdu", serif';

export const localeRecords: readonly LocaleRecord[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', script: 'Latin', dir: 'ltr', fontStack: 'var(--font-ui)', numberingSystemOptions: ['latn'], fallbacks: [], translationStatus: 'reviewed' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', script: 'Bengali-Assamese', dir: 'ltr', fontStack: indic, numberingSystemOptions: ['latn', 'beng'], fallbacks: ['bn', 'en'], translationStatus: 'partial' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', script: 'Bengali', dir: 'ltr', fontStack: indic, numberingSystemOptions: ['latn', 'beng'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', script: 'Gujarati', dir: 'ltr', fontStack: 'var(--font-gujarati), "Noto Sans Gujarati", sans-serif', numberingSystemOptions: ['latn', 'gujr'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['en'], translationStatus: 'machine_draft' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', script: 'Kannada', dir: 'ltr', fontStack: 'var(--font-kannada), "Noto Sans Kannada", sans-serif', numberingSystemOptions: ['latn', 'knda'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'ks', nativeName: 'کٲشُر', englishName: 'Kashmiri', script: 'Perso-Arabic (Nastaliq)', dir: 'rtl', fontStack: arabic, numberingSystemOptions: ['latn', 'arab'], fallbacks: ['ur', 'en'], translationStatus: 'partial' },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['mr', 'en'], translationStatus: 'partial' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', script: 'Malayalam', dir: 'ltr', fontStack: 'var(--font-malayalam), "Noto Sans Malayalam", sans-serif', numberingSystemOptions: ['latn', 'mlym'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'mni', nativeName: 'ꯃꯤꯇꯩ ꯂꯣꯟ', englishName: 'Manipuri', script: 'Meitei Mayek', dir: 'ltr', fontStack: 'var(--font-meitei), "Noto Sans Meetei Mayek", sans-serif', numberingSystemOptions: ['latn'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', script: 'Odia', dir: 'ltr', fontStack: 'var(--font-odia), "Noto Sans Oriya", sans-serif', numberingSystemOptions: ['latn', 'orya'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', script: 'Gurmukhi', dir: 'ltr', fontStack: 'var(--font-punjabi), "Noto Sans Gurmukhi", sans-serif', numberingSystemOptions: ['latn', 'guru'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', script: 'Devanagari', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva'], fallbacks: ['hi', 'en'], translationStatus: 'partial' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', script: 'Ol Chiki', dir: 'ltr', fontStack: 'var(--font-olchiki), "Noto Sans Ol Chiki", sans-serif', numberingSystemOptions: ['latn'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'sd', nativeName: 'सिन्धी', englishName: 'Sindhi', script: 'Devanagari / Perso-Arabic', dir: 'ltr', fontStack: devanagari, numberingSystemOptions: ['latn', 'deva', 'arab'], fallbacks: ['hi', 'ur', 'en'], translationStatus: 'partial' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', script: 'Tamil', dir: 'ltr', fontStack: 'var(--font-tamil), "Noto Sans Tamil", sans-serif', numberingSystemOptions: ['latn', 'tamldec'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', script: 'Telugu', dir: 'ltr', fontStack: 'var(--font-telugu), "Noto Sans Telugu", sans-serif', numberingSystemOptions: ['latn', 'telu'], fallbacks: ['en'], translationStatus: 'partial' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', script: 'Perso-Arabic (Nastaliq)', dir: 'rtl', fontStack: arabic, numberingSystemOptions: ['latn', 'arab'], fallbacks: ['en'], translationStatus: 'partial' },
];

export const localeCodes = localeRecords.map(({ code }) => code) as LocaleCode[];
export const activeLocaleCodes = ['mr', 'hi', 'en'] as const satisfies readonly LocaleCode[];
export const activeLocaleRecords = localeRecords.filter(({ code }) => activeLocaleCodes.includes(code as (typeof activeLocaleCodes)[number]));
export const defaultLocale: (typeof activeLocaleCodes)[number] = 'mr';

export function isSupportedLocale(value: string): value is LocaleCode {
  return localeCodes.includes(value as LocaleCode);
}

export function isActiveLocale(value: string): value is (typeof activeLocaleCodes)[number] {
  return activeLocaleCodes.includes(value as (typeof activeLocaleCodes)[number]);
}

export function getLocaleRecord(locale: string): LocaleRecord {
  return localeRecords.find((record) => record.code === locale) ?? localeRecords[0];
}

export function getActiveLocaleRecord(locale: string): LocaleRecord {
  return activeLocaleRecords.find((record) => record.code === locale) ?? activeLocaleRecords[0];
}
