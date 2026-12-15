'use client'

import {useEffect} from 'react'
import {registrarContato} from '@/lib/rastreio'
import {guardarOrigemDaVisita} from '@/lib/origem-lead'

// Ouve cliques em qualquer link de WhatsApp ou telefone do site.
//
// Por que: até 12/2026 só o cabeçalho (computador), a barra de baixo do
// celular e o botão flutuante mandavam evento ao dataLayer, e os dois últimos
// só aparecem na home, em /sobre/* e na política de privacidade. Os botões de
// WhatsApp e telefone dentro das landing pages e das páginas de unidade não
// eram medidos. É a explicação mais provável de quase todo clique registrado
// no GA4 aparecer em "/" (indício, conferido no código em 15/12/2026).
//
// Os links que já têm rastreio próprio levam data-rastreio="proprio" e são
// ignorados aqui, para não contar duas vezes.
//
// Nome de evento separado (click_*_conteudo) de propósito: click_whatsapp e
// click_tel disparam conversões do Google Ads no GTM. Somar estes cliques lá
// muda a contagem das campanhas, e essa decisão é de quem cuida do Ads.
// Até alguém mapear estes eventos no GTM, eles ficam só no dataLayer.
export default function RastreioDeCliques() {
  useEffect(() => {
    // Primeira página da visita: guarda utm_* e gclid para o formulário.
    guardarOrigemDaVisita()

    const aoClicar = (evento: MouseEvent) => {
      const alvo = evento.target as Element | null
      const link = alvo?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || link.closest('[data-rastreio="proprio"]')) return

      const href = link.getAttribute('href') || ''
      const local = link.closest('[data-local-botao]')?.getAttribute('data-local-botao') || 'conteudo'

      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//i.test(href)) {
        registrarContato('click_whatsapp_conteudo', local, href)
      } else if (/^tel:/i.test(href)) {
        registrarContato('click_tel_conteudo', local, href)
      }
    }

    // Fase de captura: pega o clique mesmo se algum componente parar a
    // propagação.
    document.addEventListener('click', aoClicar, true)
    return () => document.removeEventListener('click', aoClicar, true)
  }, [])

  return null
}
