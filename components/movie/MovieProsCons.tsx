import SectionLabel from './SectionLabel'

interface Props {
  pros: string[]
  cons: string[]
  labels: { prosAndCons: string; strengths: string; weaknesses: string }
}

function Column({ items, heading, tone }: { items: string[]; heading: string; tone: 'pros' | 'cons' }) {
  return (
    <div className="border border-cine-rule bg-cine-panel p-6">
      <h3 className={`mb-4 font-display text-[13px] tracking-[0.1em] ${tone === 'pros' ? 'text-cine-gold-bright' : 'text-cine-con'}`}>
        {tone === 'pros' ? '✓' : '✗'} {heading}
      </h3>
      <ul>
        {items.map((item, i) => (
          <li key={i} className="border-t border-cine-rule py-2 text-[14.5px] leading-[1.6] text-cine-ink-dim first:border-t-0">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function MovieProsCons({ pros, cons, labels }: Props) {
  if (pros.length === 0 && cons.length === 0) return null
  return (
    <>
      <SectionLabel>{labels.prosAndCons}</SectionLabel>
      <div className="mb-14 grid grid-cols-1 gap-6 min-[561px]:grid-cols-2">
        <Column items={pros} heading={labels.strengths} tone="pros" />
        <Column items={cons} heading={labels.weaknesses} tone="cons" />
      </div>
    </>
  )
}
