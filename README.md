# store-components

Componentes React sem estilo, e a lógica que eles usam, para lojas sobre as APIs públicas da Yampi. O
pacote entrega a marcação, o comportamento e a acessibilidade; o tema escreve o CSS e escolhe os
textos. Licença [MIT](LICENSE).

## Instalação

Os temas instalam uma tag, nunca a `main` (as versões estão nas
[releases](https://github.com/somosyampi/store-components/releases)). `next` 16+, `react` 19+ e
`react-dom` 19+ são dependências pares.

```bash
npm install @useyampi/store-components@github:somosyampi/store-components#vX.Y.Z
```

## Uso

O pacote é TypeScript sem build e sem arquivo de índice: cada arquivo é importado pelo caminho.

```tsx
import { ProductCard } from '@useyampi/store-components/product-card' // components/product-card.tsx
import { brl } from '@useyampi/store-components/lib/format' // lib/format.ts
```

- Num app Next, liste o pacote em `transpilePackages` e os hosts das imagens em `images.remotePatterns`
  (`images.yampi.me`, `king-assets.yampi.me` e `i.ytimg.com`): os componentes usam o `next/image` com o
  loader padrão.
- Num tema da vitrine nova, sem Next, o build do núcleo compila o pacote e tira os `next/*` que ele
  importa (`link`, `image`, `form` e `navigation`) dos `src/shims/` do tema. O `legacy-peer-deps` no
  `.npmrc` do tema evita que o npm instale o Next.
- Cada componente diz no docblock as classes que emite (`Classes: …`), e o tema troca os textos dele
  pela prop `labels`.

## O que tem

- `components/`: cabeçalho, menu, busca, barra de avisos e rodapé; vitrine com filtros, card e grade
  de produto; página de produto, compra rápida, kit e compre junto; especificações como lista de
  pares; carrinho, preço e formas de pagamento; avaliações e dúvidas; as seções da home, vídeo e texto
  rico; trilha, dados estruturados e aviso de cookies; e o kit de conversão das landing pages (`landing-*`): compra que leva direto ao
  checkout, contagem regressiva, pessoas na loja, garantias, perguntas frequentes e imagem com texto.
- `lib/`: as contas e as chamadas dos componentes: carrinho no checkout (`cart`), preços e parcelas
  (`prices`), ofertas (`offers`), busca (`search`), endereços das vitrines (`routes`), variações
  (`sku`), blocos da home (`home`), formatação (`format`), textos (`labels`), dados estruturados
  (`schema`), as contas do kit das landing pages (`landing`), os pares das especificações (`specs`) e
  os tipos da API (`types`).

## Desenvolvimento

```bash
npm install && npm test && npm run typecheck   # com Node 22.18 ou mais novo
```

O [AGENTS.md](AGENTS.md) diz como trabalhar no pacote e como sai cada versão. Usam o pacote o
[headless-store](https://github.com/somosyampi/headless-store), em Next, e os temas da vitrine nova,
como o [tema-eleganzio](https://github.com/somosyampi/tema-eleganzio), feito com o
[storefront-core](https://github.com/somosyampi/storefront-core). O headless-store e o tema-eleganzio ainda são privados.
