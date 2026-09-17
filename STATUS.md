# STATUS ATUAL — DropChina

> **Este é o documento de entrada. Se a pergunta é "qual o status atual?", a resposta está aqui.**
> Última atualização: **17/set/2026** · Branch: `feat/shopify-ui-institucional`
>
> ⚠️ Existe um `docs/STATUS.md` antigo (17/jun) — **ignorar**, foi superado por este.

---

## Em uma linha

A loja **vende** — pagamento no ar, estoque sincronizado, fiscal 100% completo. Mas **nunca houve
uma venda**: são ~230 sessões por mês e 0 pedidos, com **zero medição instalada** para saber por
quê. O gargalo deixou de ser operacional e virou **conversão**.

---

## O que está no ar (verificado por API, não por memória)

| Frente | Estado |
|---|---|
| **Pagamento** | Pagar.me/Stone — cartão, Pix e boleto, fora do modo teste desde 30/jul |
| **Fiscal / NF-e** | Configuração completa · certificado A1 até 29/09/2026 · **catálogo 100% com NCM** (04/ago) |
| **Pedido Shopify → Bling** | ✅ **Testado ponta a ponta em 04/ago.** Entra em segundos, **com CPF**, SKU casado, canal certo. Cancelar na Shopify vira Cancelado no Bling |
| **Estoque Bling → Shopify** | Sincronizado, **0 divergências** |
| **Exclusão Bling → Shopify** | Coberta por `sync-exclusoes-shopify.ts` — ⚠️ **ainda não agendada em cron** |
| **Catálogo** | 166 produtos no Bling · 121 na Shopify · **101/154 com GTIN** · 4 impressoras 3D subidas em 16/09 (2 novas + 2 atualizadas), com NCM `8485.20.00` e **estoque 10 lançado em 17/09** (P2S em 0, não chegou) |
| **Vendas** | **0 pedidos na Shopify.** Os 8 do Bling são do Mercado Livre, de nov/2024 |
| **Medição** | ✅ **Clarity** (`y70lfm3dio`) e **GA4** (`G-KZ4CGVHY7X`) no ar, confirmados no HTML · Search Console validado + sitemap · Merchant Center `5843491607` Active. Falta Pixel e banner LGPD |
| **Marca** | 🟡 Instagram, Facebook, YouTube e Google Meu Negócio próprios criados (23/08) · logo escolhida, falta vetorizar e aplicar · ✅ ficha do Google e Reclame Aqui **já são da empresa** (resolvido set/2026) |

---

## O que trava dinheiro, em ordem

1. **Conversão zero sem diagnóstico** — 230 sessões, 0 pedidos, nenhuma ferramenta para saber onde
   vaza. Suspeitos: 29% da vitrine aparece apagada (card de esgotado a 42% de opacidade), nenhum
   produto tem avaliação, frete alto em item pesado
2. **Gateway nunca testado com cartão real** — o teste de 04/ago validou Shopify→Bling, não a Pagar.me
3. **43 produtos do Bling sem vínculo** com a loja — nunca foram exportados, não existem na vitrine
4. **Fundação de marca iniciada em 23/08** — contas próprias no ar, ver
   `docs/handoff-2026-08-23.md`. A ficha do Google e o Reclame Aqui **foram resolvidos**
   (set/2026) e hoje são da empresa. Sobrou o recurso do Facebook
5. **43 produtos fora do sitemap** — 76 no sitemap contra 119 na loja. Fora do sitemap, o Google
   não indexa. Achado em 23/08, não investigado

---

## Filas por dono

### Gabriel
- [ ] **Google Meu Negócio** — maior "uau" por esforço, grátis, não depende de logo
- [ ] **Logo + aplicar no site** (header, favicon, cores)
- [ ] **Clarity** (10 min, começa a gravar sessão desde já) · depois GA4 e Search Console — os
      campos **já existem no tema**, é só colar o ID
- [ ] Agendar o **cron** dos 2 scripts de sync
- [x] ~~Transferência de **store owner**~~ ✅ **feito 23/08** — owner agora é
      `contato@dropchinaoficial.com.br`. Gabriel acessa como colaborador `4YU MKT`
