import type { Metadata } from 'next'
import HeaderWrapper from '@/components/layout/HeaderWrapper'
import FooterWrapper from '@/components/layout/FooterWrapper'
import Link from 'next/link'
import { HelpCircle, ArrowRight } from 'lucide-react'
import { FAQPageSchema } from '@/components/seo/JsonLd'
import { getFaqPage } from '@/lib/sanity/queries'
import { acharBloco } from '@/types/cms-blocos'
import { cx, classeTexto, estiloDeTexto } from '@/lib/cms/estilo'
import { fetchCmsPage } from '@/lib/cms/page'
import type { PaginaHero } from '@/types/cms-blocos'
import { withCanonicalPath } from '@/lib/seo/metadata'
import { COMPANY_CONTACT } from '@/lib/site-data'

export async function generateMetadata(): Promise<Metadata> {
  const faqPage = await getFaqPage()

  return withCanonicalPath(
    {
      title: faqPage?.seo?.title || 'Perguntas Frequentes (FAQ) - Tire suas Dúvidas | Novo Lar Geriatria',
      description:
        faqPage?.seo?.description ||
        'Encontre respostas para as principais dúvidas sobre hospedagem assistida, cuidados com idosos, valores, estrutura e serviços da Novo Lar Geriatria em Porto Alegre.',
      keywords: faqPage?.seo?.keywords || [
        'faq residencial geriátrico',
        'perguntas casa de repouso',
        'dúvidas hospedagem idosos',
        'como funciona clínica geriátrica',
        'valores casa de repouso porto alegre',
      ],
      openGraph: {
        title: faqPage?.seo?.title || 'Perguntas Frequentes (FAQ) | Novo Lar Geriatria',
        description:
          faqPage?.seo?.description ||
          'Tire suas dúvidas sobre hospedagem assistida e cuidados com idosos em Porto Alegre.',
        type: 'website',
      },
    },
    '/perguntas-frequentes'
  )
}

const FAQS = [
  {
    question: 'Como funciona a hospedagem assistida para idosos na Novo Lar?',
    answer: 'A hospedagem assistida da Novo Lar oferece cuidado integral com equipe técnica 24h por dia e equipe multidisciplinar com médicos geriatras, enfermeiros, nutricionistas e terapeutas ocupacionais, além de fisioterapeutas conforme a necessidade do residente. Oferecemos planos permanentes ou temporários adaptados ao grau de dependência de cada residente, com acompanhamento individualizado e ambiente acolhedor.',
  },
  {
    question: 'Quais são os diferenciais da Novo Lar Geriatria?',
    answer: 'Nossos principais diferenciais incluem: mais de 30 anos de experiência, equipe técnica 24h por dia, três unidades em Porto Alegre (duas em Moinhos de Vento e uma no Passo d\'Areia), estrutura acessível, programação diária de atividades terapêuticas, nutrição individualizada e atendimento humanizado com comunicação transparente com familiares.',
  },
  {
    question: 'Posso visitar as unidades antes de decidir pela hospedagem?',
    answer: 'Sim! Incentivamos visitas presenciais para que familiares conheçam nossa estrutura, equipe e rotina de cuidados. Entre em contato pelo telefone (51) 3376.9462 ou WhatsApp para agendar uma visita guiada. Visitas todos os dias, das 9h às 18h.',
  },
  {
    question: 'Qual é a localização das unidades?',
    answer: 'Possuímos três unidades em Porto Alegre: duas no bairro Moinhos de Vento (Rua Luciana de Abreu, 151 e R. Barão de Santo Ângelo, 406) e uma no Passo d\'Areia (R. Brigadeiro Oliveira Neri, 175). Todas as unidades estão próximas a parques, hospitais e têm fácil acesso.',
  },
  {
    question: 'Quais serviços estão inclusos na hospedagem?',
    answer: 'A hospedagem inclui: acomodação em quarto privativo ou semiprivativo, com ou sem banheiro, seis refeições diárias balanceadas, acompanhamento médico geriatra, enfermagem 24h, administração de medicamentos, terapia ocupacional, atividades recreativas, lavanderia de roupas pessoais e de cama, higiene pessoal assistida, e monitoramento contínuo da saúde. Fisioterapia, psicologia e fonoaudiologia são conforme a necessidade do residente.',
  },
  {
    question: 'Como funciona o acompanhamento médico?',
    answer: 'Cada residente recebe acompanhamento semanal de médico geriatra, com avaliações individuais e integração com especialistas da família. Mantemos histórico de saúde atualizado e comunicação ativa com familiares. A enfermagem técnica atua 24h monitorando sinais vitais, administrando medicações e prestando todos os cuidados necessários.',
  },
  {
    question: 'Aceitam idosos com Alzheimer ou demência?',
    answer: 'Sim, temos experiência e estrutura para receber idosos com Alzheimer, demência e outras condições neurodegenerativas. Nossa equipe é treinada para oferecer cuidados especializados, com protocolos específicos de segurança, atividades de estimulação cognitiva e ambiente adaptado.',
  },
  {
    question: 'Como funciona a comunicação com a família?',
    answer: 'Mantemos comunicação transparente através de relatórios diários sobre alimentação, medicação e atividades, comunicação imediata em caso de intercorrências, reuniões periódicas com a equipe para discutir evolução, e canais diretos de contato via telefone e WhatsApp. Visitas todos os dias, das 9h às 18h.',
  },
  {
    question: 'Qual é o valor da hospedagem?',
    answer: 'Os valores variam conforme o tipo de acomodação (individual ou compartilhada), grau de dependência e serviços necessários. Entre em contato conosco para receber um orçamento personalizado e detalhado. Oferecemos planos flexíveis para atender diferentes necessidades e orçamentos.',
  },
  {
    question: 'Posso trazer objetos pessoais do meu familiar?',
    answer: 'Sim! Incentivamos que o residente traga objetos pessoais como fotos, quadros, roupas preferidas e itens que tragam conforto emocional. Isso ajuda a tornar o ambiente mais familiar e acolhedor, facilitando a adaptação.',
  },
  {
    question: 'Há período de adaptação?',
    answer: 'Sim, oferecemos um período de adaptação gradual, respeitando o tempo de cada residente. Nossa equipe está preparada para acolher e auxiliar neste processo de transição, mantendo contato próximo com a família e ajustando a rotina conforme necessário.',
  },
  {
    question: 'Como são as atividades recreativas e terapêuticas?',
    answer: 'Oferecemos programação diária variada incluindo musicoterapia, artes e artesanato, leitura, jogos de memória, exercícios físicos supervisionados, atividades sociais, confraternizações e passeios nas áreas verdes. A equipe acompanha as atividades, com terapeuta ocupacional de 1 a 3 vezes por semana e musicoterapeuta 1 vez por semana, e adapta tudo às capacidades de cada residente.',
  },
]

