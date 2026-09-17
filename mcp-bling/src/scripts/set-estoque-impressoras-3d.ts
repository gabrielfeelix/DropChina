/**
 * Lança estoque das impressoras 3D subidas em 16/set/2026.
 *
 * O Augusto pediu 10 de cada, MENOS a P2S Combo — que ainda não chegou e fica em 0.
 *
 * Usa operação de BALANÇO ('B' = define saldo absoluto, não soma), no depósito padrão
 * (Geral, id 14888019804). O estoque nasce no Bling e desce sozinho para a Shopify.
 *
 *   npx tsx src/scripts/set-estoque-impressoras-3d.ts --dry
 *   npx tsx src/scripts/set-estoque-impressoras-3d.ts
 */
import { withBling } from '../api/client.js'

const DRY = process.argv.includes('--dry')

const ALVOS: { id: number; codigo: string; quantidade: number; nota?: string }[] = [
  { id: 16706875287, codigo: 'Bambu P2S Combo', quantidade: 0, nota: 'não chegou — fica zerada' },
  { id: 16666672161, codigo: 'A1 mini', quantidade: 10 },
  { id: 16706875289, codigo: 'Bambu A1', quantidade: 10 },
  { id: 16666672210, codigo: 'Impressora Snapmaker', quantidade: 10 },
]

async function depositoPadraoId(): Promise<{ id: number; descricao: string }> {
  const res = await withBling((b) => b.depositos.get({ limite: 100 } as any))
  const deps = (res.data ?? []) as { id: number; descricao: string; padrao: boolean }[]
  const padrao = deps.find((d) => d.padrao) ?? deps[0]
  if (!padrao) throw new Error('Nenhum depósito encontrado no Bling.')
  return { id: padrao.id, descricao: padrao.descricao }
}

const dep = await depositoPadraoId()
console.log(`Depósito: ${dep.descricao} (id ${dep.id})${DRY ? ' · DRY RUN' : ''}\n`)

for (const alvo of ALVOS) {
  const antes: any = await withBling((b) => b.produtos.find({ idProduto: alvo.id } as any))
  const saldoAtual = antes?.data?.estoque?.saldoVirtualTotal ?? 0

  if (alvo.quantidade === 0) {
    console.log(`── ${alvo.codigo}: mantido em ${saldoAtual}${alvo.nota ? ` (${alvo.nota})` : ''}`)
    continue
  }

  console.log(`── ${alvo.codigo}: ${saldoAtual} → ${alvo.quantidade}`)
  if (DRY) continue

  try {
    await withBling((b) =>
      b.estoques.create({
        produto: { id: alvo.id },
        deposito: { id: dep.id },
        operacao: 'B', // Balanço = define saldo absoluto
        quantidade: alvo.quantidade,
        observacoes: 'Carga inicial impressoras 3D (pedido do Augusto, 09/2026)',
      } as any),
    )
    const dps: any = await withBling((b) => b.produtos.find({ idProduto: alvo.id } as any))
    const novo = dps?.data?.estoque?.saldoVirtualTotal ?? 0
    console.log(novo === alvo.quantidade ? `   ok → saldo ${novo}` : `   ⚠️ gravado mas saldo está ${novo}`)
  } catch (err) {
    console.error('   ERRO:', err instanceof Error ? err.message : err)
  }
}

console.log('')
