# Videira Vinhoteca — revisão de comércio

Implementação sobre o tema existente. Logotipo, bordô, dourado, Boston Angel, Poppins, catálogo, metafields, URLs de produtos/coleções, integrações e rastreamento foram preservados.

## Experiência implementada

- Menu por preço com limites reais: até R$ 40, até R$ 60, até R$ 100 e acima de R$ 100 (mínimo R$ 100,01). Países, produtores, uvas, tipos e harmonizações continuam acessíveis.
- Home: comunicação “Bons vinhos. Todos os dias.”, benefícios, preço, seleção, Monte Sua Caixa, ocasiões, tipos, espumantes, harmonizações, países/produtores e área de avaliações reais. Newsletter e rodapé permanecem no grupo de rodapé. As antigas vitrines/editoriais extras continuam disponíveis, desativadas, no personalizador.
- Seções reutilizáveis com controles próprios de imagem, cores e espaçamento por dispositivo. O banner de fim de ano aprovado continua no carrossel principal; a reprodução automática fica desativada.
- Cards com garrafa proporcional, país, tipo, nome, preço, compra e favoritos. Preço anterior e percentual usam somente `compare_at_price` real. Condições de pagamento são mostradas somente quando configuradas.
- Produto: nome, preço, condições configuradas, opção/quantidade, adicionar, comprar agora, frete, expedição, descrição, ficha técnica, harmonizações e relacionados. A compra móvel utiliza uma barra discreta que envia o mesmo formulário, sem duplicar quantidade ou variante.
- Metafields de país, região, produtor, tipo, uvas/blend, safra, álcool, volume, amadurecimento, aromas e paladar. Campos ausentes não recebem valores inventados.
- Monte Sua Caixa aceita rótulos diferentes pelo catálogo e acompanha a quantidade do carrinho. O progresso não calcula desconto fictício: a economia vem de `cart.total_discount` e das alocações reais retornadas pela Shopify.
- Carrinho mantém alteração de quantidades, remoção, subtotal e descontos nativos. Itens indisponíveis são sinalizados e bloqueiam o botão de checkout até revisão.
- Frete por CEP no produto e no carrinho, com todos os itens e quantidades, pela integração nativa da Shopify/Frenet. A cotação usa um carrinho Storefront separado e não altera o carrinho Ajax do cliente. Quantidades ajustadas pelo servidor e envios divididos não recebem um frete parcial apresentado como total.
- Rodapé em quatro grupos, com CNPJ, políticas nativas, atendimento, meios de pagamento efetivos, pedidos e redes sociais oficiais. Sem oferta de atendimento presencial ou retirada.

## Disponibilidade

- Estoque rastreado e venda bloqueada: é necessário estoque suficiente para a quantidade mínima.
- “Continuar vendendo quando estiver sem estoque” ativado: a autorização administrativa é respeitada, inclusive para aquisição sob demanda.
- Estoque não rastreado: segue a disponibilidade nativa da Shopify.
- Limites máximos, seletor de variantes, cards, kits e compra móvel usam a mesma fonte. O servidor da Shopify continua sendo a autoridade final.

## Validação da promoção real

Cotação sem compra concluída, usando o Ponto Nero Celebration Moscatel Rosé de R$ 49:

- 5 unidades: R$ 245,00, sem desconto.
- 6 unidades: R$ 294,00 antes do desconto; R$ 14,70 alocados pela Shopify; total R$ 279,30.

A regra comercial existente não foi criada nem modificada pelo tema. O pagamento e as condições definitivas continuam sujeitos ao checkout e às configurações administrativas.

## SEO e desempenho

Favicon independente mantido. Título e descrição da home podem ser editados em “Videira — Compras”; as demais páginas preservam o SEO nativo da Shopify. Um H1 na home e na página de produto, hierarquia de seções, dados estruturados nativos de produto e Organização sem endereço de loja física nem avaliações fabricadas. Imagens abaixo da primeira área usam lazy loading. Scripts de catálogo/kits/frete são carregados apenas nas páginas que os utilizam.

Os arquivos das três fontes mais usadas (Boston Angel, Poppins Light e Regular) passaram de 355.176 para 170.012 bytes, redução de aproximadamente 52% sem alteração de desenho ou métricas. Isso é redução dos arquivos de fonte, não uma promessa de redução equivalente no tempo total da página.

## Dados que dependem da operação

- **Prazo de entrega:** a API pública de opções de entrega da Shopify expõe título, descrição, método e custo; não fornece um campo independente com o prazo da Frenet. O tema mostra o prazo quando ele vem na descrição do serviço. Sem esse dado, informa que o prazo está no checkout. Não são inventados dias. A página de produto aceita blocos de aplicativo e permite desativar a calculadora do tema caso seja instalado um widget oficial de frete com prazo.
- **Avaliações:** seção preparada para aplicativo ou depoimentos reais autorizados. Sem conteúdo real fornecido, fica oculta na loja. Não há notas, vendas ou clientes fictícios.
- **Facebook:** há campo próprio para o endereço oficial. O link fica oculto até ser configurado. Instagram e WhatsApp existentes foram preservados.
- **Pagamento/expedição:** condições são editáveis. Nenhum prazo numérico de postagem foi inventado. A informação de aquisição sob demanda corresponde ao modelo informado pelo lojista.

## Verificações

Renderização e schemas do tema; identidade/fontes e aviso 18+; navegação e filtros combinados, inclusive paginação; faixas de preço; disponibilidade e vendas sob demanda autorizadas; adicionar ao carrinho; compra rápida até a navegação de checkout; descontos nativos; cotação de frete com preço/prazo retornados e preservação do carrinho; ausência de rolagem horizontal em celular, tablet e desktop. Nenhum pedido foi pago ou finalizado.

## Conferência da loja publicada — 6 de dezembro de 2026

Versão `c190c93`, sincronizada na Shopify. Home conferida em 390, 1024 e 1440 px, sem rolagem horizontal; favicon original selecionado preservado; quatro benefícios, quatro grupos no rodapé e nove produtores. A faixa até R$ 60 retornou somente preços até esse limite, incluindo R$ 60,00.

Em uma sessão de teste isolada, foram adicionados dois Ponto Nero Celebration Rosé e quatro Ponto Nero Celebration Moscatel. O carrinho nativo retornou R$ 294,00 brutos, desconto real de R$ 14,70 e subtotal de R$ 279,30. Ao reduzir para cinco garrafas pelo seletor da loja, a Shopify retirou o desconto. A navegação chegou à página real de checkout, sem finalizar pedido.

Para o CEP 85854-320, a integração retornou Jadlog Package a R$ 19,00 para uma unidade e R$ 24,41 para o carrinho com seis unidades. São resultados da consulta realizada, não tarifas fixas. A resposta não trouxe prazo: o tema informou corretamente “Prazo informado no checkout”. O carrinho usado na verificação foi esvaziado ao terminar.
