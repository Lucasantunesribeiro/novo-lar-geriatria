#!/usr/bin/env node
// Gera lib/seo/lastmod.json: para cada página fixa do site, a data do último
// commit que mexeu nos arquivos da pasta dela (page.tsx e componentes locais).
//
// Por que: o sitemap usava a mesma data fixa (07/04/2026) para todas as
// páginas que não vêm do Studio. O Google aprende a ignorar um lastmod que
// nunca muda. Com a data real, ele sabe qual página revisitar.
//
// Por que um JSON versionado e não git log na hora do build: a Netlify pode
// clonar o repositório raso (sem histórico) e aí toda data viraria "hoje".
// Rode antes de commitar mudanças de página:  npm run lastmod
//
// Só olha os arquivos que ficam direto na pasta da rota (não as subpastas),
// para /porto-alegre não herdar a data de /porto-alegre/moinhos-de-vento.

import {execFileSync} from 'node:child_process'
import {readdirSync, statSync, writeFileSync, existsSync} from 'node:fs'
import {join, relative, sep} from 'node:path'

const raiz = process.cwd()
const pastaRotas = join(raiz, 'app', '(routes)')
const saida = join(raiz, 'lib', 'seo', 'lastmod.json')

const dataDoUltimoCommit = (pathspec) => {
  const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', pathspec], {
    cwd: raiz,
    encoding: 'utf8',
  }).trim()
  return out || null
}

const resultado = {}

// Home fica fora do grupo (routes).
const home = dataDoUltimoCommit(':(glob)app/page.tsx')
if (home) resultado['/'] = home

const visitar = (pasta) => {
  for (const nome of readdirSync(pasta)) {
    const caminho = join(pasta, nome)
    if (!statSync(caminho).isDirectory()) continue
    // Rotas dinâmicas ([slug], [...slug]) têm data vinda do Studio ou dos dados.
    if (nome.startsWith('[')) continue
    if (existsSync(join(caminho, 'page.tsx'))) {
      const rel = relative(raiz, caminho).split(sep).join('/')
      const data = dataDoUltimoCommit(`:(glob)${rel}/*`)
      const rota = '/' + relative(pastaRotas, caminho).split(sep).join('/')
      if (data) resultado[rota] = data
    }
    visitar(caminho)
  }
}

visitar(pastaRotas)

const ordenado = Object.fromEntries(Object.entries(resultado).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(saida, JSON.stringify(ordenado, null, 2) + '\n', 'utf8')
console.log(`lastmod.json: ${Object.keys(ordenado).length} rotas gravadas em ${relative(raiz, saida)}`)
