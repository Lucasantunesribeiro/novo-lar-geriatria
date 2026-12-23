import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/cuidados-idosos-acamados', {
  title: 'Cuidados para Idosos Acamados em Porto Alegre | Novo Lar Geriatria',
  description: 'Cuidado especializado para idosos acamados em Porto Alegre. Prevenção de escaras, higiene e mobilização com equipe 24h e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
