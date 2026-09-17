/**
 * Cadastra/atualiza no BLING as 4 impressoras 3D pedidas pelo Augusto (16/set/2026).
 * O Bling é a fonte da verdade — este script roda DEPOIS do upload na Shopify,
 * casando pelo `codigo` (= SKU da Shopify), que é o que cria o vínculo multiloja.
 *
 *   npx tsx src/scripts/cadastrar-impressoras-3d.ts --dry   # não grava
 *   npx tsx src/scripts/cadastrar-impressoras-3d.ts         # grava
 *
 * Depois de rodar (ver docs/handoff-2026-09-16-impressoras-3d.md, seção dos "dois cliques"):
 *   - Vínculo multiloja: dá por API (`produtosLojas.create`), e o vínculo NOVO já nasce com o
 *     preço certo — não precisa de clique. Ver criar-vinculos-shopify.ts
 *   - "Sincronizar preços do sistema na loja virtual": só é necessário para produto cujo vínculo
 *     JÁ EXISTIA (o vínculo guarda preço próprio, e a API não deixa atualizar — testado 17/09)
 *
 * NCM 8485.20.00 = fabricação aditiva (impressora 3D FDM). Já validado e em uso nos
 * produtos existentes (A1 Combo id 16666672161, Snapmaker id 16666672210).
 * Ver docs/ncm-gaps-contador.md.
 */
import { withBling } from '../api/client.js'

const DRY = process.argv.includes('--dry')

const CATEGORIA_IMPRESSORAS_3D = 13755668
const NCM_IMPRESSORA_3D = '8485.20.00'
const ORIGEM_IMPORTADA_DIRETA = 0 // mesmo valor dos produtos já cadastrados

type Produto = {
  id?: number // quando já existe no Bling
  codigo: string
  nome: string
  preco: number
  marca: string
  pesoBruto: number
  gtin?: string
  dimensoes: { largura: number; altura: number; profundidade: number }
  descricaoCurta: string
  imagens: string[]
}

const PRODUTOS: Produto[] = [
  {
    codigo: 'Bambu P2S Combo',
    nome: 'Impressora 3D Bambu Lab P2S Combo com AMS 2 Pro Multicor 127/220v',
    preco: 10000,
    marca: 'Bambu Lab',
    pesoBruto: 20.5,
    dimensoes: { largura: 48, altura: 55, profundidade: 48 },
    descricaoCurta:
      'Impressora 3D Bambu Lab P2S Combo com AMS 2 Pro. FDM de câmara fechada até 50°C, 600 mm/s, ' +
      'bico até 300°C e mesa até 110°C. Volume 25,6×25,6×25,6 cm. Imprime PLA, PETG, ABS, ASA, TPU, PA, PC e compostos com fibra. ' +
      'Multicor automático com AMS 2 Pro e secagem ativa de filamento. Bivolt.',
    // ⚠️ NÃO reincluir `combo_2026.avif`: arte promocional do 3dprime, com preço e
    // WhatsApp DELES. O Augusto mandou tirar (17/09).
    imagens: ['https://3dprime.com.br/wp-content/uploads/3DPRIME_P2SE-scaled-1.avif'],
  },
  {
    // JÁ EXISTE no Bling — atualiza preço, peso e descrição. NÃO trocar o código (quebra o vínculo).
    id: 16666672161,
    codigo: 'A1 mini',
    nome: 'Impressora 3D Bambu Lab A1 Combo com AMS Lite Multicor 127/220v',
    preco: 4760,
    marca: 'Bambu Lab',
    pesoBruto: 18,
    dimensoes: { largura: 57, altura: 44, profundidade: 55 },
    descricaoCurta:
      'Impressora 3D Bambu Lab A1 Combo com AMS Lite (impressão multicor automática em até 4 cores). ' +
      'FDM, 500 mm/s, bico all metal até 300°C, mesa PEI texturizada até 100°C. Volume 25,6×25,6×25,6 cm. ' +
      'Nivelamento automático completo. Imprime PLA, PETG, TPU e PVA. Bivolt.',
    imagens: [
      'https://3dprime.com.br/wp-content/uploads/A1-combo.png',
      'https://3dprime.com.br/wp-content/uploads/A1_2.png',
      'https://3dprime.com.br/wp-content/uploads/A1-2.png',
    ],
  },
  {
    codigo: 'Bambu A1',
    nome: 'Impressora 3D Bambu Lab A1 Nivelamento Automatico 127/220v',
    preco: 3170,
    marca: 'Bambu Lab',
    pesoBruto: 15.5,
    dimensoes: { largura: 53, altura: 33, profundidade: 56 },
    descricaoCurta:
      'Impressora 3D Bambu Lab A1. FDM, 500 mm/s, bico all metal de aço inoxidável até 300°C, ' +
      'mesa PEI texturizada até 100°C. Volume 25,6×25,6×25,6 cm. Nivelamento automático avançado, ' +
      'plataforma magnética flexível e operação silenciosa. Imprime PLA, PETG, TPU e PVA. Bivolt.',
    imagens: [
      'https://3dprime.com.br/wp-content/uploads/A1-1.png',
      'https://3dprime.com.br/wp-content/uploads/A1-2.png',
    ],
  },
  {
    // JÁ EXISTE — só ajuste de preço (16.900 → 12.999) e descrição. Imagens já cadastradas: não mexer.
    id: 16666672210,
    codigo: 'Impressora Snapmaker',
    nome: 'Impressora 3D Snapmaker U1 Multicor 4 Cabecotes 127/220v Branco',
    preco: 12999,
    marca: 'Snapmaker',
    pesoBruto: 27,
    gtin: '6971573442709', // já cadastrado no Bling, preservado
    dimensoes: { largura: 58, altura: 50, profundidade: 54 },
    descricaoCurta:
      'Impressora 3D Snapmaker U1 com 4 extrusores independentes para impressão multicor real, ' +
      'sem purga e sem torre de descarte. FDM, mesa aquecida até 100°C, zona de impressão 27 cm. Bivolt.',
    imagens: [], // preserva as 6 já cadastradas
  },
]

