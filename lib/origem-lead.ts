// De onde veio quem mandou o formulário: palavra-chave do anúncio (utm_term),
// clique do Google Ads (gclid) e página de entrada.
//
// Por que: a auditoria pediu para o lead levar utm_term e gclid. Esses
// parâmetros só existem no endereço da PRIMEIRA página da visita; quando a
// pessoa chega ao formulário (em /contato ou mais abaixo) eles já sumiram da
// barra de endereço. Por isso a primeira página guarda tudo na sessionStorage
// e o formulário lê de lá na hora de enviar.
//
// sessionStorage, e não cookie: dura só a aba aberta, não vai para servidor
// nenhum sozinho e não precisa de consentimento de cookie de marketing.

const CHAVE = 'novolar_origem_visita'

const PARAMETROS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
] as const

export type OrigemDoLead = Partial<Record<(typeof PARAMETROS)[number], string>> & {
  pagina_entrada?: string
  pagina_formulario?: string
}

const limitar = (valor: string) => valor.slice(0, 200)

export function guardarOrigemDaVisita() {
  if (typeof window === 'undefined') return
  try {
    const params = new URLSearchParams(window.location.search)
    const achados: OrigemDoLead = {}
    for (const nome of PARAMETROS) {
      const valor = params.get(nome)
      if (valor) achados[nome] = limitar(valor)
    }

    const jaGuardado = window.sessionStorage.getItem(CHAVE)
    // Chegou de novo por anúncio/campanha na mesma aba: vale a mais nova.
    // Sem parâmetro nenhum: mantém o que já estava, ou anota só a entrada.
    if (Object.keys(achados).length > 0 || !jaGuardado) {
      achados.pagina_entrada = limitar(window.location.pathname)
      window.sessionStorage.setItem(CHAVE, JSON.stringify(achados))
    }
  } catch {
    // Navegador sem sessionStorage (modo privado antigo): o lead sai sem origem.
  }
}

export function origemDoLead(): OrigemDoLead {
  if (typeof window === 'undefined') return {}
  let guardado: OrigemDoLead = {}
  try {
    guardado = JSON.parse(window.sessionStorage.getItem(CHAVE) || '{}') as OrigemDoLead
  } catch {
    guardado = {}
  }
  return {...guardado, pagina_formulario: limitar(window.location.pathname)}
}
