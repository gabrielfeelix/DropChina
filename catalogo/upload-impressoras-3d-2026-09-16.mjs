/**
 * Sobe/atualiza as 4 impressoras 3D pedidas pelo Augusto no WhatsApp (16/set/2026).
 * Fonte dos dados: 3dprime.com.br (fornecedor) + bambulab.com. Preços ditados pelo Augusto.
 *
 * Decisão de preço (confirmada pelo Gabriel em 16/09):
 *   price = valor à vista no PIX   ·   compareAtPrice = valor cheio/parcelado
 *
 * ⚠️ O Bling é a fonte da verdade. Este script escreve na SHOPIFY porque o token do Bling
 *    está expirado (ver docs/handoff-2026-09-16.md §2). Depois de reautorizar, cadastrar
 *    os mesmos SKUs no Bling com NCM 8485.20.00 para o vínculo casar.
 *
 *   node catalogo/upload-impressoras-3d-2026-09-16.mjs --dry    # não grava
 *   node catalogo/upload-impressoras-3d-2026-09-16.mjs          # grava
 */
import { spawnSync } from "node:child_process";

const STORE = "akfd19-1c.myshopify.com";
const PUBLICATION_ID = "gid://shopify/Publication/196225990875"; // Loja Virtual
const LOCATION_ID = "gid://shopify/Location/91848278235";
const DRY = process.argv.includes("--dry");

