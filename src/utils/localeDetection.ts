import { Language } from '../types';

export interface DetectedSystemLocale {
  rawLocale: string;
  language: Language;
  countryCode: string;
  timeZone: string;
}

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Russia
  'Europe/Moscow': 'RU',
  'Europe/Kaliningrad': 'RU',
  'Europe/Samara': 'RU',
  'Europe/Volgograd': 'RU',
  'Europe/Saratov': 'RU',
  'Europe/Astrakhan': 'RU',
  'Europe/Ulyanovsk': 'RU',
  'Europe/Kirov': 'RU',
  'Asia/Yekaterinburg': 'RU',
  'Asia/Omsk': 'RU',
  'Asia/Novosibirsk': 'RU',
  'Asia/Barnaul': 'RU',
  'Asia/Tomsk': 'RU',
  'Asia/Novokuznetsk': 'RU',
  'Asia/Krasnoyarsk': 'RU',
  'Asia/Irkutsk': 'RU',
  'Asia/Chita': 'RU',
  'Asia/Yakutsk': 'RU',
  'Asia/Khandyga': 'RU',
  'Asia/Vladivostok': 'RU',
  'Asia/Ust-Nera': 'RU',
  'Asia/Magadan': 'RU',
  'Asia/Sakhalin': 'RU',
  'Asia/Srednekolymsk': 'RU',
  'Asia/Kamchatka': 'RU',
  'Asia/Anadyr': 'RU',
  // CIS & Eastern Europe
  'Asia/Almaty': 'KZ',
  'Asia/Qyzylorda': 'KZ',
  'Asia/Qostanay': 'KZ',
  'Asia/Aqtobe': 'KZ',
  'Asia/Aqtau': 'KZ',
  'Asia/Atyrau': 'KZ',
  'Asia/Oral': 'KZ',
  'Europe/Minsk': 'BY',
  'Europe/Kyiv': 'UA',
  'Europe/Kiev': 'UA',
  'Asia/Tashkent': 'UZ',
  'Asia/Yerevan': 'AM',
  'Asia/Tbilisi': 'GE',
  'Asia/Baku': 'AZ',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  // Western Europe
  'Europe/Berlin': 'DE',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Vienna': 'AT',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Helsinki': 'FI',
  'Europe/Istanbul': 'TR',
  // Americas & APAC
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Sao_Paulo': 'BR',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Singapore': 'SG',
  'Asia/Kolkata': 'IN',
  'Australia/Sydney': 'AU',
};

function extractRegionFromLocale(rawLocale: string): string | null {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Locale === 'function') {
      const parsed = new Intl.Locale(rawLocale);
      if (parsed.region) {
        return parsed.region.toUpperCase();
      }
    }
  } catch {
    // Fallback to regex parsing below
  }

  const parts = rawLocale.replace('_', '-').split('-');
  for (let i = 1; i < parts.length; i += 1) {
    if (/^[A-Za-z]{2}$/.test(parts[i])) {
      return parts[i].toUpperCase();
    }
  }
  return null;
}

export function detectSystemLocaleSync(overrideRawLocale?: string | null): DetectedSystemLocale {
  const timeZone =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      : 'UTC';

  let rawLocale =
    overrideRawLocale ||
    (typeof navigator !== 'undefined'
      ? (navigator.languages && navigator.languages[0]) || navigator.language || 'en-US'
      : 'en-US');

  // Support explicit ?lang=en|ru URL override
  let urlLang: Language | null = null;
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang');
    if (paramLang === 'en' || paramLang === 'ru') {
      urlLang = paramLang;
    }
  }

  rawLocale = rawLocale.replace('_', '-');
  const baseLang = rawLocale.toLowerCase().split('-')[0];
  const language: Language = urlLang || (baseLang === 'ru' || baseLang === 'be' ? 'ru' : 'en');

  // Resolve country code: 1) Timezone (most accurate for user's physical region), 2) Intl.Locale region, 3) language fallback
  const tzCountry = TIMEZONE_TO_COUNTRY[timeZone];
  const localeRegion = extractRegionFromLocale(rawLocale);
  const countryCode = tzCountry || localeRegion || (language === 'ru' ? 'RU' : 'US');

  return {
    rawLocale,
    language,
    countryCode,
    timeZone,
  };
}

export async function detectSystemLocaleAsync(): Promise<DetectedSystemLocale> {
  let tauriLocale: string | null = null;

  if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
    try {
      const { locale } = await import('@tauri-apps/plugin-os');
      tauriLocale = await locale();
    } catch {
      tauriLocale = null;
    }
  }

  return detectSystemLocaleSync(tauriLocale);
}
