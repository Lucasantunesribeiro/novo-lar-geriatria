/**
 * Correções de texto que moram no Studio (Sanity), não no código.
 *
 *   node scripts/corrigir-textos-cms-2026-12-06.mjs            # só mostra o que mudaria
 *   node scripts/corrigir-textos-cms-2026-12-06.mjs --aplicar  # grava (precisa de SANITY_API_TOKEN)
 *
 * As páginas abaixo têm documento no Sanity, e o texto do documento vence o
 * texto do código. Corrigir só o código não muda o site no ar.
 *
 * 1. /sobre/equipe: "Médicos Geriátras" vira "Médicos Geriatras" (sem acento).
 * 2. /ilpi-em-porto-alegre: o título "Guia Completo 2025" perde o ano, que
 *    envelhece a página todo mês de janeiro.
 * 3. /porto-alegre/moinhos-de-vento: Moinhos de Vento não fica na zona norte.
 *    A frase passa a dizer "da região".
 *
 * Fora daqui de propósito:
 * - /sobre/estrutura cita "principais vias da zona norte" na unidade Passo
 *   d'Areia. Está correto: Passo d'Areia fica na zona norte.
 * - /termos-de-uso diz "Última atualização: Janeiro de 2025". É data de
 *   documento legal: quem decide é a clínica.
 *
 * O script procura o trecho antigo exato em qualquer campo de texto de cada
 * documento. Se não achar, não grava nada naquele documento e avisa.
 *
 * Sem --aplicar o script lê a API pública (CDN) e não toca em .env.local.
 * Com --aplicar ele lê .env.local para achar o token, corrige também o
 * rascunho (drafts.) se existir e grava usando ifRevisionID: se alguém editou
 * a página no meio do caminho, nada é gravado.
 */

import fs from 'node:fs'
import path from 'node:path'

const aplicar = process.argv.includes('--aplicar')

if (aplicar) {
  const envPath = path.resolve(process.cwd(), '.env.local')
  if (fs.existsSync(envPath)) {
    for (const linha of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = linha.match(/^([A-Z0-9_]+)=(.*)$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim()
    }
  }
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h3afqywn'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const apiVersion = '2024-01-01'
const token = process.env.SANITY_API_TOKEN

if (aplicar && !token) {
  console.error('Falta SANITY_API_TOKEN para gravar. Nada foi alterado.')
  process.exit(1)
}

const CORRECOES = [
  {
    id: 'page-sobre-equipe',
    pagina: '/sobre/equipe',
    antigo: 'Médicos Geriátras',
    novo: 'Médicos Geriatras',
  },
  {
    id: 'seo-page-ilpi-em-poa',
    pagina: '/ilpi-em-porto-alegre',
    antigo: 'Guia Completo 2025 |',
    novo: 'Guia Completo |',
  },
  {
    id: 'seo-page-moinhos-de-vento',
    pagina: '/porto-alegre/moinhos-de-vento',
    antigo: 'à infraestrutura de saúde da zona norte de Porto Alegre.',
    novo: 'à infraestrutura de saúde da região.',
  },
]

const host = aplicar ? 'api.sanity.io' : 'apicdn.sanity.io'
const base = `https://${projectId}.${host}/v${apiVersion}/data`
const headers = token && aplicar ? {Authorization: `Bearer ${token}`} : {}

async function consultar(query) {
  const url = `${base}/query/${dataset}?query=${encodeURIComponent(query)}`
  const res = await fetch(url, {headers})
  if (!res.ok) throw new Error(`Consulta falhou: HTTP ${res.status}`)
  return (await res.json()).result
}

// Caminho no formato que o patch do Sanity entende:
// blocos[_key=="abc"].cartoes[_key=="def"].titulo
function acharTextos(valor, trecho, caminho = '', achados = []) {
  if (typeof valor === 'string') {
    if (valor.includes(trecho)) achados.push({caminho, valor})
  } else if (Array.isArray(valor)) {
    valor.forEach((item, i) => {
      const seletor = item && typeof item === 'object' && item._key ? `[_key=="${item._key}"]` : `[${i}]`
      acharTextos(item, trecho, `${caminho}${seletor}`, achados)
    })
  } else if (valor && typeof valor === 'object') {
    for (const [chave, filho] of Object.entries(valor)) {
      if (chave.startsWith('_')) continue
      acharTextos(filho, trecho, caminho ? `${caminho}.${chave}` : chave, achados)
    }
  }
  return achados
}

const mutations = []
let faltando = 0

for (const correcao of CORRECOES) {
  const ids = aplicar ? [correcao.id, `drafts.${correcao.id}`] : [correcao.id]
  const docs = await consultar(`*[_id in ${JSON.stringify(ids)}]`)

  if (!docs || docs.length === 0) {
    console.error(`\n${correcao.id} (${correcao.pagina}): documento não encontrado.`)
    faltando++
    continue
  }

  for (const doc of docs) {
    const achados = acharTextos(doc, correcao.antigo)
    console.log(`\n${doc._id} (${correcao.pagina})`)

    if (achados.length === 0) {
      console.log(`  trecho antigo não encontrado: "${correcao.antigo}". Nada muda aqui.`)
      continue
    }

    const set = {}
    for (const {caminho, valor} of achados) {
      const novoValor = valor.split(correcao.antigo).join(correcao.novo)
      console.log(`  ${caminho}`)
      console.log(`    antes:  ${valor}`)
      console.log(`    depois: ${novoValor}`)
      set[caminho] = novoValor
    }
    mutations.push({patch: {id: doc._id, ifRevisionID: doc._rev, set}})
  }
}

if (faltando > 0) {
  console.error(`\n${faltando} documento(s) não encontrado(s). Nada foi alterado.`)
  process.exit(1)
}

if (mutations.length === 0) {
  console.log('\nNada a mudar.')
  process.exit(0)
}

if (!aplicar) {
  console.log(`\nSimulação: ${mutations.length} documento(s) mudariam. Rode com --aplicar para gravar.`)
  process.exit(0)
}

const res = await fetch(`${base}/mutate/${dataset}?returnIds=true`, {
  method: 'POST',
  headers: {...headers, 'Content-Type': 'application/json'},
  body: JSON.stringify({mutations}),
})

if (!res.ok) {
  console.error(`Gravação recusada: HTTP ${res.status}. Nada foi alterado.`)
  console.error(await res.text())
  process.exit(1)
}

console.log(`\nGravado em ${mutations.length} documento(s). O webhook de revalidação atualiza o site.`)
