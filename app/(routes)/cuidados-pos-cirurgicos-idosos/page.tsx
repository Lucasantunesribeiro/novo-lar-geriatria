import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/cuidados-pos-cirurgicos-idosos', {
  title: 'Cuidados Pós-Cirúrgicos para Idosos em Porto Alegre | Novo Lar Geriatria',
  description: 'Cuidados pós-cirúrgicos para idosos em Porto Alegre. Recuperação segura com enfermagem 24h, acompanhamento médico e fisioterapia conforme a necessidade.',
})

export { generateMetadata }
export default PageComponent
