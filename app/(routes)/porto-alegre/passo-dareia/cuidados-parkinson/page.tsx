import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/porto-alegre/passo-dareia/cuidados-parkinson', {
  title: 'Cuidados para Parkinson no Passo da Areia, Porto Alegre | Novo Lar Geriatria',
  description: 'Residencial especializado em Parkinson no Passo d\'Areia, Zona Norte de Porto Alegre. Apoio à mobilidade, médico geriatra e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
