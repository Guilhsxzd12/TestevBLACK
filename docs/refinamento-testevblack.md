# Refinamento do TestevBLACK

A revisão parte do commit `eb62eb8` em `main`. O histórico do repositório foi consultado antes das alterações, incluindo os commits de identidade, banners, disponibilidade de estoque, alinhamento de cards e integração de páginas e políticas. A versão pendente na Shopify foi examinada separadamente.

## Alterações

- **Identidade** — Boston Angel nos títulos principais, bordô `#651242`, dourado `#B59758` e branco `#FFFFFF`. Nos cards, a origem passa a ter um tratamento consistente, com o nome do país em texto.
- **Navegação** — busca e menu acessíveis pelo teclado, estados visíveis de foco e menu adicional da Shopify também no desktop. A rota de busca nativa usa o objeto `search`; o catálogo mantém a busca por atributos do vinho, os favoritos, os kits, as combinações de filtros e os links existentes.
- **Início** — banners com arte da Videira ou imagem escolhida no editor. A imagem do primeiro banner principal recebe prioridade de carregamento. Carrosséis com rotação configurada têm controle de pausa e respeitam a preferência por movimento reduzido. Peças da referência Mistral foram retiradas dos fallbacks usados por essas seções.
- **Cards e produto** — altura acompanha o conteúdo, com áreas de preço e compra separadas, botões alinhados e controles empilhados em telas muito estreitas. Cada variante é verificada uma vez por card. O Pix usa `custom.preco_pix` em reais, conforme a edição pendente, e aparece quando o preço é uniforme entre variantes e o valor Pix é positivo e inferior ao preço anunciado. O tema apenas exibe o valor. A aplicação de descontos e os pagamentos acontecem no checkout.
- **Carrinho e rodapé** — controles com área de toque maior, resumo com maior destaque e links de políticas ligados aos objetos nativos da loja. Links sociais usam o cadastro do tema. A página institucional usa a página selecionada no editor. Nenhuma política, configuração do tema ativo ou informação de catálogo foi alterada na Shopify.

## Validação

- `python3 tests/validate-theme.py` — 99 verificações de arquivos, schemas e referências.
- `node tests/render-checks.mjs` — 10 páginas em quatro cenários de catálogo e metacampos.
- `node tests/refinamento-mobile.mjs` — Chromium em 320, 375, 390, 430 e 1440 px. Cobre home, catálogo, busca, produto, carrinho, menu, Boston Angel, ausência de transbordamento, alinhamento e exibição do Pix.
- `node tests/ux-commerce.mjs`, `node tests/cart-add.mjs`, `node tests/stock-availability.mjs`, `node tests/mobile-country-age.mjs` e `node tests/purchase-shipping.mjs` — busca e filtros, estoque, navegação, validação de idade, compra e frete em ambiente de teste.
- `shopify theme check` — zero erros. Há avisos sobre snippets órfãos, objetos indefinidos e atribuições não utilizadas. Os testes visuais antigos de campanha e cabeçalho ainda contêm expectativas de configurações anteriores, como três slides na mesma seção e um destino antigo para “Monte sua caixa”.

## Revisão na Shopify

A cópia não publicada **TestevBLACK — Refinamento (revisão)** foi criada a partir do tema ativo para conferir o código com os dados da loja. A cópia recebe os arquivos de tema alterados da branch. O perfil oficial do Instagram, que antes aparecia por um endereço de fallback, foi preenchido no campo nativo somente na cópia. Os templates JSON, os grupos de seções e as demais configurações salvas no editor mantêm os valores da cópia. O tema ativo retém as cinco edições que estavam pendentes, incluindo o Pix.

Para publicação futura, comparar novamente a branch com o estado da Shopify, revisar o código e conferir Pix, estoque, checkout e a configuração de Instagram no editor da Shopify. A validação local de frete e checkout usa respostas simuladas e não cria pedidos reais.
