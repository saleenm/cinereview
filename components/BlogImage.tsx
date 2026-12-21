'use client'

import { useState } from 'react'
import { Clapperboard } from 'lucide-react'

interface Props {
  src: string
  alt: string
  className?: string
  sizes?: string
  priority?: boolean
}

export default function BlogImage({ src, alt, className }: Props) {
  const [broken, setBroken] = useState(false)

  if (broken || !src) {
    return (
      <div
        className={`absolute inset-0 bg-velvet-deep flex items-center justify-center ${className ?? ''}`}
        aria-label={alt}
      >
        <Clapperboard size={34} className="text-white/40" aria-hidden />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`absolute inset-0 w-full h-full object-cover ${className ?? ''}`}
      onError={() => setBroken(true)}
      loading="lazy"
    />
  )
}
