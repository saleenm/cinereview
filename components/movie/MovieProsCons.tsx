import { ThumbsDown, ThumbsUp } from 'lucide-react'
import SectionLabel from './SectionLabel'

interface Props {
  pros: string[]
  cons: string[]
  labels: { prosAndCons: string; strengths: string; weaknesses: string }
}

function Column({ items, heading, tone }: { items: string[]; heading: string; tone: 'pros' | 'cons' }) {
  return (
    <div>
      <h3 className={`mb-2 flex items-center gap-2 text-lg font-bold ${tone === 'pros' ? 'text-marquee' : 'text-cine-con'}`}>
        {tone === 'pros' ? <ThumbsUp size={19} aria-hidden /> : <ThumbsDown size={19} aria-hidden />}{heading}
      </h3>
      <ul>
        {items.map((item, i) => (
          <li key={i} className="border-t border-cine-rule py-3 text-cine-ink-dim first:border-t-0">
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
