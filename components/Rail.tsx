'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { pick } from '@/lib/pick'

export default function Rail({ title, href, more, locale, children }: { title: string; href?: string; more?: string; locale: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const rtl = locale === 'ar'
  const step = (d: number) => box.current?.scrollBy({ left: d * (rtl ? -1 : 1) * box.current.clientWidth * 0.8, behavior: 'smooth' })
  const [Back, Next] = rtl ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight]
  return (
    <section className="mx-auto max-w-7xl pt-14">
      <div className="mb-4 flex items-center gap-3 px-4">
        <h2 className="font-display text-3xl md:text-4xl">{title}</h2>
        {href && <Link href={href} className="ms-auto flex min-h-11 items-center font-semibold text-marquee underline-offset-4 hover:underline">{more ?? pick(locale, 'عرض الكل', 'See all', 'Ver todo')}</Link>}
        <div className={`hidden gap-1 md:flex ${href ? '' : 'ms-auto'}`}>
          <button onClick={() => step(-1)} aria-label={pick(locale, 'السابق', 'Previous', 'Anterior')} className="grid size-11 place-items-center rounded-full bg-gray-800 hover:bg-gray-700"><Back size={20} /></button>
          <button onClick={() => step(1)} aria-label={pick(locale, 'التالي', 'Next', 'Siguiente')} className="grid size-11 place-items-center rounded-full bg-gray-800 hover:bg-gray-700"><Next size={20} /></button>
        </div>
      </div>
      <div ref={box} className="rail">{children}</div>
    </section>
  )
}
