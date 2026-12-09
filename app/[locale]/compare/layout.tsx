import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  robots: { index: false, follow: true },
}

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  // The page reads useSearchParams(), which needs a Suspense boundary when prerendered
  return <Suspense fallback={<div className="min-h-screen" />}>{children}</Suspense>
}
