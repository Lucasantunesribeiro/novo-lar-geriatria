import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/cuidados-pos-avc', {
  title: 'Cuidados Pós-AVC para Idosos em Porto Alegre | Novo Lar Geriatria',
  description: 'Reabilitação e cuidados pós-AVC para idosos em Porto Alegre. Fisioterapia e fonoaudiologia conforme a necessidade e equipe técnica 24h por dia.',
})

export { generateMetadata }
export default PageComponent
