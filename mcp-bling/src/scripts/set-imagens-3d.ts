/**
 * Grava as imagens externas dos 3 produtos de impressora 3D que ficaram sem mídia
 * no cadastro de 16/set/2026.
 *
 * Por que existe: no update em massa (`cadastrar-impressoras-3d.ts`) o Bling aceitou o
 * payload e DESCARTOU o campo `midia` silenciosamente — preço e NCM gravaram, imagem não.
 * Aqui fazemos `find` → merge do objeto completo → `update`, que é o que funciona.
 *
 * As URLs são do CDN da Shopify (mesmo padrão já em uso na Snapmaker id 16666672210),
 * e não do site do fornecedor: a Shopify já copiou as imagens para o CDN dela, então o
 * link não morre se o 3dprime sair do ar.
 *
 *   npx tsx src/scripts/set-imagens-3d.ts --dry
 *   npx tsx src/scripts/set-imagens-3d.ts
 */
import { withBling } from '../api/client.js'

const DRY = process.argv.includes('--dry')
const CDN = 'https://cdn.shopify.com/s/files/1/0829/0618/5947/files'

const ALVOS: { id: number; codigo: string; imagens: string[] }[] = [
  {
    id: 16706875287,
    codigo: 'Bambu P2S Combo',
    // combo_2026.avif REMOVIDA em 17/09: arte do 3dprime com preço e WhatsApp deles
    imagens: [`${CDN}/3DPRIME_P2SE-scaled-1.avif`],
  },
  {
    id: 16666672161,
    codigo: 'A1 mini',
    imagens: [`${CDN}/A1-combo.png`, `${CDN}/A1_2.png`, `${CDN}/A1-2.png`],
  },
  {
    id: 16706875289,
    codigo: 'Bambu A1',
    imagens: [`${CDN}/A1-1.png`, `${CDN}/A1-2_b73120ed-3f85-406b-85e0-81ed0709e3e5.png`],
  },
]

for (const alvo of ALVOS) {
  console.log(`\n── ${alvo.codigo} (id ${alvo.id}) — ${alvo.imagens.length} imagens`)

  const atual: any = await withBling((b) => b.produtos.find({ idProduto: alvo.id } as any))
  const p = atual?.data ?? {}
  const jaTem = p.midia?.imagens?.externas ?? []
  if (jaTem.length >= alvo.imagens.length) {
    console.log(`   já tem ${jaTem.length} imagem(ns) — pulando para não sobrescrever`)
    continue
  }
  if (jaTem.length) console.log(`   tem ${jaTem.length} de ${alvo.imagens.length} — regravando o conjunto completo`)

  // Reenvia o produto inteiro com a mídia acoplada; update parcial de `midia` é ignorado.
  const body = {
    idProduto: alvo.id,
    nome: p.nome,
    codigo: p.codigo,
    preco: p.preco,
    tipo: p.tipo,
    situacao: p.situacao,
    formato: p.formato,
    unidade: p.unidade,
    marca: p.marca,
    pesoBruto: p.pesoBruto,
    pesoLiquido: p.pesoLiquido,
    descricaoCurta: p.descricaoCurta,
    categoria: p.categoria,
    dimensoes: p.dimensoes,
    tributacao: p.tributacao,
    ...(p.gtin ? { gtin: p.gtin } : {}),
    // ⚠️ PEGADINHA (descoberta por tentativa em 16/09): para GRAVAR imagem externa a chave
    // é `imagens.imagensURL`, um array de `{ link }` — NÃO `imagens.externas`, que é o
    // formato de LEITURA (o find devolve o resultado lá). Mandar `externas` no update faz a
    // API responder 200 e descartar a mídia em silêncio. Mandar os dois juntos também falha.
    // `video` é obrigatório dentro de `midia`.
    midia: {
      video: { url: p.midia?.video?.url ?? '' },
      imagens: { imagensURL: alvo.imagens.map((link) => ({ link })) },
    },
  }

  if (DRY) {
    console.log('   (dry)', alvo.imagens.join('\n         '))
    continue
  }

  try {
    await withBling((b) => b.produtos.update(body as any))
    const conf: any = await withBling((b) => b.produtos.find({ idProduto: alvo.id } as any))
    const n = conf?.data?.midia?.imagens?.externas?.length ?? 0
    console.log(n ? `   ok → ${n} imagens gravadas` : '   ⚠️ update aceito mas Bling segue com 0 imagens')
  } catch (err) {
    console.error('   ERRO:', err instanceof Error ? err.message : err)
  }
}

console.log('')
