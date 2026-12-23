import { type Thing, type WithContext } from 'schema-dts'
import { SITE_URL, toAbsoluteUrl } from '@/lib/seo/metadata'
import { UNITS, getUnitPath } from '@/lib/site-data'
import { toInternationalPhone } from '@/components/seo/LocalBusinessSchema'

interface JsonLdProps<T extends Thing> {
  data: WithContext<T>
}

export default function JsonLd<T extends Thing>({ data }: JsonLdProps<T>) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

// Schema para LocalBusiness (Unidades)
export function LocalBusinessSchema({
  name,
  address,
  phone,
  url,
  image,
  description,
  priceRange = '$$',
  latitude,
  longitude,
}: {
  name: string
  address: {
    streetAddress: string
    addressLocality: string
    addressRegion: string
    postalCode?: string
    addressCountry?: string
  }
  phone: string
  url: string
  image?: string[]
  description: string
  priceRange?: string
  latitude?: number
  longitude?: number
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name,
    description,
    url,
    telephone: phone,
    priceRange,
    address: {
      '@type': 'PostalAddress',
      ...address,
      addressCountry: address.addressCountry || 'BR',
    },
    ...(image && image.length > 0 && { image }),
    ...(latitude &&
      longitude && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude,
          longitude,
        },
      }),
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    medicalSpecialty: ['Geriatrics'],
  }

  return <JsonLd data={schema} />
}

// Schema para Website
export function WebSiteSchema({
  name = 'Novo Lar Geriatria',
  url = SITE_URL,
  description = 'Rede de clínicas geriátricas em Porto Alegre com cuidado especializado, equipe multidisciplinar e ambientes acolhedores.',
  searchUrl,
}: {
  name?: string
  url?: string
  description?: string
  searchUrl?: string
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url,
    description,
    ...(searchUrl && {
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${searchUrl}?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    }),
  }

  return <JsonLd data={schema} />
}

// Schema para Organization
export function OrganizationSchema({
  name = 'Novo Lar Geriatria',
  url = SITE_URL,
  logo,
  description = 'Hospedagem assistida com qualidade e cuidado humanizado para idosos.',
  contactPhone,
  contactEmail,
  sameAs = [],
}: {
  name?: string
  url?: string
  logo?: string
  description?: string
  contactPhone?: string
  contactEmail?: string
  sameAs?: string[]
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    // Mesmo @id que as unidades usam em parentOrganization.
    '@id': `${SITE_URL}/#organization`,
    name,
    url,
    logo,
    description,
    // "Empresa gaúcha fundada em 1994" (components/about/AboutHistorySection.tsx).
    foundingDate: '1994',
    // As 3 unidades, de lib/site-data.ts (fonte estática: não depende do Sanity).
    subOrganization: UNITS.map((unit) => ({
      '@type': 'NursingHome',
      // Mesmo endereço e @id que o LocalBusinessSchema da página da unidade.
      '@id': `${SITE_URL}${getUnitPath(unit.slug)}#unidade`,
      name: `Novo Lar Geriatria - ${unit.title}`,
      url: `${SITE_URL}${getUnitPath(unit.slug)}`,
      telephone: toInternationalPhone(unit.phoneDisplay) || unit.phoneDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress: unit.address.split(' - ')[0],
        addressLocality: 'Porto Alegre',
        addressRegion: 'RS',
        addressCountry: 'BR',
      },
    })),
    ...(contactPhone && {
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: contactPhone,
        contactType: 'customer service',
        areaServed: 'BR',
        availableLanguage: 'Portuguese',
      },
    }),
    ...(contactEmail && { email: contactEmail }),
    ...(sameAs.length > 0 && { sameAs }),
  }

  return <JsonLd data={schema} />
}

