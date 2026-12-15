import { sanityReadOptions, sanityPageReadOptions, SANITY_PAGE_INDEX_OPTIONS } from './cache'
import {client, isSanityConfigured} from './client'
import {mockUnits, mockServices, mockTestimonials} from './mock-data'

/** 
 * Busca uma unidade pelo slug
 */
export async function getUnitBySlug(slug: string) {
  const fallbackUnit =
    mockUnits.find((unit) => {
      const slugValue = typeof unit.slug === 'string' ? unit.slug : unit.slug?.current
      return slugValue === slug
    }) || null

  if (!isSanityConfigured || !client) {
    // Retorna dados mockados quando Sanity não está configurado
    return fallbackUnit
  }

  const query = `*[_type == "unit" && slug.current == $slug][0]{
    _id,
    name,
    slug,
    phone,
    whatsapp,
    email,
    address,
    neighborhood,
    city,
    state,
    postalCode,
    coordinates,
    googlePlaceId,
    status,
    capacity,
    "featuredImage": featuredImage{
      asset->{
        _id,
        url,
        originalFilename
      },
      alt
    },
    "photos": photos[]{
      asset->{
        _id,
        url,
        originalFilename
      },
      alt,
      caption
    },
    description,
    features,
    longDescription,
    hours,
    "faq": faq[]{
      question,
      answer
    },
    seoTitle,
    seoDescription,
    "seoImage": seoImage{
      asset->{
        _id,
        url
      }
    },
    seoKeywords,
    "services": services[]->{
      _id,
      title,
      slug,
      description,
      icon
    },
    "team": team[]->{
      _id,
      name,
      role,
      photo {
        asset->{
          _id,
          url
        }
      },
      bio,
      specialties,
      certifications,
      crm
    }
  }`

  try {
    const unit = await client.fetch(query, { slug }, sanityReadOptions('unit'))
    return unit || fallbackUnit
  } catch (error) {
    console.error('Erro ao buscar unidade no Sanity, usando fallback:', error)
    return fallbackUnit
  }
}

/**
 * Busca o dicionário local de views do Sanity para ordenação do Blog
 */
export async function getPageViewsDictionary(): Promise<Record<string, number>> {
  if (!isSanityConfigured || !client) {
    return {}
  }

  try {
    const query = `*[_type == "pageView"]{ slug, views }`
    const results = await client.fetch<{ slug: string; views: number }[]>(query, {}, sanityReadOptions('pageView'))
    
    // Converter de array {slug, views} para { "slug": views } (dicionário rápido)
    return results.reduce((acc, curr) => {
      acc[curr.slug] = curr.views || 0
      return acc
    }, {} as Record<string, number>)
  } catch (error) {
    console.error('Erro ao buscar dicionário de page views:', error)
    return {}
  }
}

/**
 * Busca todas as unidades (para listagem)
 */
export async function getAllUnits() {
  if (!isSanityConfigured || !client) {
    // Retorna dados mockados quando Sanity não está configurado
    return mockUnits
  }

  const query = `*[_type == "unit"] | order(name asc){
    _updatedAt,
    _id,
    name,
    slug,
    phone,
    whatsapp,
    address,
    neighborhood,
    status,
    description,
    "featuredImage": featuredImage{
      asset->{
        _id,
        url,
        originalFilename
      },
      alt
    },
    "photo": photos[0]{
      asset->{
        _id,
        url,
        originalFilename
      },
      alt
    }
  }`

  try {
    const units = await client.fetch(query, {}, sanityReadOptions('unit'))

    if (!units || units.length === 0) {
      return mockUnits
    }

    return units
  } catch (error) {
    console.error('Erro ao listar unidades no Sanity, usando fallback:', error)
    return mockUnits
  }
}

/**
 * Busca configurações globais do site (SINGLETON)
 * @cache 1 hora
 */