export default async function PerguntasFrequentesPage() {
  const cmsPage = await fetchCmsPage('/perguntas-frequentes')
  const hero: PaginaHero | undefined = acharBloco(cmsPage?.blocos, 'paginaHero')
  const faqPage = await getFaqPage()
  const cmsFaqs = faqPage?.faqs?.map((faq: {question: string; answer: string}) => ({
    question: faq.question,
    answer: faq.answer,
  }))
  const faqs: Array<{question: string; answer: string}> = cmsFaqs?.length ? cmsFaqs : FAQS
  const pageTitle = faqPage?.title || 'Perguntas Frequentes'

  return (
    <div className="min-h-screen bg-white">
      <HeaderWrapper />

      <FAQPageSchema faqs={faqs} />

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#2C3E6B] to-[#2E7B7F] py-16 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-6">
              <HelpCircle className="w-4 h-4" />
              <span className="text-sm font-semibold">
                {hero?.etiqueta || 'Central de Ajuda'}
              </span>
            </div>
            <h1
              className={cx('text-4xl md:text-5xl font-bold mb-4', classeTexto(hero?.estiloTitulo))}
              style={estiloDeTexto(hero?.estiloTitulo)}
            >
              {hero?.titulo || pageTitle}
            </h1>
            <p
              className={cx('text-lg text-white/90', classeTexto(hero?.estiloDescricao))}
              style={estiloDeTexto(hero?.estiloDescricao)}
            >
              {hero?.descricao ||
                'Encontre respostas para as principais dúvidas sobre nossos serviços'}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="space-y-4">
              {faqs.map((faq: {question: string; answer: string}, index: number) => (
                <details
                  key={index}
                  className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <summary className="flex cursor-pointer items-start justify-between gap-4 font-semibold text-[#2C3E6B] text-lg">
                    <span className="flex-1">{faq.question}</span>
                    <span className="text-3xl text-[#D4A853] transition-transform group-open:rotate-45 flex-shrink-0">
                      +
                    </span>
                  </summary>
                  <p className="mt-4 text-gray-700 leading-relaxed text-base">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-[#2C3E6B] mb-4">
              Ainda tem dúvidas?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Nossa equipe está pronta para esclarecer todas as suas questões e ajudar você a encontrar a melhor solução
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/contato"
                className="inline-flex items-center gap-2 bg-[#2C3E6B] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#1f2d4f] transition-all shadow-lg"
              >
                Entrar em Contato
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={`tel:${COMPANY_CONTACT.centralPhoneDigits}`}
                className="inline-flex items-center gap-2 border-2 border-[#2C3E6B] text-[#2C3E6B] px-8 py-4 rounded-xl font-semibold hover:bg-[#2C3E6B] hover:text-white transition-all"
              >
                Ligar: {COMPANY_CONTACT.centralPhoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>

      <FooterWrapper />
    </div>
  )
}

