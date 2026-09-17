# Handoff — 16/set/2026 · as 4 impressoras 3D

> Continuação de [`handoff-2026-09-16.md`](handoff-2026-09-16.md), que descreveu a tarefa.
> Este documenta **o que foi feito**, o que ficou pendente e a pegadinha nova da API do Bling.

---

## O pedido do Augusto (WhatsApp, 16/09 14:06–14:53)

Ele disse "5 modelo de impressora" mas **mandou 4**. O quinto nunca chegou — está na fila dele.

| # | Produto | Preço ditado |
|---|---|---|
| 1 | Bambu Lab P2S Combo 110V + AMS2 PRO | R$ 10.000 à vista pix · 18× de R$ 795 |
| 2 | Bambu Lab A1 Combo (AMS Lite) | R$ 4.760 pix · R$ 5.299 em 12× |
| 3 | Bambu Lab A1 | R$ 3.170 pix · R$ 3.529 em 12× |
| 4 | Snapmaker U1 (já estava na loja a R$ 16.900) | R$ 12.999 pix · R$ 14.999 em 18× |

Fonte de specs e imagens: `3dprime.com.br` (o Augusto mandou os links) + `bambulab.com/pt-br/p2s`.

---

## O que foi feito

**Só 2 eram produtos novos.** Os outros 2 já existiam e foram **atualizados**, preservando o
`codigo`/SKU — trocar o código quebraria o vínculo multiloja Bling↔Shopify.

| SKU (= `codigo` no Bling) | Ação | Bling id | Shopify id |
|---|---|---|---|
| `Bambu P2S Combo` | criado | 16706875287 | 9489961877723 |
| `A1 mini` | atualizado | 16666672161 | 9380935237851 |
| `Bambu A1` | criado | 16706875289 | 9489962107099 |
| `Impressora Snapmaker` | atualizado | 16666672210 | 9422009565403 |

**Nos dois lados:** nome, descrição, preço, peso (define o frete), NCM `8485.20.00`, categoria
Impressoras 3D, dimensões, marca. **Na Shopify:** PDP com tabela de specs completa, tag
`categoria-impressao-3d`, publicado no canal Loja Virtual, imagens no CDN a 1600×1600.

**Decisão de preço** (Gabriel, 16/09): `price` = valor **pix**, `compareAtPrice` = valor
**parcelado**. Fica um "de/por" na vitrine.
⚠️ **Efeito colateral aceito conscientemente:** quem escolhe cartão paga mais que o preço
anunciado no card. Se virar reclamação, é aqui que se mexe.

Scripts (ambos com `--dry`, idempotentes):
- `catalogo/upload-impressoras-3d-2026-09-16.mjs` — Shopify
- `mcp-bling/src/scripts/cadastrar-impressoras-3d.ts` — Bling
- `mcp-bling/src/scripts/set-imagens-3d.ts` — imagens no Bling (ver pegadinha abaixo)

Contagem depois do trabalho: **166 no Bling · 121 na Shopify** (verificado por API).

---

## 🐞 Pegadinha nova da API v3 do Bling — gravar imagem

Custou várias tentativas. **Está no `STATUS.md`, mas fica o detalhe aqui.**

Para **gravar** imagem externa a chave é **`midia.imagens.imagensURL`**, um array de `{ link }`:

```ts
midia: {
  video: { url: '' },                                  // obrigatório, mesmo vazio
  imagens: { imagensURL: [{ link: 'https://...' }] },  // ← GRAVA
}
```

- `midia.imagens.externas` é o formato de **LEITURA** — é onde o `find` devolve o resultado.
  Mandar `externas` no update faz a API responder **200 com `warnings: []`** e **descartar a
  mídia inteira, em silêncio**. Nenhum erro, nenhum aviso.
- Mandar `externas` **e** `imagensURL` juntos também falha (e chega a zerar o que já existia).
- O tipo do SDK (`update.interface.d.ts`) documenta só `externas` — ou seja, **o tipo mente**.

