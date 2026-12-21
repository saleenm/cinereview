import { pick } from '@/lib/pick'
import { Metadata } from 'next'
import Link from 'next/link'
import { LOCALES } from '@/lib/types'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { SITE_URL, localizedAlternates } from '@/lib/site'
import { setRequestLocale } from 'next-intl/server'

interface Props { params: Promise<{ locale: string }> }

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  setRequestLocale(locale)
  const isAr = locale === 'ar'
  return {
    title: pick(locale, 'من نحن | سينيريفيو', 'About Us | CineReview', 'Quiénes somos | CineReview'),
    description: pick(locale, 'تعرف على سينيريفيو — دليل أفلام بالعربية والإنجليزية والإسبانية', 'Learn about CineReview — a film guide in Arabic, English and Spanish', 'Conoce CineReview, una guía de películas en árabe, inglés y español'),
    alternates: localizedAlternates(locale, '/about'),
  }
}

const content: Record<string, { title: string; sections: { h: string; p: string }[] }> = {
  ar: {
    title: 'من نحن',
    sections: [
      { h: 'ما هو سينيريفيو؟', p: 'دليل أفلام بالعربية والإنجليزية والإسبانية. تجد لكل فيلم قصته وأبطاله ومخرجه وتقييمه، وقوائم بأفلام كل ممثل ومخرج.' },
      { h: 'من أين تأتي المعلومات؟', p: 'بيانات الأفلام وصورها وتقييم الجمهور من قاعدة TMDB. هذا الموقع يستخدم واجهة TMDB لكنه غير معتمد أو موثّق منها. الأفلام التي راجعناها بأنفسنا يظهر عليها «تقييم المحرر» مع نقاط القوة والضعف.' },
      { h: 'كيف نموّل الموقع؟', p: 'من الإعلانات وروابط الشراكة مثل أمازون. قد نحصل على عمولة عند الشراء دون تكلفة إضافية عليك، ولا يؤثر ذلك في التقييم.' },
      { h: 'تواصل معنا', p: 'لاحظت خطأ في معلومة أو ترجمة؟ اكتبه في قسم تقييمات الزوار أسفل صفحة الفيلم.' },
    ],
  },
  en: {
    title: 'About Us',
    sections: [
      { h: 'What is CineReview?', p: 'A film guide in Arabic, English and Spanish. Every film page has the plot, cast, director and rating, and every actor and director has a ranked list of films.' },
      { h: 'Where does the information come from?', p: "Film data, images and audience ratings come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. Films we reviewed ourselves show an editors' rating with strengths and weaknesses." },
      { h: 'How is the site funded?', p: 'Through ads and affiliate links such as Amazon. We may earn a commission when you buy, at no extra cost to you. It does not affect the ratings.' },
      { h: 'Contact', p: 'Spotted a mistake? Tell us in the visitor reviews section at the bottom of the film page.' },
    ],
  },
  es: {
    title: 'Quiénes somos',
    sections: [
      { h: '¿Qué es CineReview?', p: 'Una guía de películas en árabe, inglés y español. Cada ficha incluye sinopsis, reparto, director y nota, y cada actor y director tiene su lista de películas ordenada.' },
      { h: '¿De dónde sale la información?', p: 'Los datos, las imágenes y las notas del público proceden de TMDB. Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB. Las películas que hemos reseñado muestran la nota de la redacción.' },
      { h: '¿Cómo se financia?', p: 'Con anuncios y enlaces de afiliado como los de Amazon. Podemos recibir una comisión sin coste para ti, y no influye en las notas.' },
      { h: 'Contacto', p: '¿Has visto un error? Cuéntanoslo en las reseñas de visitantes, al final de la ficha de la película.' },
    ],
  },
}

function getContent(locale: string) {
  return content[locale] ?? content.en
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = getContent(locale)
  const isRTL = locale === 'ar'

  return (
    <>
      <Header locale={locale} />
      <main className="flex-1 bg-gray-950">
        <section className="bg-gray-950 border-b border-gray-800 py-12">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-black text-white mb-2">{c.title}</h1>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mt-3">
              <span>🎬</span>
              <span>CineReview</span>
            </div>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="space-y-8">
            {c.sections.map((s, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-black text-amber-400 mb-3">{s.h}</h2>
                <p className="text-gray-300 leading-relaxed">{s.p}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-4">
            <Link href={`/${locale}`}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-sm transition-colors">
              {pick(locale, 'الرئيسية', 'Home', 'Inicio')}
            </Link>
            <Link href={`/${locale}/privacy`}
              className="px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-semibold text-sm border border-gray-700 transition-colors">
              {pick(locale, 'سياسة الخصوصية', 'Privacy Policy', 'Política de privacidad')}
            </Link>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  )
}