function exec(query, variables = {}) {
  const args = ["store", "execute", `--store=${STORE}`, "--allow-mutations", "--query", query];
  if (Object.keys(variables).length) args.push("--variables", JSON.stringify(variables));
  const res = spawnSync("shopify", args, { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (res.status !== 0) { console.error("CLI error:", res.stderr); throw new Error("shopify CLI exited non-zero"); }
  const i = res.stdout.indexOf("{\n") >= 0 ? res.stdout.indexOf("{\n") : res.stdout.indexOf("{");
  return JSON.parse(res.stdout.slice(i));
}

/** Bloco de especificações -> HTML da PDP, no padrão visual do tema. */
function pdp({ lead, destaques, specs }) {
  const ul = destaques.map((d) => `<li>${d}</li>`).join("");
  const tr = Object.entries(specs)
    .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${v}</td></tr>`).join("");
  return [
    `<p>${lead}</p>`,
    `<h3>Destaques</h3><ul>${ul}</ul>`,
    `<h3>Especificações técnicas</h3>`,
    `<table><tbody>${tr}</tbody></table>`,
    `<p><small>Produto original, lacrado, com nota fiscal e garantia. Bivolt conforme a versão selecionada.</small></p>`,
  ].join("\n");
}

const PRODUTOS = [
  {
    sku: "Bambu P2S Combo",
    title: "Impressora 3D Bambu Lab P2S Combo com AMS 2 Pro — Multicor, 600 mm/s",
    vendor: "Bambu Lab",
    productType: "Impressoras 3D",
    tags: ["categoria-impressao-3d", "marca-bambu-lab"],
    price: "10000.00",         // Augusto: "R$10.000,00 avista pix"
    // sem compareAtPrice: 18×795 = 14.310 nunca foi preço de venda real, e virava
    // um "desconto" de 43% fora do padrão dos outros 3. Decisão do Gabriel, 17/09.
    compareAtPrice: null,
    weight: 20.5,               // 14,9 kg líq. + AMS 2 Pro + embalagem
    images: [
      // ⚠️ NÃO reincluir `combo_2026.avif`: é arte promocional do 3dprime, com preço e
      // WhatsApp DELES. O Augusto mandou tirar (17/09). Removida da loja e do Bling.
      "https://3dprime.com.br/wp-content/uploads/3DPRIME_P2SE-scaled-1.avif",
    ],
    descriptionHtml: pdp({
      lead: "A Bambu Lab P2S é a evolução da icônica P1S: mesma confiabilidade, agora com extrusora servo PMSM, calibração ativa de fluxo e detecção de falhas por IA. Acompanha o <strong>AMS 2 Pro</strong>, que seca o filamento 30% mais rápido e libera impressão multicor automática com até 4 materiais.",
      destaques: [
        "Velocidade de até <strong>600 mm/s</strong> com aceleração de 20.000 mm/s²",
        "Câmara fechada aquecida até 50 °C — imprime ABS, ASA, PC e PA sem empenar",
        "Extrusora servo PMSM com 8,5 kg de força (70% a mais que a geração anterior)",
        "Detecção por IA de spaghetti e acúmulo de material, com câmera Full HD 1080p",
        "Troca de bico em 30 segundos, sem ferramenta",
        "AMS 2 Pro incluso — multicor automático e secagem ativa de filamento",
      ],
      specs: {
        "Volume de impressão": "256 × 256 × 256 mm",
        "Velocidade máx. do cabeçote": "600 mm/s",
        "Aceleração máx.": "20.000 mm/s²",
        "Fluxo máx. do hotend": "40 mm³/s",
        "Temperatura máx. do bico": "300 °C",
        "Temperatura máx. da mesa": "110 °C",
        "Temperatura máx. da câmara": "50 °C",
        "Bico": "0,4 mm (aço endurecido) — aceita 0,2 / 0,6 / 0,8 mm",
        "Materiais": "PLA, PETG, ABS, ASA, TPU, PA, PC, PVA, PLA-CF, PAHT-CF",
        "Tela": "Touch de 5\" (854 × 480)",
        "Câmera": "1920 × 1080 @ 30 fps",
        "Conectividade": "Wi-Fi dual band · Bambu Handy (app)",
        "Processador": "NPU de 2 TOPS",
        "Dimensões": "392 × 406 × 478 mm",
        "Peso": "14,9 kg (sem o AMS)",
        "Software": "Bambu Studio (aceita G-code de terceiros)",
      },
    }),
  },
  {
    // JÁ EXISTE na loja — será ATUALIZADO, não recriado. SKU mantido para não quebrar o vínculo Bling.
    sku: "A1 mini",
    existingId: "gid://shopify/Product/9380935237851",
    title: "Impressora 3D Bambu Lab A1 Combo com AMS Lite — Multicor, 500 mm/s",
    vendor: "Bambu Lab",
    productType: "Impressoras 3D",
    tags: ["categoria-impressao-3d", "marca-bambu-lab"],
    price: "4760.00",           // Augusto: "4.760,00 avista no pix"
    compareAtPrice: "5299.00",  // Augusto: "5.299,00 em até 12x sem juros"
    weight: 18.0,
    images: [
      "https://3dprime.com.br/wp-content/uploads/A1-combo.png",
      "https://3dprime.com.br/wp-content/uploads/A1_2.png",
      "https://3dprime.com.br/wp-content/uploads/A1-2.png",
    ],
    descriptionHtml: pdp({
      lead: "A Bambu Lab A1 Combo chega com o <strong>AMS Lite</strong>, o sistema que troca filamento sozinho e libera impressão em até 4 cores sem você encostar na máquina. Nivelamento totalmente automático, extrusora all metal e 500 mm/s de velocidade — pronta para tirar da caixa e imprimir.",
      destaques: [
        "<strong>AMS Lite incluso</strong> — impressão em até 4 cores, troca automática",
        "Velocidade de até <strong>500 mm/s</strong>, aceleração acima de 10.000 mm/s²",
        "Nivelamento automático completo: sem parafuso, sem papel, sem calibração manual",
        "Extrusora all metal com bico de aço inoxidável até 300 °C",
        "Sensores de fim de filamento, emaranhado e recuperação de queda de energia",
        "Câmera 1080p com timelapse e monitoramento pelo celular",
      ],
      specs: {
        "Volume de impressão": "256 × 256 × 256 mm",
        "Velocidade máx.": "500 mm/s",
        "Aceleração máx.": "acima de 10.000 mm/s²",
        "Temperatura máx. do bico": "300 °C",
        "Temperatura máx. da mesa": "100 °C",
        "Extrusora": "All metal, bico de aço inoxidável",
        "Mesa": "Placa PEI texturizada Bambu",
        "Materiais": "PLA, PETG, TPU, PVA",
        "Não recomendado": "ABS, ASA, PC, PA, PET e compostos com fibra",
        "Câmera": "até 1080p com timelapse",
        "Armazenamento": "cartão microSD",
        "Conectividade": "Wi-Fi · Bambu Handy (app)",
        "Dimensões": "556 × 534 × 424 mm",
        "Software": "Bambu Studio",
      },
    }),
  },
  {
    sku: "Bambu A1",
    title: "Impressora 3D Bambu Lab A1 — Nivelamento Automático, 500 mm/s",
    vendor: "Bambu Lab",
    productType: "Impressoras 3D",
    tags: ["categoria-impressao-3d", "marca-bambu-lab"],
    price: "3170.00",           // Augusto: "3.170,00 avista no pix"
    compareAtPrice: "3529.00",  // Augusto: "3.529,00 em até 12x sem juros"
    weight: 15.5,
    images: [
      "https://3dprime.com.br/wp-content/uploads/A1-1.png",
      "https://3dprime.com.br/wp-content/uploads/A1-2.png",
    ],
    descriptionHtml: pdp({
      lead: "A porta de entrada da Bambu Lab sem abrir mão de desempenho. A A1 imprime a 500 mm/s, se nivela sozinha e roda silenciosa o bastante para ficar em cima da mesa do escritório ou do quarto. Ideal para quem está começando — e para quem já imprime e quer uma segunda máquina confiável.",
      destaques: [
        "Velocidade de até <strong>500 mm/s</strong> com aceleração acima de 10.000 mm/s²",
        "Nivelamento automático avançado — zero calibração manual",
        "Extrusora all metal com bico de aço inoxidável até 300 °C",
        "Plataforma magnética flexível: a peça sai com uma torcida",
        "Operação silenciosa, pensada para ambiente doméstico",
        "Pode receber o AMS Lite depois para virar multicor",
      ],
      specs: {
        "Volume de impressão": "256 × 256 × 256 mm",
        "Velocidade máx.": "500 mm/s",
        "Aceleração máx.": "acima de 10.000 mm/s²",
        "Temperatura máx. do bico": "300 °C",
        "Temperatura máx. da mesa": "100 °C",
        "Extrusora": "All metal, bico de aço inoxidável",
        "Mesa": "Placa PEI texturizada Bambu",
        "Materiais": "PLA, PETG, TPU, PVA",
        "Não recomendado": "ABS, ASA, PC, PA, PET e compostos com fibra",
        "Câmera": "até 1080p com timelapse",
        "Armazenamento": "cartão microSD",
        "Conectividade": "Wi-Fi · Bambu Handy (app)",
        "Dimensões": "530 × 557 × 326 mm",
        "Peso": "13 kg",
        "Software": "Bambu Studio",
      },
    }),
  },
  {
    // JÁ EXISTE — só ajuste de preço (16.900 -> pedido do Augusto) e enriquecimento da PDP.
    sku: "Impressora Snapmaker",
    existingId: "gid://shopify/Product/9422009565403",
    title: "Impressora 3D Snapmaker U1 — 4 Cabeçotes, Multicor Real",
    vendor: "Snapmaker",
    productType: "Impressoras 3D",
    tags: ["categoria-impressao-3d", "marca-snapmaker"],
    price: "12999.00",          // Augusto: "12.999,00 no pix avista"
    compareAtPrice: "14999.00", // Augusto: "18x sem juros no preço de 14.999,00"
    weight: 27,                 // já cadastrado na loja
    images: [],                 // já tem 6 imagens na loja — não mexer
    descriptionHtml: pdp({
      lead: "A Snapmaker U1 resolve o maior gargalo da impressão multicor: o desperdício. Com <strong>4 cabeçotes independentes</strong>, ela troca de cor sem purgar filamento e sem a torre de descarte — multicor de verdade, não revezamento em um bico só.",
      destaques: [
        "<strong>4 extrusores independentes</strong> — troca de cor sem purga e sem desperdício",
        "Multicor real: cada cabeçote carrega seu próprio material",
        "Mesa aquecida até 100 °C",
        "Zona de impressão de 27 cm",
        "Bivolt 127/220V",
      ],
      specs: {
        "Cabeçotes": "4 independentes",
        "Zona de impressão": "270 mm",
        "Temperatura máx. da mesa": "100 °C",
        "Tecnologia": "FDM",
        "Alimentação": "Bivolt 127/220V",
        "Peso": "27 kg",
      },
    }),
  },
];

const Q_BYSKU = `query($q: String!){ productVariants(first:20, query:$q){ nodes{ id sku product{ id title } } } }`;
const M_SET = `mutation($input: ProductSetInput!){ productSet(input:$input, synchronous:true){ product{ id title handle } userErrors{ field message } } }`;
const M_PUB = `mutation($id: ID!, $pub: ID!){ publishablePublish(id:$id, input:{publicationId:$pub}){ userErrors{ message } } }`;
const M_MEDIA = `mutation($id: ID!, $media: [CreateMediaInput!]!){ productCreateMedia(productId:$id, media:$media){ mediaUserErrors{ field message } media{ ... on MediaImage{ id } } } }`;

function findBySku(sku) {
  const r = exec(Q_BYSKU, { q: `sku:"${sku.replace(/"/g, "")}"` });
  const nodes = r?.productVariants?.nodes || r?.data?.productVariants?.nodes || [];
  return nodes.find((n) => n.sku === sku) || null;
}

