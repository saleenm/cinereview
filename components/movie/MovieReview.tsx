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
      <span className="w-28 flex-shrink-0 text-sm text-cine-ink-faint">{label}</span>
      <div className="h-[3px] flex-1 overflow-hidden bg-cine-rule">
        <div className="h-full bg-[linear-gradient(90deg,#c9a24b,#e8c876)]" style={{ width: `${Math.max(0, Math.min(10, value)) * 10}%` }} />
      </div>
      <span className="w-8 text-end font-display text-sm font-semibold text-cine-ink">{value}</span>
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
      <div className="mb-14 text-lg leading-[2.05] text-cine-ink-dim">
        {paragraphs.map((p, i) => (
          <p key={i} className="mb-[22px]">
            {i === 0 && <span className="font-display text-xl font-semibold text-cine-ink">&ldquo;{title}&rdquo; </span>}
            {p}
          </p>
        ))}
      </div>

      {verdict && (
        <>
        <div className="mb-14 border border-cine-rule border-s-[3px] border-s-cine-gold bg-cine-panel px-[34px] py-[30px]">
          <span className="mb-3 block font-display text-[11px] uppercase tracking-[0.2em] text-cine-gold">{labels.verdict}</span>
          <p className="text-[17px] leading-[1.8] text-cine-ink">{verdict}</p>
        </div>

        <SectionLabel>{labels.ratingBreakdown}</SectionLabel>
        <div className="mb-14 space-y-4 border border-cine-rule bg-cine-panel p-6">
          {ratings.map((r) => (
            <RatingBar key={r.label} label={r.label} value={r.value} />
          ))}
        </div>
        </>
      )}
    </>
  )
}
