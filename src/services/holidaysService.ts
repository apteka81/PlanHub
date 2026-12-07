import Holidays from 'date-holidays';
import { Language, PublicHoliday } from '../types';

export interface CountryOption {
  code: string;
  nameEn: string;
  nameRu: string;
}

export const POPULAR_COUNTRIES: CountryOption[] = [
  { code: 'RU', nameEn: 'Russia', nameRu: 'Россия' },
  { code: 'US', nameEn: 'United States', nameRu: 'США' },
  { code: 'DE', nameEn: 'Germany', nameRu: 'Германия' },
  { code: 'KZ', nameEn: 'Kazakhstan', nameRu: 'Казахстан' },
  { code: 'BY', nameEn: 'Belarus', nameRu: 'Беларусь' },
  { code: 'UA', nameEn: 'Ukraine', nameRu: 'Украина' },
  { code: 'GB', nameEn: 'United Kingdom', nameRu: 'Великобритания' },
  { code: 'FR', nameEn: 'France', nameRu: 'Франция' },
  { code: 'CA', nameEn: 'Canada', nameRu: 'Канада' },
  { code: 'PL', nameEn: 'Poland', nameRu: 'Польша' },
  { code: 'ES', nameEn: 'Spain', nameRu: 'Испания' },
  { code: 'IT', nameEn: 'Italy', nameRu: 'Италия' },
  { code: 'NL', nameEn: 'Netherlands', nameRu: 'Нидерланды' },
  { code: 'CZ', nameEn: 'Czechia', nameRu: 'Чехия' },
  { code: 'TR', nameEn: 'Turkey', nameRu: 'Турция' },
  { code: 'GE', nameEn: 'Georgia', nameRu: 'Грузия' },
  { code: 'AM', nameEn: 'Armenia', nameRu: 'Армения' },
  { code: 'UZ', nameEn: 'Uzbekistan', nameRu: 'Узбекистан' },
  { code: 'JP', nameEn: 'Japan', nameRu: 'Япония' },
  { code: 'KR', nameEn: 'South Korea', nameRu: 'Южная Корея' },
  { code: 'AU', nameEn: 'Australia', nameRu: 'Австралия' },
  { code: 'BR', nameEn: 'Brazil', nameRu: 'Бразилия' },
];

const holidayCache = new Map<string, PublicHoliday[]>();

export function getPublicHolidaysForYear(
  countryCode: string,
  year: number,
  language: Language = 'en'
): PublicHoliday[] {
  const normalizedCountry = (countryCode || 'US').toUpperCase();
  const cacheKey = `${normalizedCountry}:${year}:${language}`;
  const cached = holidayCache.get(cacheKey);
  if (cached) return cached;

  try {
    const hd = new Holidays(normalizedCountry, {
      languages: [language, 'en'],
      types: ['public', 'bank'],
    });
    const raw = hd.getHolidays(year) || [];

    const dedup = new Map<string, PublicHoliday>();
    for (const item of raw) {
      const dateStr = String(item.date || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue;
      const key = `${dateStr}:${item.name}`;
      if (!dedup.has(key)) {
        dedup.set(key, {
          date: dateStr,
          name: item.name,
          type: item.type || 'public',
          countryCode: normalizedCountry,
        });
      }
    }

    const result = Array.from(dedup.values()).sort((a, b) => a.date.localeCompare(b.date));
    holidayCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.warn('Could not load holidays for country:', normalizedCountry, err);
    return [];
  }
}

export function getHolidaysForDate(
  countryCode: string,
  dateKey: string,
  language: Language = 'en'
): PublicHoliday[] {
  const year = Number(dateKey.slice(0, 4));
  if (!Number.isFinite(year)) return [];
  return getPublicHolidaysForYear(countryCode, year, language).filter((h) => h.date === dateKey);
}

export function getCountryLabel(countryCode: string, language: Language): string {
  const found = POPULAR_COUNTRIES.find((c) => c.code === countryCode.toUpperCase());
  if (found) {
    return language === 'ru' ? found.nameRu : found.nameEn;
  }
  try {
    const display = new Intl.DisplayNames([language], { type: 'region' });
    return display.of(countryCode.toUpperCase()) || countryCode.toUpperCase();
  } catch {
    return countryCode.toUpperCase();
  }
}