function main() {
  console.log(`${PRODUTOS.length} produtos · ${DRY ? "DRY RUN (não grava)" : "GRAVANDO EM PRODUÇÃO"}\n`);

  for (const p of PRODUTOS) {
    const achado = p.existingId ? { product: { id: p.existingId } } : findBySku(p.sku);
    const id = achado?.product?.id || null;
    const acao = id ? "ATUALIZAR" : "CRIAR";
    console.log(`── [${acao}] ${p.sku} — ${p.title}`);
    console.log(`   preço ${p.price} (de ${p.compareAtPrice}) · ${p.weight} kg · ${p.images.length} imgs`);

    if (DRY) { console.log("   (dry) pulado\n"); continue; }

    const input = {
      ...(id ? { id } : {}),
      title: p.title,
      descriptionHtml: p.descriptionHtml,
      vendor: p.vendor,
      productType: p.productType,
      tags: p.tags,
      status: "ACTIVE",
      productOptions: [{ name: "Título", values: [{ name: "Padrão" }] }],
      variants: [{
        optionValues: [{ optionName: "Título", name: "Padrão" }],
        sku: p.sku,
        price: p.price,
        ...(p.compareAtPrice ? { compareAtPrice: p.compareAtPrice } : {}),
        inventoryItem: { tracked: true, measurement: { weight: { value: p.weight, unit: "KILOGRAMS" } } },
      }],
    };

    const r = exec(M_SET, { input });
    const out = r?.productSet || r?.data?.productSet;
    if (out?.userErrors?.length) { console.error("   ERRO:", JSON.stringify(out.userErrors)); continue; }
    const prodId = out?.product?.id;
    console.log(`   ok → ${prodId} (${out?.product?.handle})`);

    if (p.images.length) {
      const media = p.images.map((src) => ({ originalSource: src, mediaContentType: "IMAGE", alt: p.title }));
      const rm = exec(M_MEDIA, { id: prodId, media });
      const mo = rm?.productCreateMedia || rm?.data?.productCreateMedia;
      if (mo?.mediaUserErrors?.length) console.error("   IMG ERRO:", JSON.stringify(mo.mediaUserErrors));
      else console.log(`   ${mo?.media?.length || 0} imagens enviadas`);
    }

    const rp = exec(M_PUB, { id: prodId, pub: PUBLICATION_ID });
    const po = rp?.publishablePublish || rp?.data?.publishablePublish;
    if (po?.userErrors?.length) console.error("   PUB ERRO:", JSON.stringify(po.userErrors));
    else console.log("   publicado no canal Loja Virtual");
    console.log("");
  }
  console.log("Fim. Conferir na Shopify e depois cadastrar no Bling (NCM 8485.20.00).");
}

main();
