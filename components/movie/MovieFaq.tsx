import SectionLabel from './SectionLabel'

export interface Faq { q: string; a: string }

export default function MovieFaq({ heading, items }: { heading: string; items: Faq[] }) {
  return (
    <>
      <SectionLabel>{heading}</SectionLabel>
      <dl className="mb-14 border border-cine-rule bg-cine-panel px-6">
        {items.map((f) => (
          <div key={f.q} className="border-t border-cine-rule py-5 first:border-t-0">
            <dt className="mb-1.5 font-bold text-cine-ink">{f.q}</dt>
            <dd className="leading-[1.8] text-cine-ink-dim">{f.a}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