export async function getSiteSettings() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "siteSettings"][0]{
    _id,
    siteName,
    siteUrl,
    defaultMetaDescription,
    globalPhone,
    globalWhatsapp,
    globalEmail,
    socialLinks,
    topLinks,
    footerLinks,
    contactInfo,
    "logo": logo{
      asset->{
        _id,
        url
      }
    },
    "favicon": favicon{
      asset->{
        _id,
        url
      }
    },
    "defaultOgImage": defaultOgImage{
      asset->{
        _id,
        url
      }
    },
    googleAnalyticsId,
    googleTagManagerId,
    facebookPixelId
  }`

  try {
    return await client.fetch(query, {}, sanityReadOptions('siteSettings'))
  } catch (error) {
    console.error('Erro ao buscar configurações do site:', error)
    return null
  }
}

/**
 * Busca todos os serviços
 */
export async function getAllServices() {
  if (!isSanityConfigured || !client) {
    // Retorna dados mockados quando Sanity não está configurado
    return mockServices
  }

  const query = `*[_type == "service"] | order(title asc){
    ${SERVICE_FIELDS},
    "unitAvailability": unitAvailability[]->{
      _id,
      name,
      slug
    },
    "category": category->{
      _id,
      title,
      slug,
      description,
      icon
    }
  }`

  return await client.fetch(query, {}, sanityReadOptions('service', 'serviceCategory'))
}

/**
 * Busca depoimentos (opcionalmente por unidade)
 */
export async function getTestimonials(unitSlug?: string) {
  if (!isSanityConfigured || !client) {
    // Retorna dados mockados quando Sanity não está configurado
    if (unitSlug) {
      return mockTestimonials.filter(t => t.unit.slug.current === unitSlug)
    }
    return mockTestimonials
  }

  const filter = unitSlug
    ? `*[_type == "testimonial" && unit->slug.current == $unitSlug]`
    : `*[_type == "testimonial"]`

  const query = `${filter} | order(publishedAt desc){
    _id,
    name,
    role,
    rating,
    text,
    "photo": photo{
      asset->{
        _id,
        url
      }
    },
    videoUrl,
    publishedAt,
    "unit": unit->{
      _id,
      name,
      slug
    }
  }`

  return await client.fetch(query, unitSlug ? { unitSlug } : {}, sanityReadOptions('testimonial', 'unit'))
}

/**
 * Busca posts do blog (com paginação opcional)
 */
export async function getBlogPosts(limit: number = 15, offset: number = 0) {
  if (!isSanityConfigured || !client) {
    return []
  }

  const query = `*[_type == "blogPost"] | order(publishedAt desc) [$offset...$end]{
    _id,
    title,
    slug,
    excerpt,
    category,
    readTime,
    "coverImage": {
      "_id": coverImage.asset->_id,
      "url": coalesce(coverImage.asset->url, coverImagePath),
      "alt": coalesce(coverImage.alt, title)
    },
    publishedAt,
    "author": {
      "_id": author->_id,
      "name": coalesce(author->name, authorName),
      "photo": author->photo{
        asset->{
          _id,
          url
        }
      }
    }
  }`

  const end = offset + limit
  return await client.fetch(query, { offset, end }, sanityReadOptions('blogPost', 'teamMember'))
}

/**
 * Busca um post do blog pelo slug
 */
export async function getBlogPostBySlug(slug: string) {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "blogPost" && slug.current == $slug][0]{
    _id,
    _updatedAt,
    title,
    slug,
    excerpt,
    content,
    category,
    readTime,
    "coverImage": {
      "_id": coverImage.asset->_id,
      "url": coalesce(coverImage.asset->url, coverImagePath),
      "alt": coalesce(coverImage.alt, title)
    },
    publishedAt,
    seo,
    "author": {
      "_id": author->_id,
      "name": coalesce(author->name, authorName),
      "role": author->role,
      "photo": author->photo{
        asset->{
          _id,
          url
        }
      }
    }
  }`

  return await client.fetch(query, { slug }, sanityReadOptions('blogPost', 'teamMember'))
}

export async function getAllBlogPostSlugs() {
  if (!isSanityConfigured || !client) {
    return []
  }

  const query = `*[_type == "blogPost" && defined(slug.current)]{"slug": slug.current, _updatedAt}`
  return client.fetch<Array<{slug: string; _updatedAt?: string}>>(query, {}, sanityReadOptions('blogPost'))
}

