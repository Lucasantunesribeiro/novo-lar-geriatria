import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/clinica-para-idosos-em-porto-alegre', {
  title: 'Clínica para Idosos em Porto Alegre | Novo Lar Geriatria',
  description: 'Clínica residencial para idosos em Porto Alegre com médico geriatra, enfermagem 24h, cuidados por grau de dependência e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
