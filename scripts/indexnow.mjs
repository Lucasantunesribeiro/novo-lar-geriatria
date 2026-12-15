#!/usr/bin/env node
// Avisa Bing, Yandex, Seznam e Naver (protocolo IndexNow) que páginas do site
// mudaram, para elas serem relidas em horas em vez de semanas.
// O Google não usa IndexNow; para ele continua valendo o sitemap.
//
// Uso (só DEPOIS do deploy, porque o buscador confere o arquivo da chave
// no ar antes de aceitar o aviso):
//   node scripts/indexnow.mjs                 -> manda todas as URLs do sitemap
//   node scripts/indexnow.mjs /contato /sobre -> manda só essas
//   node scripts/indexnow.mjs --teste         -> mostra o que mandaria, sem mandar
//
// A chave não é segredo: ela precisa ficar pública em
// https://geriatrianovolar.com.br/<chave>.txt (arquivo em public/).
// Ela só prova que quem avisa é dono do site.

const HOST = 'geriatrianovolar.com.br'
const SITE = `https://${HOST}`
const CHAVE = '9cf551894b4a3877ba74e1b5c961fe76'
const ENDPOINT = 'https://api.indexnow.org/indexnow'

const args = process.argv.slice(2)
const teste = args.includes('--teste')
const caminhos = args.filter((a) => !a.startsWith('--'))

async function urlsDoSitemap() {
  const resposta = await fetch(`${SITE}/sitemap.xml`)
  if (!resposta.ok) throw new Error(`sitemap respondeu ${resposta.status}`)
  const xml = await resposta.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
}

async function main() {
  // Sem a chave no ar o aviso é recusado (403); confere antes.
  const arquivoChave = await fetch(`${SITE}/${CHAVE}.txt`)
  const conteudo = arquivoChave.ok ? (await arquivoChave.text()).trim() : ''
  if (conteudo !== CHAVE) {
    console.error(`Arquivo da chave não está no ar (${arquivoChave.status}). Faça o deploy antes.`)
    process.exit(1)
  }

  const urlList = caminhos.length
    ? caminhos.map((c) => (c.startsWith('http') ? c : `${SITE}${c.startsWith('/') ? c : `/${c}`}`))
    : await urlsDoSitemap()

  if (urlList.length === 0) {
    console.error('Nenhuma URL para avisar.')
    process.exit(1)
  }

  const corpo = {host: HOST, key: CHAVE, keyLocation: `${SITE}/${CHAVE}.txt`, urlList}

  if (teste) {
    console.log(`Mandaria ${urlList.length} URLs para ${ENDPOINT}. Primeiras:`)
    console.log(urlList.slice(0, 5).join('\n'))
    return
  }

  const resposta = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {'Content-Type': 'application/json; charset=utf-8'},
    body: JSON.stringify(corpo),
  })
  // 200 = aceito; 202 = aceito, chave ainda em validação; 403 = chave não
  // confere; 422 = URL de outro domínio; 429 = avisos demais.
  console.log(`IndexNow respondeu ${resposta.status} para ${urlList.length} URLs.`)
  if (resposta.status >= 300) process.exit(1)
}

main().catch((erro) => {
  console.error('IndexNow falhou:', erro instanceof Error ? erro.message : erro)
  process.exit(1)
})
