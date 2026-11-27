/**
 * Minimal i18n scaffolding. English + Hindi only in v1.
 * Keys are dotted namespaces. Missing keys fall back to the raw key.
 *
 * Locale is process-wide and set via Settings. React consumers should
 * re-read via a component-level subscription if they need reactivity.
 */

export type Locale = 'en' | 'hi';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: Locale; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
];

type Dictionary = Readonly<Record<string, string>>;

const EN: Dictionary = {
  'app.name': 'SheetSure',
  'app.tagline': 'Upload. Confirm. Download.',
  'nav.start': 'Start',
  'nav.upload': 'Upload',
  'nav.structure': 'Structure',
  'nav.columns': 'Columns',
  'nav.issues': 'Issues',
  'nav.tools': 'Tools',
  'nav.preview': 'Preview',
  'nav.export': 'Export',
  'nav.recipes': 'Recipes',
  'nav.settings': 'Settings',
  'nav.help': 'Help',
  'privacy.title': 'Your files never leave this device',
  'privacy.body': 'SheetSure processes your file in your browser. No upload, no analytics, no AI.',
  'privacy.dismiss': 'Got it',
  'action.continue': 'Continue',
  'action.back': 'Back',
  'action.cancel': 'Cancel',
  'action.confirm': 'Confirm',
  'action.export': 'Export',
  'action.clear': 'Clear session',
};

const HI: Dictionary = {
  'app.name': 'SheetSure',
  'app.tagline': 'अपलोड करें। पुष्टि करें। डाउनलोड करें।',
  'nav.start': 'शुरू',
  'nav.upload': 'अपलोड',
  'nav.structure': 'संरचना',
  'nav.columns': 'कॉलम',
  'nav.issues': 'समस्याएँ',
  'nav.tools': 'उपकरण',
  'nav.preview': 'पूर्वावलोकन',
  'nav.export': 'निर्यात',
  'nav.recipes': 'रेसिपी',
  'nav.settings': 'सेटिंग्स',
  'nav.help': 'सहायता',
  'privacy.title': 'आपकी फ़ाइलें इस डिवाइस को कभी नहीं छोड़तीं',
  'privacy.body': 'SheetSure आपकी फ़ाइल को आपके ब्राउज़र में संसाधित करता है। कोई अपलोड नहीं, कोई AI नहीं।',
  'privacy.dismiss': 'समझ गया',
  'action.continue': 'जारी रखें',
  'action.back': 'वापस',
  'action.cancel': 'रद्द करें',
  'action.confirm': 'पुष्टि करें',
  'action.export': 'निर्यात करें',
  'action.clear': 'सत्र साफ़ करें',
};

const DICTIONARIES: Readonly<Record<Locale, Dictionary>> = { en: EN, hi: HI };

let currentLocale: Locale = 'en';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: string, fallback?: string): string {
  const dict = DICTIONARIES[currentLocale];
  return dict[key] ?? fallback ?? key;
}