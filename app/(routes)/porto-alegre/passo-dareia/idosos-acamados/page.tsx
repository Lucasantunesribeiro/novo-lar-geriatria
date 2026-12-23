import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/porto-alegre/passo-dareia/idosos-acamados', {
  title: 'Cuidados para Idosos Acamados no Passo da Areia, Porto Alegre | Novo Lar',
  description: 'Cuidado para idosos acamados na Novo Lar Passo d\'Areia, em Porto Alegre. Prevenção de escaras, enfermagem 24h e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
