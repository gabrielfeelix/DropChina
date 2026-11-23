/**
 * Corrige o preço da Scooter X13 no Bling (22/nov/2026).
 * Padrão da loja (dc-pdp.liquid): `price` = valor CHEIO do cartão; o Pix vem do metafield
 * dropchina.pix_price na Shopify. Banner: R$ 4.500 à vista · 10× R$ 550 → preço cheio 5.500.
 *
 * Envia SÓ { preco } (Bling v3 faz merge por campo — ver set-precos.ts).
 * GUARDA: no 1º produto confere nome/variações/fotos antes e depois; aborta se mudar.
 * O preço do VÍNCULO multiloja é só leitura na API (ver STATUS.md).
 */
import { withBling } from '../api/client.js'
import { updateProduto } from '../api/produtos.js'

const PRECO_CHEIO = 5500
const IDS = [16738890757, 16738890758, 16738890759, 16738890760, 16738890761, 16738890762]

const snap = async (id: number) => {
  const p: any = (await withBling((b) => b.produtos.find({ idProduto: id } as any))).data
  return { codigo: p.codigo, preco: p.preco, assinatura: JSON.stringify([p.nome, p.formato, (p.variacoes ?? []).length, p.midia?.imagens?.externas?.length, p.categoria?.id]) }
}

for (const [i, id] of IDS.entries()) {
  const antes = await snap(id)
  if (antes.preco === PRECO_CHEIO) { console.log(`⏭️  ${antes.codigo} já está ${PRECO_CHEIO}`); continue }
  await updateProduto(id, { preco: PRECO_CHEIO } as any)
  const depois = await snap(id)
  console.log(`${depois.codigo.padEnd(22)} ${antes.preco} → ${depois.preco}`)
  if (i === 0 && antes.assinatura !== depois.assinatura) {
    console.error(`🛑 ABORTADO: cadastro mudou além do preço\n   antes  ${antes.assinatura}\n   depois ${depois.assinatura}`)
    process.exit(1)
  }
}
