/** Picks the text for the current language. Falls back to English. */
export function pick(locale: string | undefined, ar: string, en: string, es: string): string {
  return locale === 'ar' ? ar : locale === 'es' ? es : en
}
