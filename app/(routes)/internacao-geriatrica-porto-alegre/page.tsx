import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/internacao-geriatrica-porto-alegre', {
  title: 'Internação Geriátrica em Porto Alegre | Novo Lar Geriatria',
  description: 'Internação geriátrica em Porto Alegre para idosos com alta necessidade de cuidado clínico. Equipe técnica 24h por dia e acompanhamento médico em ambiente residencial.',
})

export { generateMetadata }
export default PageComponent
