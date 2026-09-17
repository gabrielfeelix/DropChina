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

## 🔴 O que falta — e por que ninguém vende ainda

1. **Estoque zerado.** Os 4 estão no ar com preço e NCM, mas com saldo **0** no Bling (só a
   Snapmaker tem 10). **Sem saldo, não vende.** O Augusto precisa lançar. Estoque nasce no
   Bling e desce sozinho para a loja.
2. **O 5º produto** nunca foi mandado.
3. **Clicar no painel do Bling** (não tem API para isso):
   - *Integrações → Shopify → Exportar produtos multiloja* (loja "Dropchina oficial", depósito Geral)
   - *Sincronizar preços do sistema na loja virtual* — senão o vínculo guarda o preço velho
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