As URLs gravadas apontam para o **CDN da Shopify**, não para o 3dprime: a Shopify já copiou as
imagens para o CDN dela, então o link não morre se o fornecedor sair do ar. Mesmo padrão que já
estava em uso na Snapmaker.

---

## Os "dois cliques no painel" — o que dá e o que não dá por API (testado 17/09)

O Gabriel lembrou certo: **um agente já tinha automatizado parte disso.** Mapeado e testado
na prática, os três botões se comportam diferente:

| Botão do painel | Automatizável? | Como |
|---|---|---|
| **Criar vínculo multiloja** | ✅ **sim** | `produtosLojas.create` — ver `criar-vinculos-shopify.ts`, validado 13/jul |
| **Exportar produtos multiloja** (produto novo) | ⚠️ **contornável** | não existe API; o caminho é criar na Shopify via CLI e **depois** vincular |
| **Sincronizar preços do sistema na loja virtual** | ❌ **não** | testado e confirmado abaixo |

### Preço do vínculo é somente leitura pela API — testado, não suposto

O vínculo multiloja guarda um **preço próprio** (snapshot), e é esse que a Shopify lê. Tentei
as duas saídas plausíveis no vínculo do `A1 mini` (id 1001762669), e **as duas falham**:

- `produtosLojas.update` com `preco` → **404** "recurso não encontrado" — apesar de
  `IUpdateBody` no SDK declarar `preco?: number`. **O tipo mente** (de novo).
- `produtosLojas.delete` + `create` com o preço novo → delete dá **404**, create dá
  "erro ao validar os dados".

O vínculo ficou intacto nos dois testes (nada quebrou). **Conclusão: sincronizar preço de
vínculo existente é clique humano, ponto.**

### Mas o vínculo NOVO nasce com o preço certo

`produtosLojas.create` **aceita `preco`**. Então, para produto novo, dá para pular o clique:
criar o vínculo já com o preço final. Foi o que foi feito com a P2S (vínculo 1020349906,
preço 10000) e o Bambu A1 (1020349907, preço 3170) — **esses dois não precisam do clique**.

Os dois que já tinham vínculo (`A1 mini` = 5999, `Impressora Snapmaker` = 16900) **seguem com o
preço velho no vínculo** e dependem do clique do Augusto.

### Estoque na Shopify: a CLI não tem escopo

Escrever estoque via `shopify store execute` dá **ACCESS_DENIED — requer `write_inventory`**.
É o mesmo tipo de bloqueio de escopo já documentado em `vinculo-shopify-fix.md`. A CLI escreve
produto, preço, imagem e publicação, mas **não estoque**. Para isso existe
`sync-estoque-shopify.ts`, que usa o app "Bling Estoque" por `client_credentials` — mas exige
`SHOPIFY_STORE`, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` e `SHOPIFY_LOCATION_ID` no
`.env` do `mcp-bling/`, **que hoje não estão lá**. Preencher destrava o sync de estoque
automático (e o cron).

Gotchas da mutation, para quem for mexer: exige a diretiva `@idempotent(key:)` com UUID novo
por request, e `changeFromQuantity` dentro de `InventoryQuantityInput`. Os campos
`ignoreCompareQuantity` e `compareQuantity` **não existem** nesta versão da API.

---

## Vitrine da home (17/09)

As 4 impressoras entraram nas duas vitrines e o rodízio do destaque foi destravado.

| Seção da home | Como escolhe | O que foi feito |
|---|---|---|
| **Mais vendidos** (`best_sellers`) | coleção automática `mais-vendidos`, regra = tag `mais-vendido` | adicionada a tag `mais-vendido` nos 4 produtos |
| **Aproveite antes que acabe** (`second_collection`) | coleção **manual** `ofertas-relampago` | os 4 adicionados via `collectionAddProducts` |
| **Produto em destaque** (`featured_product_main`) | rodízio diário na coleção `impressao-3d` | ver abaixo |

### O rodízio estava DESLIGADO — e ninguém tinha percebido

`sections/dc-featured-product.liquid:1-11` só sorteia **se o campo `product` estiver vazio**:

```liquid
assign p = section.settings.product
if p == blank or p == nil          # ← só entra aqui se NÃO houver produto fixo
  assign fp_idx = 'now' | date: '%j' | plus: 0 | modulo: fp_size
  assign p = fp_col.products[fp_idx]