const SERVICE_FIELDS = `
  _id,
  title,
  slug,
  description,
  subtitle,
  summary,
  detailParagraphs,
  highlights,
  "heroImageUrl": coalesce(heroImage.asset->url, heroImagePath),
  heroImageAlt,
  "gallery": gallery[]{
    "_key": _key,
    "src": coalesce(image.asset->url, imagePath),
    alt
  },
  seo,
  icon,
  featured
`

export async function getServiceBySlug(slug: string) {
  if (!isSanityConfigured || !client) {
    return mockServices.find((service) => service.slug.current === slug) || null
  }

  const query = `*[_type == "service" && slug.current == $slug][0]{${SERVICE_FIELDS},
    "category": category->{
      _id,
      title,
      slug,
      description,
      icon
    }
  }`
  return client.fetch(query, {slug}, sanityReadOptions('service', 'serviceCategory'))
}

export async function getAllServiceSlugs() {
  if (!isSanityConfigured || !client) {
    return mockServices.map((service) => ({slug: service.slug.current}))
  }

  const query = `*[_type == "service"]{slug, _updatedAt}`
  return client.fetch<{slug: {current: string}; _updatedAt?: string}[]>(query, {}, sanityReadOptions('service'))
}

const UNIT_CARD_FIELDS = `
  _id,
  name,
  slug,
  phone,
  whatsapp,
  address,
  neighborhood,
  status,
  "image": coalesce(featuredImage.asset->url, photos[0].asset->url),
  "imageAlt": coalesce(featuredImage.alt, photos[0].alt)
`

const SERVICE_CARD_FIELDS = `
  _id,
  title,
  slug,
  description,
  subtitle,
  summary,
  highlights,
  icon,
  featured,
  "heroImageUrl": coalesce(heroImage.asset->url, heroImagePath),
  heroImageAlt
`

const TESTIMONIAL_FIELDS = `
  _id,
  name,
  role,
  rating,
  text,
  publishedAt,
  "unit": unit->{_id, name, slug}
`

const BLOG_CARD_FIELDS = `
  _id,
  title,
  slug,
  excerpt,
  category,
  publishedAt,
  readTime,
  "coverImage": {
    "url": coalesce(coverImage.asset->url, coverImagePath),
    "alt": coalesce(coverImage.alt, title)
  },
  "author": {
    "_id": author->_id,
    "name": coalesce(author->name, authorName)
  }
`

const IMAGEM_BLOCO = `{
  "url": arquivo.asset->url,
  alt,
  estilo
}`

/**
 * Blocos espelho das paginas com layout proprio.
 * Projetamos todos os nomes de campo de imagem que existem nos blocos; num
 * bloco que nao tem aquele campo o GROQ devolve null, e o componente cai no
 * valor que ja usava.
 */
const BLOCOS_PROJECTION = `
  blocos[]{
    ...,
    imagem${IMAGEM_BLOCO},
    imagem1${IMAGEM_BLOCO},
    imagem2${IMAGEM_BLOCO},
    imagem3${IMAGEM_BLOCO},
    imagem4${IMAGEM_BLOCO},
    pilares[]{
      ...,
      imagem${IMAGEM_BLOCO}
    },
    unidades[]{
      ...,
      imagem${IMAGEM_BLOCO}
    },
    modalidades[]{
      ...
    },
    beneficios[]{
      ...
    },
    numeros[]{
      ...
    },
    destaques[]{
      ...
    },
    cartoes[]{
      ...,
      imagem${IMAGEM_BLOCO}
    },
    depoimentos[]{
      ...
    },
    linksApoio[]{
      ...
    },
    // Referencias escolhidas no bloco (unidades, servicos, artigos,
    // depoimentos). Num bloco sem esse campo o GROQ devolve null e o
    // componente cai na lista completa, como sempre foi.
    "itensUnidade": select(_type == "homeUnidades" => itens[]->{${UNIT_CARD_FIELDS}}),
    "itensDepoimento": select(_type == "homeDepoimentos" => itens[]->{${TESTIMONIAL_FIELDS}}),
    "itensServico": select(
      _type == "homeServicos" => itens[]->{${SERVICE_CARD_FIELDS}},
      _type == "servicosLista" => itens[]->{${SERVICE_CARD_FIELDS}}
    ),
    "itensArtigo": select(
      _type == "homeBlog" => itens[]->{${BLOG_CARD_FIELDS}},
      _type == "paginaListaBlog" => itens[]->{${BLOG_CARD_FIELDS}}
    ),
    paragrafos,
    valores,
    itens,
    imagens[]{
      "url": arquivo.asset->url,
      alt
    }
  }
`

