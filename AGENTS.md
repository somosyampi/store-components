# store-components

Componentes React sem estilo, e a lógica que eles usam, para lojas construídas sobre as APIs
públicas da Yampi. Os temas (aplicações Next.js, como o `headless-store`) instalam este pacote
direto do GitHub, por tag, e dão a ele o visual e o vocabulário de cada loja.

A licença é a MIT ([`LICENSE`](LICENSE)). O [README](README.md) diz como instalar e usar o pacote;
este arquivo, como trabalhar nele.

## Como o pacote é consumido

- O pacote é `@useyampi/store-components`, em TypeScript e sem build: o tema o lista em
  `transpilePackages` e o Next o compila junto.
- Não há arquivo de índice. O tema importa por caminho, e todo arquivo novo já é público:
  `@useyampi/store-components/<componente>` para `components/*.tsx` e
  `@useyampi/store-components/lib/<módulo>` para `lib/*.ts`.
- `next` e `react` são `peerDependencies`. Não adicione dependências de runtime.

## O contrato com os temas

O tema escreve o CSS e escolhe os textos. O pacote entrega marcação, comportamento e
acessibilidade. Por isso:

1. **Nenhum CSS.** Nem arquivo de estilo, nem `style` embutido; a exceção é o que é dado da
   loja, como a cor de uma amostra de filtro. Recurso nativo antes de JavaScript:
   `<dialog>`, Popover API, links e formulários.
2. **Classes estáveis.** Cada componente diz no docblock as classes que emite (`Classes: …`,
   ou `Classe: …` quando é uma só). Elas são a API de estilo: mantenha a lista em dia.
3. **Textos neutros e trocáveis.** Em português e sem o vocabulário de um segmento
   ("produtos" e "carrinho", nunca "peças" ou "sacola"). Ficam num objeto de textos por
   componente e o tema troca os que quiser pela prop `labels`. São sempre strings, com
   `{chaves}` no lugar dos valores e pares `_one`/`_other` para o plural (`fill` e `plural`,
   em `lib/labels.ts`): um Server Component não passa funções a um Client Component.
4. **Medidas do layout são props.** `sizes` das imagens e tamanho de miniaturas dependem do
   CSS do tema; o pacote só oferece um padrão neutro.
5. **Dados no formato da API da Yampi** (`lib/types.ts`), só com os campos que o componente
   lê. Quem busca o catálogo é o tema. As exceções são as chamadas que o navegador faz por
   conta do próprio componente: carrinho no checkout e sugestões de busca.
6. **Server Components por padrão.** `'use client'` só onde há interação. Ler a URL num
   Client Component (`useSearchParams`) só num componente filho, sob `<Suspense>`, para não
   impedir o pré-render de quem o usa.
7. **Rotas fixas.** O pacote gera links para `/produto/{slug}`, `/busca`, `/categoria/…`,
   `/colecao/…` e `/promocao/…`, e o tema precisa ter essas rotas. O esquema de URLs das
   vitrines (filtros, ordenação e página na query string) está em `lib/routes.ts`.
8. **HTML só o do lojista.** O que entra por `dangerouslySetInnerHTML` é o que ele escreve no
   painel (descrições, textos das seções, resposta a uma dúvida) e sai como na vitrine
   oficial, sem filtro. O que o visitante escreve (avaliação, dúvida) é sempre texto.

## Lógica (`lib/`)

- Sem dependências. Contas e transformações (`offers`, `prices`, `home`, `routes`, `cart`,
  `sku`, `format`, `labels`, `schema`) são funções puras, com o teste ao lado (`*.test.ts`,
  rodado por `node --test`). Um módulo de `lib/` que importa outro em tempo de execução
  escreve a extensão (`./format.ts`): o `node --test` não tem um empacotador para resolvê-la.
- A decisão que um componente toma mora aqui e tem teste: que SKU as variações escolhidas
  formam, o que vai ao carrinho, quem pode ser comprado direto do card. O componente chama a
  função e desenha o resultado; não há teste de componente.
- As contas de `offers.ts` repetem as do checkout da Yampi, inclusive o arredondamento (`cents`,
  em `format.ts`): os valores esperados nos testes são os que o checkout cobrou. `cart.ts` lê a
  resposta do checkout, e o teste usa o formato dela.
- Só três módulos chamam a rede. `cart.ts` fala com o checkout pelo navegador; o teste troca a
  rede por respostas no formato dele. O token do carrinho é também a sessão do Ana
  (`yampi_session`, que o script da plataforma grava), como na vitrine oficial: é o que liga a
  visita à compra. O carrinho só a adota com a forma do token que ele cria, 40 dígitos
  hexadecimais. Quem tem o token lê o carrinho e os dados de quem preencheu o checkout, então
  ele não vai a nenhum outro lugar. `search.ts` usa o serviço de busca da Yampi: a rota
  `/products` com termo registra o termo entre os "mais buscados" da loja, em produção. Por
  isso as sugestões usam `/products/suggestions`, o teste troca a rede por uma resposta de
  mentira e, à mão, só se busca termo que a loja já tem (na loja modelo, "bolsa"). `prices.ts` usa a API de preços do checkout, a fonte do
  preço e das parcelas de um produto: a parcela que a API principal devolve no detalhe do
  produto não considera as promoções da loja.
