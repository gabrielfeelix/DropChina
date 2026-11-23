/**
 * Sobe a Scooter Elétrica DC AZM X13 na SHOPIFY com variação de COR (22/nov/2026).
 * Dados em catalogo/scooter-x13.json (mesma fonte do Bling — cadastrar-scooter-x13.ts).
 *
 * SKUs das variações = SKUs das variações no Bling (DC-AZM-X13-<COR>) → casa o vínculo.
 * Cada variação recebe a 1ª foto da sua cor (ao clicar na cor, a galeria pula pra ela).
 *
 *   node catalogo/upload-scooter-x13.mjs --dry
 *   node catalogo/upload-scooter-x13.mjs
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const STORE = "akfd19-1c.myshopify.com";
const PUBLICATION_ID = "gid://shopify/Publication/196225990875"; // Loja Virtual
const DRY = process.argv.includes("--dry");
const D = JSON.parse(readFileSync(new URL("./scooter-x13.json", import.meta.url), "utf8"));

function exec(query, variables = {}) {
  const args = ["store", "execute", `--store=${STORE}`, "--allow-mutations", "--query", query];
  if (Object.keys(variables).length) args.push("--variables", JSON.stringify(variables));
  const res = spawnSync("shopify", args, { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (res.status !== 0) { console.error("CLI error:", res.stderr, res.stdout); throw new Error("shopify CLI exited non-zero"); }
  const i = res.stdout.indexOf("{\n") >= 0 ? res.stdout.indexOf("{\n") : res.stdout.indexOf("{");
  return JSON.parse(res.stdout.slice(i));
}
const pick = (r, k) => r?.[k] || r?.data?.[k];

const Q_BYSKU = `query($q: String!){ productVariants(first:5, query:$q){ nodes{ id sku product{ id handle } } } }`;
const M_SET = `mutation($input: ProductSetInput!){ productSet(input:$input, synchronous:true){ product{ id handle variants(first:20){ nodes{ id sku } } } userErrors{ field message } } }`;
const M_PUB = `mutation($id: ID!, $pub: ID!){ publishablePublish(id:$id, input:{publicationId:$pub}){ userErrors{ message } } }`;

const ja = pick(exec(Q_BYSKU, { q: `sku:${D.sku}-VERMELHO` }), "productVariants")?.nodes?.[0];
if (ja) { console.log(`⏭️  já existe na Shopify: ${ja.product.id} (${ja.product.handle})`); process.exit(0); }

// Mídia: 1ª foto de cada cor no topo (capa = vermelho), depois as demais e as gerais.
const ordem = [...D.cores.map((c) => c.fotos[0]), ...D.cores.flatMap((c) => c.fotos.slice(1)), ...D.fotosGerais];
const files = ordem.map((src) => ({ originalSource: src, contentType: "IMAGE", alt: D.nome }));

const input = {
  title: D.nome,
  descriptionHtml: D.descricaoHtml,
  vendor: D.marca,
  productType: "Mobilidade Elétrica",
  tags: ["categoria-mobilidade-eletrica", "marca-azm", "scooter-eletrica"],
  status: "ACTIVE",
  files,
  metafields: [
    { namespace: "dropchina", key: "pix_price", type: "number_decimal", value: String(D.precoPix) },
    { namespace: "dropchina", key: "installments_max", type: "number_integer", value: String(D.parcelas) },
  ],
  productOptions: [{ name: "Cor", values: D.cores.map((c) => ({ name: c.cor })) }],
  variants: D.cores.map((c) => ({
    optionValues: [{ optionName: "Cor", name: c.cor }],
    sku: `${D.sku}-${c.sufixo}`,
    price: D.preco.toFixed(2), // cheio (cartão) — o Pix vai no metafield abaixo
    file: { originalSource: c.fotos[0], contentType: "IMAGE", alt: `${D.nome} — ${c.cor}` },
    inventoryPolicy: "DENY",
    inventoryItem: { tracked: true, measurement: { weight: { value: D.pesoBrutoKg, unit: "KILOGRAMS" } } },
  })),
};

console.log(`${DRY ? "🧪 DRY" : "🚀 GRAVANDO"} — ${D.nome}`);
console.log(`   ${input.variants.length} cores · ${files.length} fotos · Pix R$ ${D.precoPix} · cartão R$ ${D.preco} em ${D.parcelas}x`);
if (DRY) process.exit(0);

const out = pick(exec(M_SET, { input }), "productSet");
if (out?.userErrors?.length) { console.error("ERRO:", JSON.stringify(out.userErrors, null, 1)); process.exit(1); }
const p = out.product;
console.log(`✅ ${p.id} · /products/${p.handle}`);
for (const v of p.variants.nodes) console.log(`   ${v.sku} → ${v.id}`);

const po = pick(exec(M_PUB, { id: p.id, pub: PUBLICATION_ID }), "publishablePublish");
console.log(po?.userErrors?.length ? `PUB ERRO: ${JSON.stringify(po.userErrors)}` : "   publicado na Loja Virtual");
