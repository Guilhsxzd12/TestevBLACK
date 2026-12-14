# Busca, cards e vitrines da Videira

- A busca do cabeçalho usa títulos, produtores, tipos, uvas, origem, região e volume do catálogo da Shopify. Doçura, volume de meia garrafa e classificação sem álcool são verificados separadamente. Notas de degustação e harmonização não são usadas para classificar um vinho como doce.
- Para incluir um branco em buscas por “branco seco”, confira se ele tem a categoria ou tipo Branco e o metacampo de doçura com valor Seco. O tema também reconhece classificações explícitas no nome do produto, como Brut, Suave e Dulce.
- Em **Videira · Vitrine**, o campo **Filtrar por tipo ou uva** aceita texto (ex.: Espumantes ou Malbec) ou o Label de uma fonte dinâmica. Os filtros consultam os metacampos customizados e os da categoria da Shopify. Para um catálogo grande, selecione uma coleção específica para a vitrine, pois o Liquid examina até 50 produtos dessa coleção por renderização.
- Os cards abrem o produto pela foto, pelo título ou pela área de informações. Os botões de favorito, quantidade e compra mantêm suas ações.
- Na página do produto, o item atual da navegação aparece em bordô, a compra fica junto ao produto e as descrições longas da ficha técnica ocupam a largura disponível.

Validação local com catálogo de teste em 320, 375, 390, 430 e 1440 px. Para repetir, inicie `PORT=8186 node tests/fixture-server.mjs` e execute `node tests/search-correction.mjs`.
