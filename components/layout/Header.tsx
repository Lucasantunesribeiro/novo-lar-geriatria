'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Phone, MessageCircle, Menu, X, Clock, ChevronDown } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { COMPANY_CONTACT, UNITS } from '@/lib/site-data'
import { registrarContato } from '@/lib/rastreio'
import {
  cx,
  classeTexto,
  estiloDeTexto,
  type EstiloTexto,
} from '@/lib/cms/estilo'

/**
 * Valores que o site usa hoje.
 *
 * Continuam aqui de proposito: sao o padrao quando o campo correspondente do
 * Sanity esta vazio. Preencher no Studio substitui; apagar volta para ca.
 */
type NavItem = {
  label: string
  href?: string
  type?: string
  customDropdownItems?: { label?: string; href?: string; description?: string }[]
}

type LinkSimples = { label: string; href: string }

/**
 * As duas casas que atendem por telefone proprio. Nao digito numero aqui:
 * saem de lib/site-data.ts, que e a unica lista de unidades do projeto.
 */
const TELEFONE_MOINHOS = UNITS.find((u) => u.group === 'moinhos')!
const TELEFONE_PASSO = UNITS.find((u) => u.group === 'passo-dareia')!

export const NAV_ITEMS_PADRAO: NavItem[] = [
  { label: 'Sobre Nós', href: '/sobre' },
  { label: 'Serviços', href: '/servicos' },
  { label: 'Hospedagem temporária', href: '/hospedagem-temporaria-idosos-porto-alegre' },
  { label: 'Estrutura', href: '/sobre/estrutura' },
  { label: 'Notícias', href: '/blog' },
  { label: 'Contato', href: '/contato' },
]

export const UNITS_PADRAO: LinkSimples[] = [
  {
    label: 'Moinhos de Vento - Luciana de Abreu',
    href: '/unidade-luciana-de-abreu',
  },
  {
    label: 'Moinhos de Vento - Barão de Santo Ângelo',
    href: '/unidade-barao-sto-angelo',
  },
  {
    label: "Passo d'Areia",
    href: '/unidade-novo-lar-geriatria',
  },
]

interface HeaderProps {
  topBarLinks?: LinkSimples[]
  showTopBar?: boolean
  topBarText?: string
  topBarBusinessHours?: string
  navItems?: NavItem[]
  unitsDropdownItems?: LinkSimples[]
  showUnitsDropdown?: boolean
  unitsDropdownLabel?: string
  phones?: { label: string; href: string; unidade?: string }[]
  logoUrl?: string | null
  logoHeight?: number
  logoAlt?: string
  showPhoneButton?: boolean
  showWhatsappButton?: boolean
  whatsappButtonLabel?: string
  whatsappHref?: string
  mobileMenuTitle?: string
  alturaBarra?: number
  estiloTopo?: EstiloTexto
  estiloMenu?: EstiloTexto
  estiloBotoes?: EstiloTexto
  corFundoTopo?: string
  corFundoMenu?: string
}

