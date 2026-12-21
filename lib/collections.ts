import { getCatalog } from './movies'
import { slugifyName } from './movie-utils'
import type { Movie } from './types'

// Academy Award for Best Picture winners: title → release year
const BEST_PICTURE = new Map(
  'wings:1927 the-broadway-melody:1929 all-quiet-on-the-western-front:1930 cimarron:1931 grand-hotel:1932 cavalcade:1933 it-happened-one-night:1934 mutiny-on-the-bounty:1935 the-great-ziegfeld:1936 the-life-of-emile-zola:1937 you-can-t-take-it-with-you:1938 gone-with-the-wind:1939 rebecca:1940 how-green-was-my-valley:1941 mrs-miniver:1942 casablanca:1943 going-my-way:1944 the-lost-weekend:1945 the-best-years-of-our-lives:1946 gentleman-s-agreement:1947 hamlet:1948 all-the-king-s-men:1949 all-about-eve:1950 an-american-in-paris:1951 the-greatest-show-on-earth:1952 from-here-to-eternity:1953 on-the-waterfront:1954 marty:1955 around-the-world-in-eighty-days:1956 the-bridge-on-the-river-kwai:1957 gigi:1958 ben-hur:1959 the-apartment:1960 west-side-story:1961 lawrence-of-arabia:1962 tom-jones:1963 my-fair-lady:1964 the-sound-of-music:1965 a-man-for-all-seasons:1966 in-the-heat-of-the-night:1967 oliver:1968 midnight-cowboy:1969 patton:1970 the-french-connection:1971 the-godfather:1972 the-sting:1973 the-godfather-part-ii:1974 one-flew-over-the-cuckoo-s-nest:1975 rocky:1976 annie-hall:1977 the-deer-hunter:1978 kramer-vs-kramer:1979 ordinary-people:1980 chariots-of-fire:1981 gandhi:1982 terms-of-endearment:1983 amadeus:1984 out-of-africa:1985 platoon:1986 the-last-emperor:1987 rain-man:1988 driving-miss-daisy:1989 dances-with-wolves:1990 the-silence-of-the-lambs:1991 unforgiven:1992 schindler-s-list:1993 forrest-gump:1994 braveheart:1995 the-english-patient:1996 titanic:1997 shakespeare-in-love:1998 american-beauty:1999 gladiator:2000 a-beautiful-mind:2001 chicago:2002 the-lord-of-the-rings-the-return-of-the-king:2003 million-dollar-baby:2004 crash:2005 the-departed:2006 no-country-for-old-men:2007 slumdog-millionaire:2008 the-hurt-locker:2009 the-king-s-speech:2010 the-artist:2011 argo:2012 12-years-a-slave:2013 birdman-or-the-unexpected-virtue-of-ignorance:2014 birdman:2014 spotlight:2015 moonlight:2016 the-shape-of-water:2017 green-book:2018 parasite:2019 nomadland:2020 coda:2021 everything-everywhere-all-at-once:2022 oppenheimer:2023 anora:2024 one-battle-after-another:2025'
    .split(' ')
    .map((entry) => { const [title, year] = entry.split(':'); return [title, Number(year)] as const })
)

export interface Collection {
  slug: string
  emoji: string
  image?: string
  i18n: Record<string, { title: string; description: string }>
  filter: (m: Movie) => boolean
}

export const COLLECTIONS: Collection[] = [
  {
    slug: 'ramadan-movies',
    emoji: '🌙',
    i18n: {
      ar: { title: 'أفلام رمضان', description: 'أفضل الأفلام لمشاهدتها في شهر رمضان المبارك' },
      en: { title: 'Ramadan Movies', description: 'Best films to watch during Ramadan' },
      es: { title: 'Películas de Ramadán', description: 'Las mejores películas para ver durante el Ramadán' },
    },
    filter: (m) => ['drama', 'history', 'arabic'].some(g => m.genres.includes(g as any)) && m.rating_overall >= 7.5,
  },
  {
    slug: 'family-night',
    emoji: '👨‍👩‍👧‍👦',
    i18n: {
      ar: { title: 'أفلام العائلة', description: 'أفضل الأفلام المناسبة لجميع أفراد العائلة' },
      en: { title: 'Family Night', description: 'Best movies for the whole family' },
      es: { title: 'Noche Familiar', description: 'Las mejores películas para toda la familia' },
    },
    filter: (m) => m.genres.includes('animation') || (m.genres.includes('adventure') && m.rating_overall >= 7.5),
  },
  {
    slug: 'oscar-winners',
    emoji: '🏆',
    i18n: {
      ar: { title: 'الفائزون بالأوسكار', description: 'أفلام حصدت جائزة أوسكار أفضل فيلم' },
      en: { title: 'Oscar Winners', description: 'Films that won the Academy Award for Best Picture' },
      es: { title: 'Ganadores del Oscar', description: 'Películas que ganaron el Oscar a Mejor Película' },
    },
    filter: (m) => { const year = BEST_PICTURE.get(slugifyName(m.title)); return year !== undefined && Math.abs(m.year - year) <= 1 },
  },
  {
    slug: 'mind-bending',
    emoji: '🧠',
    i18n: {
      ar: { title: 'أفلام تفجّر العقل', description: 'أفلام ذكية تجعلك تفكر بعمق' },
      en: { title: 'Mind-Bending Films', description: 'Intelligent films that make you think deeply' },
      es: { title: 'Películas que Hacen Pensar', description: 'Películas inteligentes que te hacen reflexionar' },
    },
    filter: (m) => ['thriller', 'scifi'].some(g => m.genres.includes(g as any)) && m.rating_overall >= 8.0,
  },
  {
    slug: 'top-action',
    emoji: '💥',
    i18n: {
      ar: { title: 'أفضل أفلام الأكشن', description: 'أكثر أفلام الأكشن إثارة في التاريخ' },
      en: { title: 'Top Action Films', description: 'The most thrilling action movies in cinema history' },
      es: { title: 'Mejores Películas de Acción', description: 'Las películas de acción más emocionantes de la historia' },
    },
    filter: (m) => m.genres.includes('action') && m.rating_overall >= 7.8,
  },
  {
    slug: 'classic-cinema',
    emoji: '🎞️',
    i18n: {
      ar: { title: 'كلاسيكيات السينما', description: 'أيقونات سينمائية خالدة قبل عام 2000' },
      en: { title: 'Classic Cinema', description: 'Timeless cinema icons from before the year 2000' },
      es: { title: 'Cine Clásico', description: 'Íconos del cine de antes del año 2000' },
    },
    filter: (m) => m.year < 2000 && m.rating_overall >= 8.0,
  },
]

export async function getCollectionMovies(slug: string): Promise<Movie[]> {
  const col = COLLECTIONS.find((c) => c.slug === slug)
  if (!col) return []
  return (await getCatalog()).filter(col.filter).sort((a, b) => b.rating_overall - a.rating_overall)
}

export function getCollectionBySlug(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug)
}
