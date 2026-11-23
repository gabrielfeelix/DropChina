/**
 * Vínculo multiloja Bling↔Shopify da Scooter X13 (22/nov/2026).
 * Pai → ID do produto Shopify · cada variação de cor → ID da variante Shopify
 * (a Shopify controla estoque por variante — ver handoff-shopify-bling-sync.md, passo 2).
 * Idempotente: pula quem já tem vínculo na loja.
 *
 *   npx tsx src/scripts/vincular-scooter-x13.ts
 */
import { withBling } from '../api/client.js'

const LOJA_ID = 206107628 // Dropchina oficial
const PRECO = 4500
const ALVOS: { sku: string; idBling: number; idShopify: string }[] = [
  { sku: 'DC-AZM-X13', idBling: 16738890757, idShopify: '10441739272411' },
  { sku: 'DC-AZM-X13-VERMELHO', idBling: 16738890758, idShopify: '51237539447003' },
  { sku: 'DC-AZM-X13-PRETO', idBling: 16738890759, idShopify: '51237539479771' },
  { sku: 'DC-AZM-X13-AZUL', idBling: 16738890760, idShopify: '51237539512539' },
  { sku: 'DC-AZM-X13-BRANCO', idBling: 16738890761, idShopify: '51237539545307' },
  { sku: 'DC-AZM-X13-CINZA', idBling: 16738890762, idShopify: '51237539578075' },
]

for (const a of ALVOS) {
  const ex: any = await withBling((b) => b.produtosLojas.get({ idLoja: LOJA_ID, idProduto: a.idBling } as any))
  if ((ex.data ?? []).length) { console.log(`⏭️  ${a.sku} já vinculado (${ex.data[0].codigo})`); continue }
  try {
    await withBling((b) => b.produtosLojas.create({ codigo: a.idShopify, preco: PRECO, produto: { id: a.idBling }, loja: { id: LOJA_ID } } as any))
    console.log(`✅ ${a.sku.padEnd(22)} → loja ${a.idShopify}`)
  } catch (e) {
    console.log(`⚠️ ${a.sku}: ${e instanceof Error ? e.message : e}`)
  }
}
