import SectionLabel from './SectionLabel'

interface Props {
  title: string
  description: string
  /** Only for films we reviewed ourselves */
  verdict?: string
  ratings: { label: string; value: number }[]
  labels: { fullReview: string; verdict: string; ratingBreakdown: string }
}

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-4">
      <span className="w-28 flex-shrink-0 text-sm text-cine-ink-dim">{label}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-800">
        <div className="h-full rounded-full bg-marquee" style={{ width: `${Math.max(0, Math.min(10, value)) * 10}%` }} />
      </div>
      <span className="w-8 text-end font-bold text-cine-ink">{value}</span>
    </div>
  )
}

/** Splits a long description into readable paragraphs on sentence boundaries. */
function toParagraphs(text: string): string[] {
  const sentences = text.match(/[^.!?؟。]+[.!?؟。]+["»”']?\s*|[^.!?؟。]+$/g) || [text]
  const paragraphs: string[] = []
  let current = ''
  for (const s of sentences) {
    current += s
    if (current.length > 280) {
      paragraphs.push(current.trim())
      current = ''
    }
  }
  if (current.trim()) paragraphs.push(current.trim())
  return paragraphs
}

export default function MovieReview({ title, description, verdict, ratings, labels }: Props) {
  const paragraphs = toParagraphs(description)
  return (
    <>
      <SectionLabel>{labels.fullReview}</SectionLabel>
      <div className="mb-14 max-w-[42rem] text-lg text-cine-ink-dim">
        {paragraphs.map((p, i) => (
          <p key={i} className="mb-5 !leading-[2]">
            {p}
          </p>
        ))}
      </div>

      {verdict && (
        <>
        <div className="mb-14 rounded-2xl bg-velvet px-6 py-7">
          <h2 className="mb-1 font-display text-2xl">{labels.verdict}</h2>
          <p className="text-[17px] leading-[1.8] text-cine-ink">{verdict}</p>
        </div>

        <SectionLabel>{labels.ratingBreakdown}</SectionLabel>
        <div className="mb-14 max-w-[42rem] space-y-4">
          {ratings.map((r) => (
            <RatingBar key={r.label} label={r.label} value={r.value} />
          ))}
        </div>
        </>
      )}
    </>
  )
}