// Schema para FAQPage
export function FAQPageSchema({
  faqs,
}: {
  faqs: Array<{ question: string; answer: string }>
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  return <JsonLd data={schema} />
}

// Schema para BreadcrumbList
export function BreadcrumbSchema({
  items,
}: {
  items: Array<{ name: string; url: string }>
}) {
  if (!items || items.length === 0) {
    return null
  }

  let hasInvalidItem = false
  const itemListElement = []

  for (let index = 0; index < items.length; index++) {
    const item = items[index]
    if (!item || !item.name) {
      hasInvalidItem = true
      console.error(`BreadcrumbSchema: Item inválido ou nulo na posição ${index + 1}.`)
      break
    }

    let urlPath = item.url ? item.url.trim() : ''

    // Se for o primeiro item (Home) e a URL estiver vazia, assumimos a raiz do site
    if (urlPath === '' && index === 0) {
      urlPath = '/'
    }

    // Validação de URL/caminho inválido
    if (urlPath === '' || urlPath === '#' || urlPath.startsWith('javascript:')) {
      hasInvalidItem = true
      console.error(
        `BreadcrumbSchema: O item "${item.name}" na posição ${index + 1} possui uma URL vazia ou inválida ("${item.url}"). O BreadcrumbList de dados estruturados desta página não será renderizado.`
      )
      break
    }

    let absoluteUrl = urlPath
    if (!urlPath.startsWith('http://') && !urlPath.startsWith('https://')) {
      // Garante que caminhos relativos comecem com / para o toAbsoluteUrl funcionar corretamente
      const formattedPath = urlPath.startsWith('/') ? urlPath : `/${urlPath}`
      absoluteUrl = toAbsoluteUrl(formattedPath)
    }

    // Limpa barra final de URLs absolutas (ex: https://geriatrianovolar.com.br/ -> https://geriatrianovolar.com.br)
    // Sem afetar o protocolo (ex: https://)
    if (absoluteUrl.endsWith('/') && !absoluteUrl.endsWith('://')) {
      absoluteUrl = absoluteUrl.slice(0, -1)
    }

    itemListElement.push({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl,
    })
  }

  if (hasInvalidItem) {
    return null
  }

  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  }

  return <JsonLd data={schema} />
}

// Schema para Service
export function ServiceSchema({
  name,
  description,
  provider,
  areaServed,
  url,
}: {
  name: string
  description: string
  provider?: string
  areaServed?: string
  url?: string
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    provider: {
      '@type': 'Organization',
      name: provider || 'Novo Lar Geriatria',
      url: SITE_URL,
    },
    areaServed: {
      '@type': 'City',
      name: areaServed || 'Porto Alegre',
      '@id': 'https://www.wikidata.org/wiki/Q40269',
    },
    serviceType: 'Geriatric Care',
    ...(url && { url }),
  }

  return <JsonLd data={schema} />
}

// Schema para BlogPosting (artigo)
export function ArticleSchema({
  title,
  description,
  url,
  imageUrl,
  datePublished,
  dateModified,
  author,
}: {
  title: string
  description: string
  url: string
  imageUrl?: string
  datePublished: string
  /** Sem data de atualização no conteúdo, repete a de publicação. */
  dateModified?: string
  author: string
}) {
  const baseUrl = SITE_URL
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    datePublished,
    dateModified: dateModified || datePublished,
    // "Equipe Novo Lar" é a empresa, não uma pessoa.
    author:
      author === 'Equipe Novo Lar'
        ? { '@type': 'Organization', name: author, url: baseUrl }
        : { '@type': 'Person', name: author },
    publisher: {
      '@type': 'Organization',
      name: 'Novo Lar Geriatria',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/Novo-Lar-Logo-7.png`,
      },
    },
    ...(imageUrl && {
      image: {
        '@type': 'ImageObject',
        url: imageUrl.startsWith('http') ? imageUrl : `${baseUrl}${imageUrl}`,
      },
    }),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  }

  return <JsonLd data={schema} />
}

// Schema para AggregateRating
export function AggregateRatingSchema({
  ratingValue,
  reviewCount,
  bestRating = 5,
  worstRating = 1,
}: {
  ratingValue: number
  reviewCount: number
  bestRating?: number
  worstRating?: number
}) {
  const schema: WithContext<any> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Novo Lar Geriatria',
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue,
      reviewCount,
      bestRating,
      worstRating,
    },
  }

  return <JsonLd data={schema} />
}