- [ ] **Conferir cobrança e plano** após a transferência — o novo dono herda a fatura em aberto
- [ ] Decidir 2 preços divergentes: `ISD Full` (Bling 389 / loja 350) e `tn660 DropChina` (100 / 99)
- [ ] Suavizar o card de esgotado — 34 produtos, 29% da vitrine
- [ ] 5 produtos sem imagem de capa: `A1 mini` (ATIVO, R$ 5.999), `Impressora Vinik`, `Sata 240GB`, `Sata 480GB`, `ISD-SIGNAGE-55`
- [ ] Abrir a caixa `contato@` procurando cobrança do `cloudclu` (ver seção de infraestrutura)

### Augusto
- [x] ~~Lançar o estoque das impressoras 3D~~ ✅ **feito 17/09** — 10 em `A1 mini`, `Bambu A1` e
      `Impressora Snapmaker`. A **P2S Combo fica em 0** (não chegou)
- [ ] 🔴 **Mandar o 5º produto** — falou "5 modelo" no WhatsApp e mandou 4. Responde em 18/09
- [ ] **Sincronizar preços do sistema na loja virtual** — só por causa de 2 produtos, cujo vínculo
      é antigo e guarda o preço velho: `A1 mini` (5999 → 4760) e `Snapmaker` (16900 → 12999).
      A P2S e o Bambu A1 não precisam: o vínculo deles nasceu por API já com o preço certo
      ⚠️ Vale sempre: **todo** ajuste de preço em produto já vinculado exige esse clique
- [ ] **Exportar os 43 produtos sem vínculo** ("Exportar produtos multiloja")
- [ ] Fotografar o **código de barras** das caixas em estoque — destrava os 53 GTIN faltantes
- [ ] Confirmar com a contadora os 2 NCM corrigidos por conta própria (figurinhas e kit de cozinha)
- [ ] Desinstalar os 2 apps do Mercado Pago

### Decisões pendentes
- **B2C × PME** — o público declarado inclui PMEs, e toner é recompra, não impulso. Muda se o
  esforço vai para Instagram ou para Google/WhatsApp. Ver `marketing/plano-fundacao-marca.md`
- **Marca DropChina em massa** nos toners/papel — o Augusto pediu. Tensão: marca própria em item de
  terceiro é motivo de denúncia no ML
- **Provedor de e-mail** para sair do revendedor

---

## Onde está cada coisa

| Assunto | Documento |
|---|---|
| **Este resumo** | `STATUS.md` (aqui) |
| **Handoff mais recente** | `docs/handoff-2026-09-16.md` — **como Shopify↔Bling funcionam, o que o agente escreve em cada um, e a tarefa dos 5 produtos novos** |
| Marca (posicionamento, identidade, voz) | `brand/DOSSIE-MARCA.md` |
| Contas de marca e medição | `docs/handoff-2026-08-23.md` |
| Dia anterior | `docs/handoff-2026-08-03.md` |
| Dia em que o pagamento entrou no ar | `docs/handoff-2026-07-30.md` |
| **O que sobe do Bling e o que é botão** | `docs/handoff-2026-08-03.md` §2 |
| **Fundação de marca** (escopo contratado) | `marketing/plano-fundacao-marca.md` |
| Frente de crescimento / tráfego | `social/STATUS.md` |
| Execução técnica da medição | `marketing/setup-tagueamento.md` |
| **Dependência do revendedor de hospedagem** | `docs/migracao-dns-email.md` |
| Fiscal / NF-e | `docs/fiscal-nfe-auditoria-2026-07-30.md` |
| Frete | memória `dropchina-frete-shopify` |
| ⚠️ Desatualizado, não usar | `docs/STATUS.md` (17/jun) |

---

## Armadilhas — não "consertar" achando que é bug

- **Juros 0/0 na Pagar.me é intencional.** O Augusto fechou a taxa e banca as 10x sem juros
- **"Lançar estoque" e "lançar contas" desligados na NF-e é intencional** — evita baixa dupla
- **Idioma padrão pt-PT não tem conserto** — a Shopify não deixa trocar; pt-BR entrou como secundário
- **SKU com espaço** (`1105 EVOLUT`, `tn660 DropChina`) é a convenção histórica, não corrupção
- **Imagens do Bling em modo URL externa é decisão**, não bug — o pipeline escreve `imagensURL`.
  Mas **a imagem sobe do Bling para a Shopify** pelo botão *"Exportar produtos multiloja"* — não
  precisa cadastrar nos dois lados. Como o preço, exige o clique: não vai sozinho. Ver
  `docs/handoff-2026-08-03.md` §7