- Os dados estruturados de `schema.ts` seguem a documentação do Google para lojas: página de
  compra usa `Offer`, e variações são um `ProductGroup` com um endereço por variante.

## Código

- Identificadores em inglês; comentários e textos em português.
- O mínimo que resolve: sem abstração para um uso só e sem prop que nenhum tema pediu.
- Antes de usar uma API do Next, leia a documentação da versão instalada, em
  `node_modules/next/dist/docs/`: ela mudou em relação às versões anteriores.

## Comentários

O padrão é não comentar. Nome, tipo e código dizem o que é feito; um comentário só entra para
dizer o que eles não conseguem, e são três os casos:

1. **O porquê de algo que parece estranho ou errado a quem lê:** um comportamento da API da
   Yampi, do navegador, do React ou do Next, ou uma decisão que alguém desfaria sem saber o
   motivo (`// mousedown (e não click) para agir antes de o campo perder o foco.`).
2. **`ponytail:`** num atalho deliberado, com o limite dele e o caminho para ampliar.
3. **A linha `Classes:`** de cada componente exportado, com as variáveis CSS e os atributos
   `data-*` que ele emite. É o docblock inteiro do componente.

Cada comentário cabe em uma linha; só a lista de classes pode ocupar mais. Não escreva:

- docblock que descreve o componente, a função ou o tipo, ou que repete o nome e a assinatura;
- descrição de prop, campo, parâmetro ou retorno. A exceção é o que o tipo não mostra e muda
  o uso: uma unidade (`/** Em meses. */`) ou um formato que a API devolve;
- cabeçalho de arquivo contando o que o módulo faz;
- comentário que narra o código (`// busca os produtos`) ou a história de uma mudança;
- comentário em teste dizendo o que ele verifica: isso é o nome do teste;
- explicação longa. Ela vai para a mensagem de commit e a descrição do pull request; o que
  vale para o repositório inteiro, para este arquivo.

Na dúvida, não comente. Antes de abrir um pull request, releia cada comentário do diff com
esse filtro; ao mexer num arquivo, apague os comentários dele que não passam.

## Antes de publicar

- `npm test` e `npm run typecheck` precisam passar; o CI roda os dois em todo pull request.
- Mudou um componente? Instale a cópia local num tema e confira no navegador as páginas que
  o usam: `npm install --install-links ../store-components`. Se a versão não mudou, apague
  antes `node_modules/@useyampi/store-components`, ou o npm mantém a cópia antiga.
- Esse comando deixa o `package.json` do tema apontando para `file:../store-components`. Não
  faça commit dele assim: o tema só entra no repositório apontando para uma tag.

## Versões, tags e releases

Os temas instalam uma tag, nunca a `main`. Toda mudança que um tema possa receber (em
`components/`, em `lib/` ou na licença) sai como uma versão nova, com tag e release, e não
fica na `main` sem elas:

1. No branch da mudança, `npm version X.Y.Z --no-git-tag-version` ajusta `package.json` e
   `package-lock.json`. A versão nova vai no mesmo pull request.
2. Depois do merge, marque o commit da `main` com a tag `vX.Y.Z` e envie a tag.
3. Crie a release da tag no GitHub (`gh release create vX.Y.Z`). As notas têm estas seções,
   nesta ordem e sem as que ficarem vazias: **Mudanças incompatíveis** (dizendo o que o tema
   precisa trocar), **Novidades**, **Correções**, **Sem mudança de comportamento** e, sempre,
   **Como atualizar um tema**, com o comando do passo 4.
4. Em cada tema: `npm install @useyampi/store-components@github:somosyampi/store-components#vX.Y.Z`.

Como numerar:

- É **incompatível** remover ou renomear um arquivo de `components/` ou `lib/`, um export,
  uma prop, uma chave de `labels`, uma classe ou um atributo `data-*`; mudar a marcação de
  um jeito que quebre o CSS de um tema; ou mudar uma rota.
- Enquanto a versão for `0.x`, mudança incompatível sobe o número do meio (`0.2.0` →
  `0.3.0`) e todo o resto sobe o último (`0.2.0` → `0.2.1`). A partir da `1.0.0` vale o
  SemVer completo: incompatível, novidade, correção.
- Uma tag publicada não muda de lugar. Para corrigir uma versão, publique outra.
- O que não chega ao pacote instalado (este arquivo, os testes) não pede versão nova.

## Branches, pull requests e commits

Ninguém faz commit direto na `main`. Toda mudança, até a deste arquivo, entra por um branch e
um pull request, e o merge fica com quem revisa.

- A descrição do pull request é objetiva e cabe em uma tela. Em listas curtas e nesta ordem:
  o que muda, um item por linha; por quê, só quando o motivo não está no próprio item; o que
  um tema precisa trocar ao atualizar; e como foi conferido (testes, tipos e, se mexe em
  componente, as páginas de um tema), em uma ou duas linhas.
- Não entra na descrição: introdução, resumo no fim, o que os commits e o diff já mostram, a
  história de como se chegou à solução, e tabela ou número que não muda a decisão de quem
  revisa. Um limite conhecido só entra se quem revisa precisa dele para decidir.
- Commits em inglês, um assunto por commit. A primeira linha é curta e no imperativo
  ("Add…", "Trim…"); o corpo diz o que mudou e por quê.