const PAGE_PROJECTION = `
  _updatedAt,
  _id,
  ${BLOCOS_PROJECTION},
  title,
  path,
  indexable,
  primaryIntent,
  cluster,
  lastReviewedAt,
  serviceSchema{
    name,
    description,
    areaServed
  },
  seo{
    title,
    description,
    keywords,
    "ogImage": ogImage{
      "url": asset->url
    }
  },
  sections[]{
    ...,
    // Foto de fundo do topo das paginas SEO: o spread acima traz so a
    // referencia do arquivo, entao aqui resolvemos para o endereco da imagem.
    "imagemFundo": select(
      _type == "seoHeroSection" => { "asset": { "url": imagemFundo.asset->url } }
    ),
    "slides": select(
      _type == "heroSection" => slides[]{
        "_key": _key,
        "url": coalesce(image.asset->url, imagePath),
        "alt": coalesce(alt, image.alt)
      }
    ),
    "cards": select(
      _type == "featureCardsSection" => cards[]{
        ...,
        "image": image.asset->{
          "url": url,
          "alt": alt
        }
      }
    ),
    "images": select(
      _type == "gallerySection" => images[]{
        "_key": _key,
        "url": coalesce(galleryImage.asset->url, galleryImage.imagePath),
        "alt": galleryImage.alt,
        "caption": galleryImage.caption
      }
    ),
    "faq": select(
      _type == "faqSection" => faqs[]{question, answer}
    ),
    "unitsResolved": select(
      _type == "unitsSection" => select(
        mode == "selected" => units[]->{${UNIT_CARD_FIELDS}},
        mode == "all" => *[_type == "unit"]{${UNIT_CARD_FIELDS}}
      )
    ),
    "servicesResolved": select(
      _type == "servicesSection" => select(
        mode == "selected" => services[]->{${SERVICE_CARD_FIELDS}},
        mode == "featured" => *[_type == "service" && featured == true]{${SERVICE_CARD_FIELDS}},
        mode == "all" => *[_type == "service"]{${SERVICE_CARD_FIELDS}}
      )
    ),
    "testimonialsResolved": select(
      _type == "testimonialsSection" => select(
        mode == "manual" => testimonials[]->{${TESTIMONIAL_FIELDS}}
      )
    ),
    "postsResolved": select(
      _type == "blogPostsSection" => select(
        mode == "selected" => posts[]->{${BLOG_CARD_FIELDS}},
        mode == "latest" => *[_type == "blogPost"] | order(publishedAt desc)[0...3]{${BLOG_CARD_FIELDS}}
      )
    )
  }
`

export function getExpectedPageIdsFromPath(path: string): string[] {
  const cleanPath = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '-')
  return [
    `page-${cleanPath}`,
    `seo-page-${cleanPath}`,
    `drafts.page-${cleanPath}`,
    `drafts.seo-page-${cleanPath}`,
  ]
}

export async function getPageByPath(path: string) {
  if (!isSanityConfigured || !client) {
    return null
  }

  const ids = getExpectedPageIdsFromPath(path)
  const query = `*[_type == "page" && (path == $path || _id in $ids) && published != false][0]{${PAGE_PROJECTION}}`
  return client.fetch(query, {path, ids}, sanityPageReadOptions(path))
}

export async function getAllPagePaths() {
  if (!isSanityConfigured || !client) {
    return []
  }

  const query = `*[_type == "page" && published != false]{path}`
  return client.fetch<{path: string}[]>(query, {}, SANITY_PAGE_INDEX_OPTIONS)
}

