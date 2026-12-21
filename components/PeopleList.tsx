import Image from 'next/image'
import Link from 'next/link'
import { personName } from '@/lib/people-ar'

interface Person { slug: string; name: string; movies: { slug: string; poster_url: string; rating_overall: number }[] }

/** No portraits in the catalogue, so each person is shown by the posters of their best films. */
export default function PeopleList({ people, locale, base, count }: { people: Person[]; locale: string; base: string; count: (n: number) => string }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {people.map((p) => (
        <li key={p.slug} className="border-t border-gray-800">
          <Link href={`/${locale}/${base}/${p.slug}`} prefetch={false} className="group flex items-center gap-4 py-4">
            <span className="flex shrink-0" aria-hidden>
              {[...p.movies].sort((a, b) => b.rating_overall - a.rating_overall).slice(0, 3).map((m, i) => (
                <span key={m.slug} className={`relative aspect-[2/3] w-12 overflow-hidden rounded bg-gray-800 ring-2 ring-void transition-[margin] duration-300 ${i ? '-ms-6 group-hover:-ms-2' : ''}`} style={{ zIndex: 3 - i }}>
                  {m.poster_url && <Image src={m.poster_url} alt="" fill sizes="48px" className="object-cover" />}
                </span>
              ))}
            </span>
            <span className="min-w-0"><span className="block font-display text-2xl group-hover:text-marquee">{personName(p.name, locale)}</span><span className="text-sm text-gray-500">{count(p.movies.length)}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
