import { makeSeoPage } from '@/lib/utils/seoPageFactory'

const { generateMetadata, PageComponent } = makeSeoPage('/alvorada', {
  title: 'Casa de Repouso Próxima a Alvorada | Novo Lar Geriatria Porto Alegre',
  description: 'Famílias de Alvorada encontram na Novo Lar Geriatria cuidados geriátricos completos em Porto Alegre. Equipe técnica 24h por dia. Visitas todos os dias, das 9h às 18h.',
})

export { generateMetadata }
export default PageComponent