export async function getAllPublishedPageEntries() {
  if (!isSanityConfigured || !client) {
    return []
  }

  const query = `*[_type == "page" && published != false && indexable != false && defined(path)]{
    path,
    _updatedAt
  }`

  return client.fetch<Array<{path: string; _updatedAt?: string}>>(query, {}, SANITY_PAGE_INDEX_OPTIONS)
}

/**
 * Busca a página de FAQ (singleton)
 */
export async function getFaqPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "faqPage"][0]{
    _id,
    title,
    hero,
    faqs,
    ctaSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('faqPage'))
}

/**
 * Busca a página de Contato (singleton)
 */
export async function getContactPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "contactPage"][0]{
    _id,
    title,
    hero,
    formLabels,
    unitsSection,
    phoneCtaSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('contactPage'))
}

/**
 * Busca a página de Depoimentos (singleton)
 */
export async function getTestimonialsPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "testimonialsPage"][0]{
    _id,
    title,
    hero,
    ratingSection,
    featuredSection,
    moreTestimonialsSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('testimonialsPage'))
}

/**
 * Busca a página de Obrigado (singleton)
 */
export async function getThankYouPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "thankYouPage"][0]{
    _id,
    title,
    hero,
    badges,
    contactTime,
    backButton,
    quickActionsSection,
    exploreSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('thankYouPage'))
}

/**
 * Busca a Política de Privacidade (singleton)
 */
export async function getPrivacyPolicy() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "privacyPolicy"][0]{
    _id,
    title,
    lastUpdated,
    hero,
    highlights,
    sections,
    contactInfo,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('privacyPolicy'))
}

/**
 * Busca os Termos de Uso (singleton)
 */
export async function getTermsOfService() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "termsOfService"][0]{
    _id,
    title,
    lastUpdated,
    hero,
    sections,
    contactInfo,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('termsOfService'))
}

/**
 * Busca a página de Atividades (singleton)
 */
export async function getActivitiesPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "activitiesPage"][0]{
    _id,
    title,
    hero,
    activityTypes,
    diverseSection,
    cognitiveSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('activitiesPage'))
}

/**
 * Busca a página de Equipe (singleton)
 */
export async function getTeamPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "teamPage"][0]{
    _id,
    title,
    hero,
    specialists,
    presentationSection,
    differentialSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('teamPage', 'teamMember'))
}

/**
 * Busca a página de Estrutura (singleton)
 */
export async function getStructurePage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "structurePage"][0]{
    _id,
    title,
    hero,
    features,
    mainSection,
    highlightsSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('structurePage'))
}

/**
 * Busca a página Home (singleton)
 */
export async function getHomePage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "homePage"][0]{
    _id,
    title,
    hero,
    aboutSection,
    featuresSection,
    unitsSection,
    servicesSection,
    testimonialsSection,
    blogSection,
    ctaSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('homePage'))
}

/**
 * Busca a página Sobre (singleton)
 */
export async function getAboutPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "aboutPage"][0]{
    _id,
    title,
    hero,
    highlightsSection,
    experienceSection,
    gallerySection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('aboutPage'))
}

/**
 * Busca a página A Novo Lar (singleton)
 */
export async function getAboutNovoLarPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "aboutNovoLarPage"][0]{
    _id,
    title,
    hero,
    mainContent,
    timelineSection,
    valuesSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('aboutNovoLarPage'))
}

/**
 * Busca a página Fotos (singleton)
 */
export async function getPhotosPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "photosPage"][0]{
    _id,
    title,
    hero,
    galleries[]{
      "unit": unit->{_id, name, slug},
      photos[]{
        "url": asset->url,
        alt,
        caption,
        category
      }
    },
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('photosPage', 'unit'))
}

/**
 * Busca a página Localização (singleton)
 */
export async function getLocationPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "locationPage"][0]{
    _id,
    title,
    hero,
    introSection,
    mapSection,
    ctaSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('locationPage'))
}

/**
 * Busca a página Serviços Index (singleton)
 */
export async function getServicesIndexPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "servicesIndexPage"][0]{
    _id,
    title,
    hero,
    statsSection,
    supportSection,
    careProgramsSection,
    journeySection,
    unitsSection,
    contactSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('servicesIndexPage'))
}

