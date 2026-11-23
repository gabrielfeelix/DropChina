/**
 * Backup READ-ONLY das imagens de todos os produtos do Bling.
 *
 * Salva um JSON com id, SKU, nome e a lista ORDENADA de URLs de cada produto,
 * mais um CSV para conferir a olho. Serve de rede de segurança antes de mexer
 * em ordem de imagem, trocar capa ou reexportar em lote.
 *
 * NÃO escreve nada no Bling nem na Shopify. Só lê.
 *
 *   npx tsx src/scripts/backup-imagens.ts
 *
 * Saída: ../backups/imagens-AAAA-MM-DD.json  e  .csv
 */
import { withBling } from '../api/client.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', '..', 'backups')
const hoje = new Date().toISOString().slice(0, 10)

type Linha = {
  id: number
  codigo: string
  nome: string
  situacao: string
  capa: string | null
  externas: string[]
  internas: string[]
}

// 1) Lista todos os produtos. criterio 5 traz também os inativos (ver STATUS.md).
const paginas: any[] = []
for (let pagina = 1; ; pagina++) {
  const res: any = await withBling((b) =>
    b.produtos.getAll({ pagina, limite: 100, criterio: 5 } as any),
  )
  const lote = res?.data ?? []
  if (!lote.length) break
  paginas.push(...lote)
  process.stdout.write(`\rlistando… ${paginas.length} produtos`)
  if (lote.length < 100) break
}
console.log(`\n${paginas.length} produtos na listagem.`)

// 2) A listagem NÃO traz mídia — só o find por id traz. Buscar um a um.
const linhas: Linha[] = []
let i = 0
for (const p of paginas) {
  i++
  const id = Number(p.id)
  if (!id) continue
  try {
    const res: any = await withBling((b) => b.produtos.find({ idProduto: id } as any))
    const d = res?.data ?? {}
    const externas: string[] = (d.midia?.imagens?.externas ?? []).map((x: any) => x.link).filter(Boolean)
    const internas: string[] = (d.midia?.imagens?.internas ?? []).map((x: any) => x.link ?? x.nome).filter(Boolean)
    linhas.push({
      id,
      codigo: d.codigo ?? '',
      nome: d.nome ?? '',
      situacao: d.situacao ?? '',
      capa: externas[0] ?? internas[0] ?? null,
      externas,
      internas,
    })
  } catch (e: any) {
    console.error(`\n  ! id ${id} (${p.nome ?? ''}): ${e?.message ?? e}`)
  }
  process.stdout.write(`\rlendo imagens… ${i}/${paginas.length}`)
}
console.log('')

// 3) Grava JSON (fonte para restaurar) e CSV (para conferir a olho).
mkdirSync(OUT_DIR, { recursive: true })

const jsonPath = join(OUT_DIR, `imagens-${hoje}.json`)
writeFileSync(jsonPath, JSON.stringify({ geradoEm: new Date().toISOString(), total: linhas.length, produtos: linhas }, null, 2))

const esc = (s: string) => `"${String(s ?? '').replace(/"/g, '""')}"`
const csv = [
  'id;codigo;nome;situacao;qtd_imagens;capa;todas_as_urls',
  ...linhas.map((l) =>
    [l.id, esc(l.codigo), esc(l.nome), l.situacao, l.externas.length + l.internas.length, esc(l.capa ?? ''), esc([...l.externas, ...l.internas].join(' | '))].join(';'),
  ),
].join('\n')
writeFileSync(join(OUT_DIR, `imagens-${hoje}.csv`), '﻿' + csv)

const semImagem = linhas.filter((l) => !l.externas.length && !l.internas.length)
console.log(`\n✅ backup salvo:`)
console.log(`   ${jsonPath}`)
console.log(`   ${join(OUT_DIR, `imagens-${hoje}.csv`)}`)
console.log(`\n   ${linhas.length} produtos · ${linhas.reduce((a, l) => a + l.externas.length + l.internas.length, 0)} imagens no total`)
if (semImagem.length) {
  console.log(`   ⚠️  ${semImagem.length} sem nenhuma imagem:`)
  semImagem.slice(0, 10).forEach((l) => console.log(`      ${l.codigo || l.id} — ${l.nome}`))
  if (semImagem.length > 10) console.log(`      … e mais ${semImagem.length - 10}`)
}
