import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { WebSiteSchema, OrganizationSchema } from '@/components/seo/JsonLd'
import CookieBannerWrapper from '@/components/ui/CookieBannerWrapper'
import TelefoneNoComputador from '@/components/ui/TelefoneNoComputador'
import { Suspense } from 'react'
import { SITE_URL } from '@/lib/seo/metadata'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Novo Lar Geriatria - Hospedagem Assistida de Qualidade',
  description: 'Rede de clínicas geriátricas em Porto Alegre com cuidado especializado, equipe multidisciplinar e ambientes acolhedores.',
  keywords: 'hospedagem assistida, geriatria, idosos, cuidado idosos, clínica geriátrica, Porto Alegre',
  authors: [{ name: 'Novo Lar Geriatria' }],
  creator: 'Novo Lar Geriatria',
  publisher: 'Novo Lar Geriatria',
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: SITE_URL,
    siteName: 'Novo Lar Geriatria',
    title: 'Novo Lar Geriatria - Hospedagem Assistida de Qualidade',
    description: 'Rede de clínicas geriátricas em Porto Alegre com cuidado especializado, equipe multidisciplinar e ambientes acolhedores.',
    images: [
      {
        url: '/Novo-Lar-Logo-7.png',
        width: 1200,
        height: 630,
        alt: 'Novo Lar Geriatria',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Novo Lar Geriatria - Hospedagem Assistida de Qualidade',
    description: 'Rede de clínicas geriátricas em Porto Alegre com cuidado especializado, equipe multidisciplinar e ambientes acolhedores.',
    images: ['/Novo-Lar-Logo-7.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon-geriatria-novo-lar.png',
    shortcut: '/favicon-geriatria-novo-lar.png',
    apple: '/favicon-geriatria-novo-lar.png',
    other: [
      {
        rel: 'shortcut icon',
        url: '/favicon-geriatria-novo-lar.png',
        type: 'image/vnd.microsoft.icon',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <head>
        {/*
          GTM adiado. O dataLayer nasce aqui, no começo da página, então os
          eventos de lib/gtm.ts e da página /obrigado entram na fila mesmo
          antes de o GTM chegar, e ele processa a fila quando carrega.
          O GTM em si (com GA4 e a conversão do Ads 11302052015, que moram
          dentro do contêiner) só carrega:
          - no primeiro toque, tecla ou rolagem; ou
          - 3,5 s depois do início da visita, mas nunca antes do evento load
            (em rede lenta ele não disputa banda com a própria página); ou
          - na hora, em /obrigado, onde a conversão não pode esperar.
          Custo: quem sai em menos de 3,5 s sem tocar, rolar nem digitar
          não chega ao GA4 nem ao Ads.
          É <script> comum, e não next/script, para rodar já na leitura do
          HTML: o next/script só roda depois do JavaScript do Next.
        */}
        {/* eslint-disable-next-line @next/next/next-script-for-ga -- o adiamento acima é o que a regra pede */}
        <script
          id="gtm-adiado"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,id){
w.dataLayer=w.dataLayer||[];
var feito=false,gatilhos=['pointerdown','keydown','scroll','touchstart'];
function carregar(){
if(feito)return;feito=true;
for(var i=0;i<gatilhos.length;i++)w.removeEventListener(gatilhos[i],carregar,true);
w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var s=d.createElement('script');s.async=true;
s.src='https://www.googletagmanager.com/gtm.js?id='+id;
d.head.appendChild(s);
}
if(location.pathname.indexOf('/obrigado')===0){carregar();return;}
for(var i=0;i<gatilhos.length;i++)w.addEventListener(gatilhos[i],carregar,{passive:true,capture:true});
function esperar(){setTimeout(carregar,Math.max(0,3500-(w.performance?w.performance.now():0)));}
if(d.readyState==='complete')esperar();else w.addEventListener('load',esperar);
})(window,document,${JSON.stringify(process.env.NEXT_PUBLIC_GTM_ID || 'GTM-PKQPWT23')});`,
          }}
        />
        <WebSiteSchema />
        <OrganizationSchema
          logo={`${SITE_URL}/Novo-Lar-Logo-7.png`}
          contactPhone="+555133769462"
          contactEmail={process.env.CONTACT_EMAIL || 'contato@novolargeriatria.com.br'}
          sameAs={[
            'https://www.facebook.com/novolarhospedagemassistida/',
            'https://www.instagram.com/novolargeriatria/',
          ]}
        />
      </head>
      <body className="antialiased">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${process.env.NEXT_PUBLIC_GTM_ID || 'GTM-PKQPWT23'}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
        {children}
        {/*
          Faz os links de telefone responderem no computador, onde `tel:` nao
          abre nada e o clique morria em silencio. No celular nao muda nada.
        */}
        <TelefoneNoComputador />
        <CookieBannerWrapper />
      </body>
    </html>
  )
}
