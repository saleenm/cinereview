import Link from 'next/link'

/** Every inner page opens the same way: big title, one line under it, optional links beside it. */
export default function PageHead({ title, sub, crumb, children }: { title: string; sub?: React.ReactNode; crumb?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-7 pt-8 md:pt-12">
      {crumb && <Link href={crumb.href} className="inline-flex min-h-11 items-center font-semibold text-gray-400 underline-offset-4 hover:text-white hover:underline">{crumb.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h1 className="font-display text-[clamp(2.7rem,10vw,5.2rem)] text-white">{title}</h1>
        {children}
      </div>
      {sub && <p className="mt-2 max-w-2xl text-lg text-gray-400">{sub}</p>}
    </div>
  )
}
