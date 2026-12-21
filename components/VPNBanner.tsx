import { VPN_OFFERS } from '@/lib/affiliates'

const LABELS: Record<string, { title: string; subtitle: string; cta: string; disclosure: string }> = {
  ar: {
    title: 'احمِ اتصالك وأنت تشاهد خارج البيت',
    subtitle: 'يشفّر NordVPN اتصالك في شبكات الواي فاي العامة والفنادق والمطارات.',
    cta: 'تعرّف على NordVPN',
    disclosure: 'رابط شراكة: قد نحصل على عمولة دون تكلفة إضافية عليك.',
  },
  en: {
    title: 'Protect your connection when you watch away from home',
    subtitle: 'NordVPN encrypts your traffic on public, hotel and airport Wi-Fi.',
    cta: 'See NordVPN',
    disclosure: 'Affiliate link: we may earn a commission at no extra cost to you.',
  },
  es: {
    title: 'Protege tu conexión cuando ves películas fuera de casa',
    subtitle: 'NordVPN cifra tu tráfico en redes wifi públicas, de hoteles y aeropuertos.',
    cta: 'Ver NordVPN',
    disclosure: 'Enlace de afiliado: podemos recibir una comisión sin coste para ti.',
  },
}

interface Props {
  locale?: string
  variant?: 'sidebar' | 'banner' | 'compact'
}

export default function VPNBanner({ locale = 'en', variant = 'sidebar' }: Props) {
  const l = LABELS[locale] || LABELS.en
  return (
    <aside className="rounded-2xl border border-blue-500/20 bg-[#0a1120] p-6">
      <div className={variant === 'banner' ? 'flex flex-col items-center gap-5 sm:flex-row' : 'space-y-4'}>
        <div className="flex-1">
          <h3 className="mb-1 font-black text-white">{l.title}</h3>
          <p className="text-sm text-gray-400">{l.subtitle}</p>
        </div>
        <a href={VPN_OFFERS[0].getUrl()} target="_blank" rel="sponsored nofollow noopener noreferrer"
          className="inline-block rounded-xl bg-[#3b6fe0] px-5 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-[#4687FF]">
          {l.cta}
        </a>
      </div>
      <p className="mt-4 text-xs text-gray-500">{l.disclosure}</p>
    </aside>
  )
}
