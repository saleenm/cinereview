'use client'

import { useLocale } from 'next-intl'
import { pick } from '@/lib/pick'
import { Link2, Share2 } from 'lucide-react'

import { useState } from 'react'

interface Props {
  title: string
  url?: string
  poster?: string
}

export default function ShareButton({ title, url, poster }: Props) {
  const locale = useLocale()
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
  const text = `${title} — CineReview`

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: text, url: shareUrl })
        return
      } catch { /* user cancelled */ }
    }
    setOpen(true)
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareLinks = [
    {
      label: 'Twitter / X',
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      color: 'hover:bg-gray-800',
    },
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      color: 'hover:bg-gray-800',
    },
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(text + ' ' + shareUrl)}`,
      color: 'hover:bg-gray-800',
    },
    {
      label: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`,
      color: 'hover:bg-gray-800',
    },
  ]

  return (
    <div className="relative">
      <button
        onClick={handleNativeShare}
        className="btn-ghost w-full"
      >
        <span className="mx-auto flex items-center gap-2">
          <Share2 size={17} aria-hidden />{pick(locale, 'شارك', 'Share', 'Compartir')}
        </span>
      </button>

      {open && (
        <div className="absolute bottom-full mb-2 start-0 end-0 z-50 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl p-4 space-y-2 min-w-[200px]">
          <p className="mb-2 font-semibold">{pick(locale, 'شارك عبر', 'Share via', 'Compartir en')}</p>
          {shareLinks.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-sm text-white ${s.color}`}
            >
              {s.label}
            </a>
          ))}
          <hr className="border-gray-800" />
          <button
            onClick={copyLink}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-amber-900/30 transition-colors text-sm text-white w-full"
          >
            <Link2 size={17} aria-hidden />{copied ? pick(locale, 'تم النسخ', 'Copied', 'Copiado') : pick(locale, 'نسخ الرابط', 'Copy link', 'Copiar enlace')}
          </button>
          <button
            onClick={() => setOpen(false)}
            aria-label={pick(locale, "إغلاق", "Close", "Cerrar")} className="absolute end-1 top-1 size-11 text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