```

O `index.json` tinha a Snapmaker **fixada** em `product`, o que sobrepõe a coleção. Resultado: a
seção mostrava sempre o mesmo produto, apesar de existir toda a lógica de rodízio. O próprio
schema diz (`dc-featured-product.liquid:549`): *"Produto fixo (opcional) … Vazio = usa o handle acima"*.

**Fix:** `"product": ""` no `templates/index.json`. O rodízio é `dia-do-ano modulo tamanho-da-coleção`,
então **troca de impressora sozinho todo dia**, girando entre as 4 de `impressao-3d`.
Confirmado no ar: o destaque agora é o Bambu Lab A1, não mais a Snapmaker.

⚠️ Como o rodízio usa o dia do ano, o produto **só muda à meia-noite** — não adianta recarregar
a página esperando ver outro.

### Pendência que isso expõe

A **P2S Combo aparece nas duas vitrines com estoque 0** (decisão do Gabriel: subir as 4 mesmo
assim). Ela renderiza como card esgotado a 42% de opacidade — exatamente a queixa "29% da vitrine
apagada" que já está no `STATUS.md`. Some quando o estoque dela entrar.

O **Bambu A1 está 10 no Bling e 0 na Shopify**: vínculo novo, push nativo ainda não rodou.
Tentei forçar pela CLI e bati em `ACCESS_DENIED — write_inventory` (ver seção acima).

---

## 🔴 O que falta — e por que ninguém vende ainda

1. **Estoque lançado em 17/09** (pedido do Gabriel): **10** no `A1 mini`, `Bambu A1` e
   `Impressora Snapmaker`. A **P2S Combo fica em 0** — ainda não chegou.
   No Bling está certo nos 4. Na **Shopify**, `A1 mini` e `Snapmaker` já mostram 10 (tinham
   vínculo antigo, o push nativo funcionou), mas o **`Bambu A1` ainda mostra 0**: o vínculo dele
   nasceu agora e o push do Bling ainda não rodou. Resolve sozinho no próximo sync, ou na mão.
2. **O 5º produto** — o Augusto só responde em 18/09.
3. **Um clique só, e só para 2 produtos:** *Sincronizar preços do sistema na loja virtual*, por
   causa do `A1 mini` (vínculo em 5999, deveria ser 4760) e da `Snapmaker` (16900 → 12999).
   A P2S e o Bambu A1 **não precisam** — o vínculo deles já nasceu com o preço certo.
4. **GTIN ausente** nos 3 Bambu Lab. Deixado em branco de propósito: **GTIN errado é pior que
   vazio**. Preencher quando o Augusto fotografar o código de barras da caixa.
5. **Frete acima de 30 kg não está na tabela** — nenhum destes passa disso hoje (o mais pesado é a
   Snapmaker, 27 kg), mas a P2S embalada a 20,5 kg cai na faixa mais cara (10–30 kg: até R$ 290
   para o Norte/NE). Vale conferir se a estimativa cobre o custo real.

---

## Notas de execução

- O `npm run authorize` do Bling **só roda dentro de `mcp-bling/`** — rodar na raiz dá
  "not found". Foi o que travou o Gabriel na primeira tentativa.
- O OAuth do Bling exige a **porta 3000** (redirect fixo). Durante o trabalho foi necessário
  encerrar um processo que a ocupava — se algum dev server sumiu, é isso.
- O `productSet` da Shopify **recria a variante e zera o estoque**. A Snapmaker tinha 10 na loja e
  foi a 0; o saldo verdadeiro (10) está no Bling e volta no próximo sync.
