/**
 * Backup READ-ONLY das imagens de todos os produtos da Shopify.
 *
 * Salva JSON (para restaurar) + CSV (para conferir a olho) com a lista ORDENADA
 * das URLs de cada produto. Rede de segurança antes de mexer em ordem de imagem,
 * trocar capa ou reexportar em lote pelo Bling.
 *
 * NÃO escreve nada. Só lê.
 *
 *   node catalogo/backup-imagens-shopify.mjs
 *
 * Saída: backups/imagens-shopify-AAAA-MM-DD.json e .csv
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STORE = "akfd19-1c.myshopify.com";
const OUT_DIR = join(__dirname, "..", "backups");
const hoje = new Date().toISOString().slice(0, 10);

function exec(query, variables = {}) {
  const res = spawnSync(
    "shopify",
    ["store", "execute", `--store=${STORE}`, "--query", query, "--variables", JSON.stringify(variables)],
    { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 },
  );
  if (res.status !== 0) {
    console.error("CLI error:", res.stderr);
    throw new Error("shopify CLI exited non-zero");
  }
  const i = res.stdout.indexOf("{");
  return JSON.parse(res.stdout.slice(i));
}

const QUERY = `query($cursor: String) {
  products(first: 50, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id
      title
      handle
      status
      variants(first: 1) { nodes { sku } }
      media(first: 25) {
        nodes { ... on MediaImage { id image { url width height altText } } }
      }
    }
  }
}`;

const produtos = [];
let cursor = null;
for (;;) {
  const r = exec(QUERY, { cursor });
  const p = r?.data?.products ?? r?.products;
  if (!p) { console.error(JSON.stringify(r).slice(0, 500)); throw new Error("resposta inesperada"); }
  for (const n of p.nodes) {
    const imgs = (n.media?.nodes ?? [])
      .filter((m) => m?.image?.url)
      .map((m) => ({ url: m.image.url, w: m.image.width, h: m.image.height, alt: m.image.altText ?? "" }));
    produtos.push({
      id: n.id,
      sku: n.variants?.nodes?.[0]?.sku ?? "",
      titulo: n.title,
      handle: n.handle,
      status: n.status,
      capa: imgs[0]?.url ?? null,
      imagens: imgs,
    });
  }
  process.stdout.write(`\rlendo… ${produtos.length} produtos`);
  if (!p.pageInfo.hasNextPage) break;
  cursor = p.pageInfo.endCursor;
}
console.log("");

mkdirSync(OUT_DIR, { recursive: true });
const base = join(OUT_DIR, `imagens-shopify-${hoje}`);
writeFileSync(`${base}.json`, JSON.stringify({ geradoEm: new Date().toISOString(), loja: STORE, total: produtos.length, produtos }, null, 2));

const esc = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
const csv = [
  "sku;titulo;status;qtd_imagens;capa;todas_as_urls",
  ...produtos.map((p) =>
    [esc(p.sku), esc(p.titulo), p.status, p.imagens.length, esc(p.capa ?? ""), esc(p.imagens.map((i) => i.url).join(" | "))].join(";"),
  ),
].join("\n");
writeFileSync(`${base}.csv`, "﻿" + csv);

const semImg = produtos.filter((p) => !p.imagens.length);
const totalImgs = produtos.reduce((a, p) => a + p.imagens.length, 0);
console.log(`\n✅ backup salvo:\n   ${base}.json\n   ${base}.csv`);
console.log(`\n   ${produtos.length} produtos · ${totalImgs} imagens`);
if (semImg.length) {
  console.log(`   ⚠️  ${semImg.length} sem imagem:`);
  semImg.slice(0, 10).forEach((p) => console.log(`      ${p.sku || p.handle} — ${p.titulo}`));
  if (semImg.length > 10) console.log(`      … e mais ${semImg.length - 10}`);
}