function payload(p: Produto) {
  const body: any = {
    nome: p.nome,
    codigo: p.codigo,
    preco: p.preco,
    tipo: 'P',
    situacao: 'A',
    formato: 'S',
    unidade: 'UN',
    marca: p.marca,
    pesoBruto: p.pesoBruto,
    pesoLiquido: p.pesoBruto,
    descricaoCurta: p.descricaoCurta,
    categoria: { id: CATEGORIA_IMPRESSORAS_3D },
    dimensoes: { ...p.dimensoes, unidadeMedida: 2 }, // 2 = centímetros
    tributacao: { ncm: NCM_IMPRESSORA_3D, origem: ORIGEM_IMPORTADA_DIRETA },
  }
  if (p.gtin) body.gtin = p.gtin
  // A API v3 só grava imagem por URL externa (não aceita upload). Ver handoff-2026-09-16 §4.
  if (p.imagens.length) body.midia = { imagens: { externas: p.imagens.map((link) => ({ link })) } }
  return body
}

for (const p of PRODUTOS) {
  const acao = p.id ? 'ATUALIZAR' : 'CRIAR'
  console.log(`\n── [${acao}] "${p.codigo}" — ${p.nome}`)
  console.log(`   R$ ${p.preco} · ${p.pesoBruto} kg · NCM ${NCM_IMPRESSORA_3D} · ${p.imagens.length} imgs`)

  if (DRY) {
    console.log('   (dry) payload:', JSON.stringify(payload(p)).slice(0, 220) + '...')
    continue
  }

  try {
    if (p.id) {
      await withBling((b) => b.produtos.update({ idProduto: p.id, ...payload(p) } as any))
      console.log(`   ok → atualizado (id ${p.id})`)
    } else {
      const r: any = await withBling((b) => b.produtos.create(payload(p) as any))
      console.log(`   ok → criado id ${r?.data?.id ?? '(id não retornado)'}`)
    }
  } catch (err) {
    console.error('   ERRO:', err instanceof Error ? err.message : err)
  }
}

console.log(`
──────────────────────────────────────────────────────────
Próximos passos:
  1. Vínculo multiloja → por API (produtosLojas.create), já com o preço certo
  2. "Sincronizar preços" no painel → SÓ para produto de vínculo antigo
  3. Lançar o estoque — sem saldo não vende (set-estoque-impressoras-3d.ts)
──────────────────────────────────────────────────────────`)
