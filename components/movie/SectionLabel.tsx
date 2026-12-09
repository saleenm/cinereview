export default function SectionLabel({ children, as: Tag = 'h2' }: { children: React.ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <Tag className="mb-[22px] flex items-center gap-3 font-display text-xs font-normal uppercase tracking-[0.28em] text-cine-gold after:h-px after:flex-1 after:bg-cine-rule after:content-['']">
      {children}
    </Tag>
  )
}
