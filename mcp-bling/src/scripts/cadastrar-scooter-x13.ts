/**
 * Cadastra no BLING a Scooter Elétrica DC AZM X13 com VARIAÇÃO DE COR (22/nov/2026, pedido do Augusto).
 * Dados (preço, fotos por cor, descrição, medidas) em catalogo/scooter-x13.json — mesma fonte do upload Shopify.
 *
 * ⚠️ NCM NÃO preenchido: não há NCM confirmado pela contadora para scooter elétrica.
 *    Sem NCM a NF-e não sai — levar para a contadora junto com os outros gaps.
 * ⚠️ Rosa aparece no banner, mas não tem foto → fica de fora até chegar foto.
 *
 *   npx tsx src/scripts/cadastrar-scooter-x13.ts --dry   # não grava
 *   npx tsx src/scripts/cadastrar-scooter-x13.ts         # grava (idempotente: pula se o SKU já existe)
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { withBling } from '../api/client.js'

const DRY = process.argv.includes('--dry')
const CATEGORIA_MOBILIDADE = 13755672
const DEPOSITO_GERAL = 14888019804

const __dirname = dirname(fileURLToPath(import.meta.url))
const D = JSON.parse(readFileSync(join(__dirname, '..', '..', '..', 'catalogo', 'scooter-x13.json'), 'utf8'))
type Cor = { cor: string; sufixo: string; fotos: string[] }
const CORES: Cor[] = D.cores

const comum = {
  tipo: 'P', situacao: 'A', unidade: 'UN', marca: D.marca,
  pesoBruto: D.pesoBrutoKg, pesoLiquido: D.pesoBrutoKg,
  dimensoes: { ...D.dimensoesCm, unidadeMedida: 2 }, // 2 = cm
  categoria: { id: CATEGORIA_MOBILIDADE },
  tributacao: { origem: 0 },
}
const imgs = (links: string[]) => ({ imagens: { externas: links.map((link) => ({ link })) } })

const payload: any = {
  ...comum,
  nome: D.nome, codigo: D.sku, preco: D.preco, formato: 'V',
  descricaoCurta: D.descricaoHtml,
  // pai: 1ª foto de cada cor primeiro (vitrine mostra a variedade), depois o resto
  midia: imgs([...CORES.map((c) => c.fotos[0]), ...CORES.flatMap((c) => c.fotos.slice(1)), ...D.fotosGerais]),
  variacoes: CORES.map((c, i) => ({
    ...comum,
    nome: `Cor:${c.cor}`,
    codigo: `${D.sku}-${c.sufixo}`,
    preco: D.preco, formato: 'S',
    midia: imgs([...c.fotos, ...D.fotosGerais]),
    variacao: { nome: `Cor:${c.cor}`, ordem: i + 1, produtoPai: { cloneInfo: true } },
  })),
}

const existe: any = await withBling((b) => b.produtos.get({ codigos: [D.sku] } as any))
if ((existe.data ?? []).length) {
  console.log(`⏭️  ${D.sku} já existe (id ${existe.data[0].id}) — nada a criar.`)
  process.exit(0)
}

console.log(`${DRY ? '🧪 DRY' : '🚀 GRAVANDO'} — ${D.nome}`)
console.log(`   SKU ${D.sku} · R$ ${D.preco} · ${CORES.length} cores × ${D.estoquePorCor} un · ${payload.midia.imagens.externas.length} fotos no pai`)
for (const v of payload.variacoes) console.log(`   ↳ ${v.codigo.padEnd(22)} ${v.midia.imagens.externas.length} fotos`)
if (DRY) process.exit(0)

const r: any = await withBling((b) => b.produtos.create(payload))
const idPai = r?.data?.id
console.log(`✅ pai criado id ${idPai}`)

const pai: any = await withBling((b) => b.produtos.find({ idProduto: idPai } as any))
const vars = (pai?.data?.variacoes ?? []) as { id: number; codigo: string }[]
console.log(`   ${vars.length} variações: ${vars.map((v) => `${v.codigo}=${v.id}`).join(' · ')}`)

for (const v of vars) {
  await withBling((b) => b.estoques.create({
    produto: { id: v.id }, deposito: { id: DEPOSITO_GERAL }, operacao: 'B', quantidade: D.estoquePorCor,
    observacoes: 'Carga inicial scooter X13 (Augusto, 22/11/2026)',
  } as any))
  console.log(`   📦 ${v.codigo}: saldo ${D.estoquePorCor}`)
}
