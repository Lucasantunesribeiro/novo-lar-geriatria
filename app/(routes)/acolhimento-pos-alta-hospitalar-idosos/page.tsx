import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/acolhimento-pos-alta-hospitalar-idosos', {
  title: 'Acolhimento Pós-Alta Hospitalar para Idosos | Novo Lar Geriatria Porto Alegre',
  description: 'Acolhimento pós-alta hospitalar para idosos em Porto Alegre. Recuperação segura com enfermagem, médico geriatra e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