/**
 * Busca a página Blog Index (singleton)
 */
export async function getBlogIndexPage() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "blogIndexPage"][0]{
    _id,
    title,
    hero,
    featuredSection,
    allPostsSection,
    seo
  }`

  return await client.fetch(query, {}, sanityReadOptions('blogIndexPage'))
}

/**
 * Busca configurações do Header (SINGLETON)
 * Inclui: logo, topBar, mainNavigation com dropdowns, contactButtons, unitsDropdown
 * @cache 1 hora
 */
export async function getHeaderConfig() {
  if (!isSanityConfigured || !client) {
    return null
  }

  // coalesce(): usa o header referenciado em "Dados da empresa"; se ninguem
  // amarrou a referencia, cai no documento "Menu do topo" avulso do Studio.
  const query = `*[_type == "siteSettings"][0]{
    "headerConfig": coalesce(headerConfig->, *[_type == "headerConfig"][0]){
      _id,
      "logo": logo{
        asset->{
          _id,
          url
        }
      },
      showTopBar,
      topBarText,
      topBarLinks[]{
        label,
        href
      },
      topBarBusinessHours,
      mainNavigation[]{
        type,
        label,
        href,
        customDropdownItems[]{
          label,
          href,
          description
        }
      },
      showPhoneButton,
      phoneButtonLabel,
      phones[]{
        unidade,
        label,
        href
      },
      logoHeight,
      logoAlt,
      showWhatsappButton,
      whatsappButtonLabel,
      whatsappNumber,
      whatsappDefaultMessage,
      showUnitsDropdown,
      unitsDropdownLabel,
      unitsDropdownItems[]{
        label,
        href
      },
      mobileMenuTitle,
      alturaBarra,
      estiloTopo,
      estiloMenu,
      estiloBotoes,
      corFundoTopo,
      corFundoMenu
    },
    globalPhone,
    globalWhatsapp,
    globalEmail
  }`

  try {
    return await client.fetch(query, {}, sanityReadOptions('siteSettings', 'headerConfig'))
  } catch (error) {
    console.error('Erro ao buscar configurações do header:', error)
    return null
  }
}

/**
 * Busca configurações do Footer (SINGLETON)
 * Inclui: logo, columns (links/contact/units/social), bottomSection
 * @cache 60 segundos
 */
export async function getFooterConfig() {
  if (!isSanityConfigured || !client) {
    return null
  }

  // coalesce(): usa o rodape referenciado em "Dados da empresa"; se ninguem
  // amarrou a referencia, cai no documento "Rodape do site" avulso do Studio.
  const query = `*[_type == "siteSettings"][0]{
    "footerConfig": coalesce(footerConfig->, *[_type == "footerConfig"][0]){
      _id,
      "logo": logo{
        asset->{
          _id,
          url
        }
      },
      logoAlt,
      estiloLogo,
      descricao,
      mostrarTelefone,
      telefoneTexto,
      telefoneLink,
      mostrarEmail,
      emailTexto,
      colunas[]{
        titulo,
        links[]{
          label,
          href
        }
      },
      mostrarUnidades,
      tituloUnidades,
      linksUnidades[]{
        label,
        href
      },
      facebook,
      instagram,
      textoCopyright,
      mostrarAno,
      estiloTitulos,
      estiloLinks,
      estiloDescricao,
      corDeFundo
    },
    globalPhone,
    globalWhatsapp,
    globalEmail,
    socialLinks
  }`

  try {
    return await client.fetch(query, {}, sanityReadOptions('siteSettings', 'footerConfig'))
  } catch (error) {
    console.error('Erro ao buscar configurações do footer:', error)
    return null
  }
}

/**
 * Textos que aparecem em varias paginas (formulario, cookies, 404, obrigado).
 * Campo vazio => o componente usa o texto que ja tinha.
 */
export async function getTextosGlobais() {
  if (!isSanityConfigured || !client) {
    return null
  }

  const query = `*[_type == "textosGlobais"][0]`

  try {
    return await client.fetch(query, {}, sanityReadOptions('textosGlobais'))
  } catch (error) {
    console.error('Erro ao buscar textos globais:', error)
    return null
  }
}
