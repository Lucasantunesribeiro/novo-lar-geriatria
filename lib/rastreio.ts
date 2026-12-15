// Contexto que acompanha todo evento de contato enviado ao dataLayer.
//
// Por que existe: o GA4 já sabe a página pelo page_location, mas o
// Contrato (item de rastreamento) pede "identificação da unidade", e o
// WhatsApp é o mesmo número para as três casas. A unidade só pode ser
// deduzida pelo endereço da página (ou pelo telefone discado).
//
// Nada aqui chega ao GA4 sozinho: as tags do GTM-PKQPWT23 não leem
// parâmetros extras. Para virar dimensão no GA4 é preciso criar as variáveis
// de camada de dados "pagina", "unidade" e "local_botao" no GTM e mapear nas
// tags de evento (ver docs/rastreamento.md).

export type Unidade = 'luciana-de-abreu' | 'barao-santo-angelo' | 'passo-dareia' | 'moinhos-de-vento' | 'geral'

// Ordem importa: o primeiro prefixo que casar decide.
const UNIDADE_POR_CAMINHO: Array<[string, Unidade]> = [
  ['/unidade-luciana-de-abreu', 'luciana-de-abreu'],
  ['/unidades/moinhos-luciana-de-abreu', 'luciana-de-abreu'],
  ['/unidade-barao-sto-angelo', 'barao-santo-angelo'],
  ['/unidades/moinhos-barao-de-santo-angelo', 'barao-santo-angelo'],
  ['/unidade-novo-lar-geriatria', 'passo-dareia'],
  ['/unidades/passo-dareia', 'passo-dareia'],
  ['/porto-alegre/passo-dareia', 'passo-dareia'],
  ['/zona-norte-porto-alegre', 'passo-dareia'],
  ['/porto-alegre/moinhos-de-vento', 'moinhos-de-vento'],
]

// Telefone fixo separa as casas de Moinhos (2797.0901) da de Passo d'Areia
// (3376.9462). Não separa Luciana de Barão: as duas usam o mesmo número.
const UNIDADE_POR_TELEFONE: Record<string, Unidade> = {
  '5127970901': 'moinhos-de-vento',
  '5133769462': 'passo-dareia',
}

export function unidadeDoCaminho(caminho: string): Unidade {
  const achado = UNIDADE_POR_CAMINHO.find(([prefixo]) => caminho === prefixo || caminho.startsWith(prefixo + '/'))
  return achado ? achado[1] : 'geral'
}

export function unidadeDoTelefone(href: string): Unidade | undefined {
  const digitos = href.replace(/\D/g, '').replace(/^55(?=\d{10}$)/, '')
  return UNIDADE_POR_TELEFONE[digitos] ?? UNIDADE_POR_TELEFONE[digitos.slice(-10)]
}

type EventoDeContato = 'click_whatsapp' | 'click_tel' | 'click_whatsapp_conteudo' | 'click_tel_conteudo'

export function registrarContato(evento: EventoDeContato, localBotao: string, href?: string) {
  if (typeof window === 'undefined') return
  const w = window as unknown as {dataLayer?: unknown[]}
  w.dataLayer = w.dataLayer || []

  const pagina = window.location.pathname
  const unidadePagina = unidadeDoCaminho(pagina)
  // Página de unidade manda; fora dela, o número discado é o melhor indício.
  const unidade = unidadePagina !== 'geral' ? unidadePagina : (href && unidadeDoTelefone(href)) || 'geral'

  w.dataLayer.push({
    event: evento,
    pagina,
    unidade,
    local_botao: localBotao,
    // Nome antigo mantido: alguém pode ter relatório em cima dele.
    button_location: localBotao,
  })
}