- **Os 3 preços da faixa de frete >30kg** (215/360/560) foram estimados, não são custo real

### Armadilhas da API v3 do Bling
- `produtos.get` **esconde excluídos** — padrão devolve 154, `criterio: 5` devolve 164, excluídos só com `criterio: 4`
- Filtros de data **só funcionam com o par** inicial+final. Só o inicial devolve o catálogo inteiro **sem avisar**
- A **listagem não traz `tributacao`** — NCM aparece vazio. Só `produtos.find` traz
- O **vínculo multiloja tem preço próprio** (snapshot do último sync). A Shopify lê esse, não o preço do produto
- **O preço do vínculo multiloja é SOMENTE LEITURA pela API** (testado 17/09): `produtosLojas.update`
  com `preco` dá **404** e `delete`+`create` também falha — apesar de o tipo `IUpdateBody` declarar
  `preco?: number`. Sincronizar preço de vínculo **existente** é clique humano. **Mas**
  `produtosLojas.create` aceita `preco`: vínculo **novo** já nasce com o preço certo e dispensa o clique
- **Gravar imagem externa usa `midia.imagens.imagensURL`**, array de `{ link }` — e **não**
  `midia.imagens.externas`, que é só o formato de **leitura** (é onde o `find` devolve). Mandar
  `externas` no update faz a API responder **200 e descartar a mídia em silêncio**; mandar os dois
  juntos também falha. `midia.video` é obrigatório no objeto. Descoberto em 16/09 —
  ver `mcp-bling/src/scripts/set-imagens-3d.ts`

### Acesso à hospedagem
- **2083** = cPanel · **2096** = webmail · **2087** = WHM do revendedor (nunca funciona para nós)

---

## Números de referência

| O quê | Valor |
|---|---|
| Loja | `dropchinaoficial.com.br` · `akfd19-1c.myshopify.com` · plano Basic, BRL |
| Tema publicado | DropChina `#161970290907` |
| Canal Shopify no Bling | `Dropchina oficial`, id `206107628` |
| Depósito Bling | Geral, id `14888019804` |
| Location Shopify | `gid://shopify/Location/91848278235` |
| CNPJ | DROPCHINA LTDA · 57.306.430/0001-53 |
| Endereço (Receita) | Rua Mandirituba, 216, Fundos — Afonso Pena, São José dos Pinhais/PR, 83045-030 |
| Contas de marca | GA4 `G-KZ4CGVHY7X` · Google Tag `GT-KDQF3CD7` · Clarity `y70lfm3dio` · Merchant Center `5843491607` · IG/FB/YT `@dropchinaoficial` |
| WhatsApp oficial | 41 99534-2751 |
| Sessões / pedidos | ~230 por 30 dias · **0 pedidos** |

---

## Scripts úteis (`mcp-bling/`)

```bash
npx tsx src/scripts/compare-bling-shopify.ts     # diff completo Bling × Shopify
npx tsx src/scripts/sync-estoque-shopify.ts      # ponte de estoque
npx tsx src/scripts/sync-exclusoes-shopify.ts    # arquiva na loja o que foi excluído no Bling
npx tsx src/scripts/check-pedidos.ts             # últimos pedidos no Bling, com CPF
npx tsx src/scripts/audit-alteracoes.ts A B      # o que mudou no Bling entre duas datas
python3 ../scripts/cpanel-audit.py               # zona DNS, caixas de e-mail, quota
```

⚠️ **O token do Bling expirou** (16/09): `invalid_grant — refresh token has expired`. Rodar
`cd mcp-bling && npm run authorize` antes de qualquer script. O erro anterior era *"Empresa
inativa"* (fatura de agosto) — mudou, o que sugere que a fatura foi paga.

⚠️ Rodar o cron **em uma máquina só** — o refresh token do Bling rotaciona e duas máquinas se
invalidam mutuamente.
