# Layouts: esqueletos, grids e energia

Estudo de esqueletos, níveis de energia e grades de layout, adaptado para 1080 × 1350.

**A ideia:** o esqueleto é onde cada bloco mora antes de existir arte. Variar o esqueleto é o jeito mais barato de o carrossel não parecer repetido. **Esqueleto não é modelo:** ele não escolhe cor, objeto nem estilo, e ninguém deve notar que ele está lá. O conceito vem primeiro; depois se escolhe o esqueleto que o serve. Pode distorcer, sangrar e quebrar, com intenção.

## 1. Esqueletos de imagem e texto
`var z = LAYOUT(x, "nome")` devolve as zonas prontas (`z.img`, `z.titulo`, `z.sub`, `z.info`…), cada uma com `l t r b w h cx cy`, dentro da margem e com espaço para cabeçalho e rodapé.

| Nome | Ordem de leitura | Zonas | Serve para |
|---|---|---|---|
| `titulo-img` (9) | subtítulo → título → imagem | sub, titulo, img | capa, abertura: a frase segura e a imagem prova |
| `img-titulo` (10) | imagem → subtítulo → título | img, sub, titulo | imagem forte que cria a pergunta, e o título responde |
| `manchete` (11) | título → imagem | titulo, img | impacto, uma ideia só |
| `info-img` (15) | texto → imagem | info, img | explicar e mostrar o exemplo |
| `coluna-dir` (13) | subtítulo → texto → imagem alta à direita | sub, info, img | lista, processo, pessoa ou celular em pé |
| `coluna-esq` (14) | imagem alta à esquerda → texto | img, sub, info | o mesmo, entrando pela imagem |
| `quina-dir` (12) | texto, imagem na quina direita, texto largo embaixo | sub, info, img, info2 | muito texto sem virar parede; estilo revista |
| `quina-esq` (16) | imagem na quina esquerda, texto ao lado e embaixo | img, sub, info, info2 | o mesmo, entrando pela imagem |



## 2. Três níveis de energia
Grid de 6 × 6 no slide inteiro (célula de 180 × 225) e uma imagem principal de 3 × 3 células. O que muda é quantas imagens há e quanto elas se chocam. `celula(x, col, lin, cols, lins)` devolve qualquer bloco desse grid (de 1 a 6).

| Nível | `LAYOUT` | Como é | Clima |
|---|---|---|---|
| 1 · Calmo | `calmo` | 1 imagem no grid, muito fundo vazio, título largo **atravessando** a imagem | institucional, foco, premium |
| 2 · Equilíbrio | `equilibrio` | 2 imagens: uma no topo sangrando, outra por cima **invadindo a metade de baixo**; título morde a quina | contar história, leve |
| 3 · Energia | `energia` | 3 imagens: topo, base e uma no meio cobrindo a divisa; título forte na quina de baixo | barulho, esporte, lançamento, urgência |

- `equilibrio` e `energia` devolvem também `z.fundo` (topo) e, em `energia`, `z.fundo2` (base).
- **Trate as imagens como uma família:** uma em cor da marca, outra em P&B (`pbSobre`). Três fotos coloridas sem tratamento viram bagunça.
- O título sobre a imagem precisa continuar legível (§4 de contraste em `diagramacao.md` §10) e cobre só o que não importa na foto: nunca rosto ou produto.
- **Escolha o nível pelo clima do conceito** e deixe um nível dominante no carrossel. Um único slide em outro nível (a capa, a virada) já cria o pico.

## 3. Grids de repetição
`var c = GRADE(x, "nome", { gap: 24 })` devolve a lista de células na ordem de leitura. `area: {l,t,r,b}` limita a grade a uma parte do slide (ex.: a zona `z.img`).

| Família | Nomes | Serve para |
|---|---|---|
| **Colunas** | `colunas-1` a `colunas-4` | comparar lado a lado (2 = antes e depois, certo e errado); em 4, só imagem ou número |
| **Linhas** | `linhas-1` a `linhas-4` | passos, ranking, linha do tempo, lista |
| **Modular** | `modular-2`, `modular-3`, `modular-4`, `variavel` | portfólio, catálogo, muitos itens iguais; `variavel` quando os itens têm tamanhos diferentes |
| **Mosaico** | `equilibrado`, `assimetrico`, `editorial`, `criativo` | fotos de um projeto, bastidor, moodboard, bento de informações |

- **Mosaico tem dono:** a célula maior recebe o mais importante. `equilibrado` é 1 grande + 2; `assimetrico` e `editorial` são 1 grande + 4 menores; `criativo` gira em torno de uma célula central, boa para o título ou o logo.
- **Nem toda célula precisa de foto:** cor chapada, número, palavra, textura e célula vazia dão respiro.
- **Um só espaço** entre todas as células, e o mesmo raio de canto.
- `modular-4` (16 células) só com imagem ou ícone: texto ali fica ilegível no celular.
- Uma célula diferente no meio das iguais é ênfase (`diagramacao.md` §10).

## 4. Regras de variação
1. **Nunca o mesmo esqueleto em dois slides seguidos.** Espelhar (`coluna-dir` → `coluna-esq`) conta como variação uma vez, não como receita do carrossel inteiro.
2. **De 5 slides em diante, pelo menos 3 esqueletos diferentes**, e nenhum em mais da metade dos slides.
3. **Pelo menos um slide sem esqueleto da lista:** objeto do conceito, palavra gigante, tela de app, vazio.
4. **O que varia é o esqueleto; o que segura é a gramática** (fonte, cor, tratamento, unidade de espaço). Variar tudo ao mesmo tempo vira mostruário.
5. **Entre carrosséis:** anote no `historico.md` (coluna Estrutura) os esqueletos e o nível de energia; a capa nunca repete o esqueleto das duas últimas.

A checagem avisa esqueleto repetido em slides seguidos e esqueleto dominante, para tudo que foi feito com `LAYOUT` e `GRADE`.

## 5. Uso
```js
S[2] = function (g, x) {
  solid(g, x, "#F4EFE6");
  var z = LAYOUT(x, "coluna-dir");
  IMG(g, OUT + "foto.jpg", z.img.l, z.img.t, z.img.r, z.img.b);
  TIPO.bloco(g, "sub", "Cobrar por hora é *vender tempo*", z.sub.l, z.sub.t + TIPO.tam("sub"), { max: 16 });
  return false;
};
S[3] = function (g, x) {
  solid(g, x, "#0A0B14");
  var c = GRADE(x, "editorial");
  for (var i = 0; i < c.length; i++) fill(g, rrPts(c[i].l, c[i].t, c[i].r, c[i].b, 16), i ? "#1B2033" : MARCA.destaque, "CELULA " + (i + 1));
  return true;
};
```
O `y` do texto é a linha de base: some o tamanho da letra ao topo da zona.
