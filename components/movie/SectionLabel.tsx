export default function SectionLabel({ children, as: Tag = 'h2' }: { children: React.ReactNode; as?: 'h2' | 'h3' }) {
  return <Tag className="mb-4 font-display text-3xl md:text-4xl">{children}</Tag>
}