export default function Header({
  topBarLinks = [
    { label: 'Tour e contato', href: '/sobre' },
    { label: 'Fotos', href: '/sobre/fotos' },
    { label: 'Depoimentos', href: '/depoimentos' },
    { label: 'Notícias', href: '/blog' },
    { label: 'Agendar visita', href: '/contato' },
  ],
  showTopBar = true,
  topBarText = 'Residencial Geriátrico em Porto Alegre - Novo Lar',
  topBarBusinessHours = 'Atendimento Comercial 9h-19h · Equipe 24h',
  navItems = NAV_ITEMS_PADRAO,
  unitsDropdownItems = UNITS_PADRAO,
  showUnitsDropdown = true,
  unitsDropdownLabel = 'Unidades',
  // Dois telefones no topo, a pedido do cliente: quem liga quer falar com a
  // casa, nao com uma central. Os numeros saem de lib/site-data.ts — as duas
  // unidades de Moinhos dividem o mesmo telefone, entao sao dois botoes, nao
  // tres.
  phones = [
    {
      unidade: 'Moinhos de Vento',
      label: TELEFONE_MOINHOS.phoneDisplay,
      href: `tel:${TELEFONE_MOINHOS.phoneDigits}`,
    },
    {
      unidade: TELEFONE_PASSO.neighborhood,
      label: TELEFONE_PASSO.phoneDisplay,
      href: `tel:${TELEFONE_PASSO.phoneDigits}`,
    },
  ],
  logoUrl,
  logoHeight = 68,
  logoAlt = 'Novo Lar Geriatria',
  showPhoneButton = true,
  showWhatsappButton = true,
  whatsappButtonLabel = 'WhatsApp',
  whatsappHref = `https://wa.me/${COMPANY_CONTACT.whatsappDigits}`,
  mobileMenuTitle = 'Menu',
  alturaBarra,
  estiloTopo,
  estiloMenu,
  estiloBotoes,
  corFundoTopo,
  corFundoMenu,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [dropdownAberto, setDropdownAberto] = useState<string | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  // Página e unidade vão junto (lib/rastreio.ts); o número discado ajuda a
  // saber a casa quando a página não é de unidade.
  const handlePhoneClick = (evento: React.MouseEvent<HTMLAnchorElement>) => {
    registrarContato('click_tel', 'header', evento.currentTarget.getAttribute('href') || undefined)
  }

  const handleWhatsAppClick = () => {
    registrarContato('click_whatsapp', 'header')
  }

  const styleTopo = estiloDeTexto(estiloTopo)
  const styleMenu = estiloDeTexto(estiloMenu)
  const styleBotoes = estiloDeTexto(estiloBotoes)

  const itensDoMenu = navItems.length > 0 ? navItems : NAV_ITEMS_PADRAO
  const unidades = unitsDropdownItems.length > 0 ? unitsDropdownItems : UNITS_PADRAO

  /** Um item do menu: link simples ou menu suspenso com seus itens. */
  const renderItemDesktop = (item: NavItem, indice: number) => {
    const temDropdown =
      item.type === 'customDropdown' && (item.customDropdownItems?.length ?? 0) > 0
    const chave = `${item.label}-${indice}`

    if (!temDropdown) {
      return (
        <Link
          key={chave}
          href={item.href || '#'}
          className={cx('transition hover:text-[#2C3E6B]', classeTexto(estiloMenu))}
          style={styleMenu}
        >
          {item.label}
        </Link>
      )
    }

    return (
      <div
        key={chave}
        className="relative"
        onMouseEnter={() => setDropdownAberto(chave)}
        onMouseLeave={() => setDropdownAberto(null)}
      >
        <button
          className={cx('inline-flex items-center gap-1 text-sm font-medium text-[#4A4AAC] transition hover:text-[#2C3E6B]', classeTexto(estiloMenu))}
          style={styleMenu}
        >
          {item.label}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              dropdownAberto === chave ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[320px] rounded-xl border border-white/30 bg-white/95 p-3 shadow-2xl shadow-black/10 transition-all duration-200 ${
            dropdownAberto === chave
              ? 'opacity-100 scale-100 visible'
              : 'opacity-0 scale-95 invisible'
          }`}
          style={{ zIndex: 100 }}
        >
          {item.customDropdownItems?.map((sub, i) => (
            <Link
              key={`${sub.label}-${i}`}
              href={sub.href || '#'}
              className="group flex items-center justify-between rounded-lg px-4 py-3 text-sm text-[#2C3E6B] transition hover:bg-[#2C3E6B]/5"
            >
              <span className="font-semibold">{sub.label}</span>
              <span className="text-xs font-semibold">→</span>
            </Link>
          ))}
        </div>
      </div>
    )
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      {showTopBar && (
        <div
          className="bg-[#2C3E6B] text-white"
          style={corFundoTopo ? { backgroundColor: corFundoTopo } : undefined}
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-2 text-xs md:px-6 lg:px-8 xl:px-10 2xl:px-[112px]">
            <div
              className={cx('flex items-center gap-2 whitespace-nowrap font-semibold', classeTexto(estiloTopo))}
              style={styleTopo}
            >
              <Clock className="h-4 w-4" />
              <span>{topBarBusinessHours}</span>
            </div>
            {/*
              Com 7 itens no menu, os dois telefones nao cabem mais na barra
              branca sem espremer tudo. No desktop largo (xl+) eles sobem para
              esta faixa, no lugar da frase decorativa; entre lg e xl continuam
              como pilulas na barra branca. Sem telefones, a frase volta.
            */}
            {showPhoneButton && phones.length > 0 ? (
              <div className="hidden flex-1 items-center justify-center gap-5 xl:flex">
                {phones.map((phone, idx) => (
                  <a
                    key={idx}
                    href={phone.href}
                    onClick={handlePhoneClick}
                    data-rastreio="proprio"
                    className={cx('inline-flex items-center gap-2 whitespace-nowrap text-sm transition hover:text-[#D4A853]', classeTexto(estiloTopo))}
                    style={styleTopo}
                  >
                    <Phone className="h-3.5 w-3.5 flex-shrink-0 text-[#D4A853]" />
                    {phone.unidade && <span className="font-medium text-white/75">{phone.unidade}</span>}
                    <span className="font-bold">{phone.label}</span>
                  </a>
                ))}
              </div>
            ) : (
              <p
                className={cx('hidden flex-1 justify-center text-center text-sm font-medium lg:flex', classeTexto(estiloTopo))}
                style={styleTopo}
              >
                {topBarText}
              </p>
            )}
            <nav className="hidden items-center gap-4 whitespace-nowrap text-[0.7rem] font-medium uppercase tracking-[0.2em] md:flex xl:tracking-[0.12em] 2xl:tracking-[0.2em]">
              {topBarLinks.map((link, i) => (
                <Link
                  key={`${link.label}-${i}`}
                  href={link.href}
                  className={cx('transition hover:text-[#D4A853]', classeTexto(estiloTopo))}
                  style={styleTopo}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div
        className="border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xl shadow-sm"
        style={corFundoMenu ? { backgroundColor: corFundoMenu } : undefined}
      >
        <div
          className="mx-auto flex h-[100px] w-full max-w-[1440px] items-center justify-between gap-6 px-4 md:px-6 lg:px-8 xl:px-10 2xl:px-[112px]"
          style={alturaBarra ? { height: `${alturaBarra}px` } : undefined}
        >
          {/*
            Logo maior a pedido do cliente (48px -> 68px de altura). 325x111 e
            o tamanho real do arquivo public/Novo-Lar-Logo-7.png: com a
            proporcao errada o navegador reservava um espaco que nao era o do
            logo e a barra "pulava" ao carregar.
          */}
          <Link href="/" className="flex-shrink-0">
            <Image
              src={logoUrl || '/Novo-Lar-Logo-7.png'}
              alt={logoAlt}
              width={Math.round((logoHeight * 325) / 111)}
              height={logoHeight}
              style={{ height: `${logoHeight}px`, width: 'auto' }}
              className="w-auto"
              priority
            />
          </Link>

          {/* Menu completo so a partir de xl (1280px): abaixo disso os itens
              quebravam em duas linhas. Entre lg e xl ele fica no botao do menu. */}
          <div className="hidden flex-1 justify-center xl:flex">
            <nav className="flex items-center gap-6 whitespace-nowrap text-sm font-medium text-[#4A4AAC] 2xl:gap-8">
              {itensDoMenu.map(renderItemDesktop)}

              {showUnitsDropdown && (
                <div
                  className="relative"
                  onMouseEnter={() => setDropdownAberto('__unidades')}
                  onMouseLeave={() => setDropdownAberto(null)}
                >
                  <button
                    className={cx('inline-flex items-center gap-1 text-sm font-medium text-[#4A4AAC] transition hover:text-[#2C3E6B]', classeTexto(estiloMenu))}
                    style={styleMenu}
                  >
                    {unitsDropdownLabel}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        dropdownAberto === '__unidades' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[320px] rounded-xl border border-white/30 bg-white/95 p-3 shadow-2xl shadow-black/10 transition-all duration-200 ${
                      dropdownAberto === '__unidades'
                        ? 'opacity-100 scale-100 visible'
                        : 'opacity-0 scale-95 invisible'
                    }`}
                    style={{ zIndex: 100 }}
                  >
                    {unidades.map((unit, index) => (
                      <Link
                        key={`${unit.label}-${index}`}
                        href={unit.href}
                        className="group flex items-center justify-between rounded-lg px-4 py-3 text-sm text-[#2C3E6B] transition hover:bg-[#2C3E6B]/5 hover:text-[#2C3E6B]"
                        style={{
                          transitionDelay:
                            dropdownAberto === '__unidades' ? `${index * 40}ms` : '0ms',
                        }}
                      >
                        <span className="font-semibold">{unit.label}</span>
                        <span className="text-xs font-semibold">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </nav>
          </div>

          <div className="ml-auto hidden items-center gap-3 lg:flex">
            {showPhoneButton &&
              phones.map((phone, idx) => (
                <a
                  key={idx}
                  href={phone.href}
                  onClick={handlePhoneClick}
                    data-rastreio="proprio"
                  className={cx('inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#D4A853] px-4 py-2 text-sm font-semibold text-[#2C3E6B] transition hover:bg-[#D4A853]/10 xl:hidden', classeTexto(estiloBotoes))}
                  style={styleBotoes}
                >
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  {/*
                    Com dois telefones lado a lado, so o numero nao diz qual e
                    qual. O nome da casa vai por cima, em corpo menor, e a
                    pilula continua com a largura do numero.
                  */}
                  {phone.unidade ? (
                    <span className="flex flex-col leading-tight text-left">
                      <span className="text-[0.65rem] font-medium uppercase tracking-wide text-[#4A5565]">
                        {phone.unidade}
                      </span>
                      <span>{phone.label}</span>
                    </span>
                  ) : (
                    <span>{phone.label}</span>
                  )}
                </a>
              ))}
            {showWhatsappButton && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                data-rastreio="proprio"
                className={cx('inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#00A63E] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#00A63E]/40 transition hover:bg-[#008f32]', classeTexto(estiloBotoes))}
                style={styleBotoes}
              >
                <MessageCircle className="h-4 w-4" />
                {whatsappButtonLabel}
              </a>
            )}
          </div>

          <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Dialog.Trigger asChild>
              <button
                className="xl:hidden rounded-full p-2 text-[#2C3E6B] transition hover:bg-[#F3F4F6]"
                aria-label="Abrir menu"
                suppressHydrationWarning
              >
                <Menu className="h-6 w-6" />
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
              <Dialog.Content className="fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] p-6">
                  <div className="flex items-center gap-3">
                    <Dialog.Title className="sr-only">{mobileMenuTitle}</Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Escolha uma seção
                    </Dialog.Description>
                    <Image
                      src={logoUrl || '/Novo-Lar-Logo-7.png'}
                      alt={logoAlt}
                      width={140}
                      height={56}
                      className="h-10 w-auto"
                      priority
                      fetchPriority="high"
                    />
                  </div>
                  <Dialog.Close asChild>
                    <button className="rounded-full p-2 text-gray-500 transition hover:bg-[#F3F4F6]">
                      <X className="h-5 w-5" />
                    </button>
                  </Dialog.Close>
                </div>

                <nav className="flex-1 overflow-y-auto px-6 pb-6 pt-2">
                  <ul className="space-y-1">
                    {itensDoMenu.map((item, i) => (
                      <li key={`${item.label}-${i}`}>
                        <Link
                          href={item.href || '#'}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cx('block rounded-2xl px-4 py-3 text-sm font-semibold text-[#2C3E6B] transition hover:bg-[#F3F4F6]', classeTexto(estiloMenu))}
                          style={styleMenu}
                        >
                          {item.label}
                        </Link>
                        {item.type === 'customDropdown' &&
                          item.customDropdownItems?.map((sub, j) => (
                            <Link
                              key={`${sub.label}-${j}`}
                              href={sub.href || '#'}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block rounded-2xl px-8 py-2 text-sm text-[#2C3E6B] transition hover:bg-[#F3F4F6]"
                            >
                              {sub.label}
                            </Link>
                          ))}
                      </li>
                    ))}
                  </ul>

                  {showUnitsDropdown && (
                    <div className="mt-6">
                      <p className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-[#4A4AAC]">
                        {unitsDropdownLabel}
                      </p>
                      <ul className="space-y-1">
                        {unidades.map((unit, i) => (
                          <li key={`${unit.label}-${i}`}>
                            <Link
                              href={unit.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block rounded-2xl px-4 py-3 text-sm text-[#2C3E6B] transition hover:bg-[#F3F4F6]"
                            >
                              {unit.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  )
}
