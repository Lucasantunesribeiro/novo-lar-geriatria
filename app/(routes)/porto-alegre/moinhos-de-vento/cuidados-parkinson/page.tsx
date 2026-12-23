import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/porto-alegre/moinhos-de-vento/cuidados-parkinson', {
  title: 'Cuidados para Parkinson em Moinhos de Vento, Porto Alegre | Novo Lar',
  description: 'Residencial em Moinhos de Vento especializado em Parkinson. Fisioterapia e fonoaudiologia conforme a necessidade e equipe técnica 24h por dia.',
})

export { generateMetadata }
export default PageComponent
