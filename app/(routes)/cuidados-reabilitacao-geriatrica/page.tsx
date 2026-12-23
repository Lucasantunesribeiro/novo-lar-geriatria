import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/cuidados-reabilitacao-geriatrica', {
  title: 'Reabilitação Geriátrica em Porto Alegre | Novo Lar Geriatria',
  description: 'Reabilitação geriátrica em Porto Alegre após AVC ou cirurgia. Enfermagem 24h e terapia ocupacional, com fisioterapia e fonoaudiologia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
