# Repertório visual · o que separa um carrossel de designer de um carrossel "de IA"

Estudo de referências e PSDs de carrosséis reais. Os números saíram das camadas dos PSDs e das cores medidas nas imagens. Use como **repertório**, nunca como molde: o conceito do post (direcao-de-arte.md §2) continua mandando.

**Leia junto com `direcao-de-arte.md`.** Lá está como pensar; aqui, como acabar.

---

## 0. O vício de IA, em uma lista

O que deixa o carrossel com cara de gerado (e o que as referências fazem no lugar):

| Vício | O que as referências fazem |
|---|---|
| Um peso de fonte, um tamanho por bloco | leve e forte **na mesma frase**, salto de tamanho dentro do bloco (§1) |
| Entrelinha padrão (1,2) em tudo | título fechado com entrelinha óptica, corpo aberto em 1,5 (`tipografia.md` §3) |
| Tudo alinhado à esquerda na margem, sempre | alinhamento muda por slide; texto centrado em diagrama radial; rótulos nos cantos |
| Fundo apagado sem intenção (cinza, preto) ou "glow" redondo genérico no centro | cor saturada chapada com grade sutil, gradiente com direção e motivo, foto que dissolve na cor, luz que vaza (§2) |
| Vetor limpo, sem textura | grão, filtro de cor único no carrossel inteiro, brilho interno no texto (§3) |
| Cada slide mostra um recurso diferente, sem uma ideia que ligue tudo | um conceito só, e os recursos servem a ele (o exemplo da skill: a curva de alcance que atravessa o carrossel) |
| Cada slide é uma ilha | foto panorâmica, objeto em cima da emenda, faixa diagonal atravessando (§5) |
| Tudo dentro da margem, nada se sobrepõe | pessoa na frente do título, objeto saindo da moldura, card vazando da foto (§4) |
| Ícone genérico | foto real recortada, objeto 3D, mockup de verdade (celular na mão, pasta, folha, post) (§4) |

---

## 1. Diagramação de texto (o que o usuário mais gosta: variável)

Medido nos PSDs:

| Recurso | Exemplo real | Como fazer na skill |
|---|---|---|
| **Pesos misturados na mesma frase** | "Stand **Leve Bom**" (Regular 117 + Bold 117); "Sabe aquela joia que" Light 77 + "**você não usa mais?**" Medium 80 | `TIPO.bloco(g, "titulo", "~Sabe aquela joia que~ *você não usa mais?*", …)` |
| **Salto de tamanho dentro do bloco** | "Você é nosso convidado para a" Light **48** → "**Marca 2026**" Bold **105** (×2,2) | `TIPO.bloco(g, "titulo", "", x, y, { linhas: ["~frase de apoio~", "*Nome grande*"], tamanhos: ["sub", "titulo"] })`: o salto usa dois níveis da escala (×2,2 equivale a dois passos de razão 1,5) |
| **Corpo com trecho em negrito no meio** | "Correntes, pulseiras… **podem ser avaliadas pela equipe**" (Rg 42 + Md 42) | `"texto normal *trecho forte* texto normal"` |
| **Entrelinha apertada no título** | 127/106 (0,83) · 105/92 (0,88) · 74/71 (0,96) | medido nas referências; na skill vale a faixa de `tipografia.md` (mínimo 0,85 a partir de 100 px, 0,90 de 56 a 99 px), então 0,83 fica de fora. Padrão automático em `TIPO.bloco` |
| **Entrelinha aberta no corpo** | 42/56 (1,33) · 66/73 (1,1) | automático: 1,5 até 35 px, 1,3 de 36 a 55; título é óptico (`tipografia.md`) |
| **Tracking quase zero no grande** | títulos com tr 0 ou −20 | automático (−25 a −40 só acima de 100 px) |
| **Rótulo pequeno em caixa alta bem espaçado** | "ARRASTA PRO LADO" 27 px tr **+260**; "UNIDADE PORTO ALEGRE" tr +50; "PRÓXIMO AO SHOPPING" 26 px tr +120 | papel `apoio` (+140); `tr:` para mais |
| **Itálico leve como palavra-chave** | "_Qualidade_, _Respeito_, _Expertise_" Light Italic 38 em volta do título central | `_palavra_` (usa `MARCA.fonteItalica` se houver) |
| **Itálico/serifa como ênfase** | "Aproveite a _Black Friday_ da Marca", "Do que sua marca" em serifa itálica numa etiqueta inclinada | `_x_` itálico, `^x^` serifa (`MARCA.fonteSerif`) |
| **Palavra colorida sem caixa** | "Sabe aquela **joia** que", "época que **mais vende**" | `==palavra==` |
| **Marca-texto** atrás da metade de baixo | "para você ▮focar no crescimento da sua empresa▮" (lima claro sob texto escuro) | `estilo: "marcador"` ou `MARCA.estiloDestaque = "marcador"` + `MARCA.marcador` |
| **Caixa de destaque em gradiente, escalonada por linha** | barras douradas atrás de cada linha, deslocadas uma da outra | `MARCA.destaqueGradiente = GRAD.ouro` |
| **Texto metálico** | título dourado: gradiente #F4E070 → #F49911 → #5B1400 + brilho interno branco 48% em sobrepor | `estiloTexto(ly, { gradiente: { paradas: GRAD.ouro }, brilhoInterno: {} })` |
| **Palavra gigante atrás da pessoa** | "PRECISA" condensado em azul, a cabeça na frente | texto primeiro, depois `sujeitoNaFrente(foto)` |
| **Pilha de números grandes** | "101 / +500 / +10 mil / +130 mil" com legenda pequena embaixo de cada | `numero` ~170–230 + `legenda` 22–26, alinhados à esquerda |
| **Preço com centavos sobrescritos** | "29.⁹⁹ Monthly" | `preco(g, x, y, "29", "99", { sufixo: "/mês" })` |
| **Rótulos nos 4 cantos (editorial)** | "Daniele Ribeiro / **Designer**" · selo "2026" · "Design que / **revela essência**" | `cantos(g, x, { te, td, be, bd })` |
| **Diagrama radial** | título centrado e 6 palavras em itálico ligadas por raios | `traco` para os raios + `TT` em itálico |

Regras:
- **Em todo carrossel, pelo menos 2 combinações de peso** (leve + forte) e **pelo menos 1 bloco com salto de tamanho**.
- **Alinhamento é escolha por slide**: esquerda na maioria, centro quando a composição é simétrica (preço, diagrama, fecho), direita em rótulo de canto. Não precisa ser igual em todos.
- Texto longo (corpo) **nunca passa de 4 linhas** e fica em 28–42 px; o que é forte vai em `*negrito*` dentro dele, não num título a mais.
- A marca precisa ter **pelo menos 3 pesos** cadastrados para isso funcionar: `fonteLeve`, `fonteRegular`, `fonteMedia`, `fonteForte` no `marca.jsx`.

## 2. Cor e gradiente

Paletas medidas:

| Referência | Cores | Como o gradiente se comporta |
|---|---|---|
| Tecnologia/saúde (azul) | #060612 → #011681 → #1747EF → #77A2FE | **diagonal**, escuro em cima à esquerda, claro embaixo à direita |
| Agência (lima) | #9EFF02 / #A5FE0E, centro mais claro #C4FE6C, preto e off-white | **radial** clareando no meio; alterna slide lima, slide preto, slide claro |
| Fintech (lavanda) | #F2F6FF → #D4DDFC, azul #2122DF / #1414E8 | quase branco → lavanda, bem suave; azul chapado nos slides de impacto |
| Campanha saúde (azul elétrico) | #0236FB chapado, ciano #00B4D8 nos chips, cards brancos | cor chapada saturada + **grid sutil**; cards com gradiente ciano → claro |
| Consultoria (verde) | #086654 / #297769, creme #FBF8EF, lima #E2EF48 | foto em cima, cor sólida embaixo, formas diagonais tom sobre tom |
| Designer (rosa) | #FF82BA chapado, vinho #5B1440, rosa claro | chapado + grid de papel quase invisível |
| Família/internet | navy #051723 | **foto dissolvendo** na cor sólida (metade de baixo) |
| Luxo (ouro) | preto quente #0A0804, ouro #F4E070 → #F49911 → #5B1400, #B17439 → #CDC68D | fundo escuro + luz quente vazando + texto metálico |
| Evento (laranja) | vermelho tijolo #A02C16, laranja #FFA608, preto | cor chapada + textura da marca a 19% por cima + forma orgânica laranja |

Regras:
- **Gradiente tem direção e motivo**: luz vindo de um lado, foto dissolvendo, cor esquentando para o fechamento. Glow redondo no centro sem motivo é vício.
- **2 a 4 paradas, mesma família de cor** (escuro → saturado → claro). Nunca arco-íris.
- **Um fundo para o carrossel inteiro** (`CONTINUO_FUNDO`) costuma ser melhor que um gradiente por slide: o arrasto vira um passeio pela cor.
- **Paleta curta**: 1 cor dominante saturada, 1 neutro escuro, 1 neutro claro, 1 acento ácido (lima, amarelo, ciano) usado pouco.
- **Alternar valor** (slide escuro / claro / cor) dá ritmo sem trocar de paleta.
- Gradientes prontos: `GRAD.ouro`, `GRAD.ouroClaro`, `GRAD.vermelho`. Os outros, escreva no job com as cores acima ou da marca.

## 3. Acabamento (o que tira a cara de vetor)

O que os PSDs têm e os carrosséis de IA não:
- **Filtro único no topo de tudo**: grupo "FILTRO" com Curvas + Pesquisa de cores a 74%. Todas as fotos e cores passam pelo mesmo tratamento → o carrossel parece uma coisa só.
- **Grão** sobre o documento inteiro.
- **Brilho interno branco em sobrepor (48%, 4 px)** em títulos: dá volume sem parecer efeito.
- **Textura da marca** a 19–28% presa às formas.
- **Nada de sombra projetada** (efeito nativo do Photoshop): proibida, é feia e fora de moda. Profundidade vem de sobreposição, escala e contraste.
- **Desfoque de profundidade**: elementos em primeiro plano desfocados (flores azuis desfocadas na ref. do Felipe).

Na skill: `ACABAMENTO = { grao: 8, cor: "#hex", corOp: 10 }` no job (grão + cor de unificação). Para o filtro de cor completo (Curvas, LUT), avise o designer que o grupo ACABAMENTO é o lugar para ele pôr o ajuste dele.

## 4. Imagens de apoio e mockups

| Recurso | Como aparece | Na skill |
|---|---|---|
| **Pessoa recortada sangrando** | ocupa 40–60% do slide, corta na base, às vezes atravessa a emenda | `IMG` + `recorteSujeito`; em `CONTINUO_FRENTE` para atravessar |
| **Pessoa na frente do texto** | cabeça sobre o título gigante | `sujeitoNaFrente(foto)` depois do texto |
| **Mão segurando celular** com a UI real na tela | ref. da tecnologia | foto da mão (banco ou IA) + print da UI no lugar da tela; ou `OBJ.celular` |
| **Objetos 3D flutuando** | moedas, emojis 3D, sacolas, carro e moto de vidro, diamantes, cadeados | imagem gerada (prompt via skill `prompts-nano-banana`) ou PNG do cliente; sem sombra projetada |
| **Pasta com peças saindo** | portfólio saindo da pasta | `OBJ.pasta(..., meio)` |
| **Folha de caderno / papel** | lista de entregas numa folha pautada | `OBJ.caderno` |
| **Card de post (X/Threads)** | "Nome.Vereador ✓ … ♡ ↻" | `OBJ.cardSocial` |
| **Dashboard com um menu saltando** | print do sistema + card do menu "saindo" da tela, sem sombra (a sobreposição e o deslocamento já dão a profundidade) | `OBJ.janela` + `OBJ.cardApp`/`vidro` deslocado para fora |
| **Selo de vidro nas quinas de fotos** | chip "Cobrança Automática" sobre a borda da foto | `vidro` + ícone, metade dentro metade fora da foto |
| **Card de vidro** sobre foto | preços "Beginning 100MB" | `vidro(g, l, t, r, b, { op: 8 })` |
| **Card com mordida** | card creme com recorte circular e botão lima com seta | `OBJ.cardMordida` |
| **Formas atrás do recorte** | paralelogramo lima atrás da pessoa em P&B | `fill` com pontos inclinados + `IMG(..., { bw: true })` |
| **Estrela/selo** | marcadores de lista e selo do ano | `OBJ.selo` |
| **Marcas de prancheta** | cantos e quadradinhos amarelos nas linhas de margem | `OBJ.marcasGuia` |
| **Foto em moldura escura** | foto dentro de card preto com borda fina | `plate` + `IMG` recortada |

Regras:
- **Pelo menos um elemento real por carrossel**: foto do cliente, print, produto, pessoa. Ilustração genérica não substitui.
- **Fotos passam pelo mesmo tratamento** (ACABAMENTO e, se preciso, `pbSobre` para P&B).
- **Objeto 3D é tempero**: 1–3 por carrossel, com função (moeda = dinheiro, cadeado = segurança).
- Foto de IA para cena ou objeto: avise o usuário e use a skill `prompts-nano-banana` para o prompt.

## 5. Continuidade entre slides

É o que mais puxa o arrasto, mas **não é um efeito que atravessa o carrossel inteiro**. A continuidade boa é **local e variada**: acontece em uma ou duas emendas, onde o conteúdo pede, e cada carrossel usa um tipo diferente. Uma linha correndo do slide 1 ao último fica esquisita e vira tique de IA. Ela só serve quando a linha **é** o conceito (o gráfico de alcance do `exemplo_repertorio.jsx`).

| Técnica | Exemplo | Como fazer |
|---|---|---|
| **Aba (espiadinha)** | o fundo escuro do slide 2 aparece como uma aba arredondada na borda direita do slide 1, e a pessoa arrasta para descobrir o que tem | dentro de `S[1]`, como primeira camada: `aba(g, x, { cor: "#0A0B14" })`. O fundo do slide é um retângulo vetorial que avança 60 px no slide anterior, com os cantos da esquerda arredondados (curva de 100 px de altura); a arte segue por cima |
| **Imagem cortada na emenda** | foto, print ou produto começa num slide e termina no outro | `IMG`/`PNG` em `CONTINUO_FRENTE` com o centro em `x = k*W` |
| **Texto cortado na emenda** | palavra gigante "CONTIN" \| "UA" dividida entre dois slides | `TT` em `CONTINUO_FRENTE`, nome `SANGRA…`; nunca o texto que precisa ser lido |
| **Retângulo ou forma** | um bloco de cor, uma faixa, um card que passa para o próximo | `fill`/`plate` em `CONTINUO_FRENTE` |
| **Objeto em cima da emenda** | diamante 3D, nota de dinheiro, cadeado, mancha laranja | centrado em `x = k*W` |
| **Pessoa atravessando** | o rapaz começa no slide 1 e o polegar entra no 2 | foto recortada em `CONTINUO_FRENTE` |
| **Faixa diagonal** | fita "BLACK FRIDAY" cruzando duas telas | `faixa(g, x1, y1, x2, y2, altura, "texto")` |
| **Luz vazando** | feixe dourado entre dois slides | `luz(g, k*W, y, rx, ry, cor)` |
| **Fundo contínuo** (só quando o conceito pede) | gradiente que muda junto com a história, foto panorâmica | `gradiente`/`IMG` em `CONTINUO_FUNDO` cobrindo os slides que precisam |

Regras:
- **Local por padrão:** uma ou duas emendas por carrossel, escolhidas pelo conteúdo. A emenda entre a capa e o slide 2 é a mais valiosa: é ela que convence a arrastar (a aba nasceu para isso).
- **Alternar:** não repita o mesmo tipo de continuidade em carrosséis seguidos da marca (veja o `historico.md`). Às vezes uma aba, às vezes uma imagem cortada, às vezes um retângulo.
- **Nem todo carrossel precisa:** um carrossel muito limpo ou editorial pode não ter nenhuma (a checagem só avisa, não reprova).
- O elemento na emenda tem que **funcionar cortado**: no feed cada metade aparece sozinha. Teste olhando `previa/slide_NN.jpg`.
- **Nada de texto que precisa ser lido na emenda** (só palavra gigante como elemento visual).
- A capa precisa funcionar sozinha: a continuidade começa nela, mas não depende do slide 2.

## 6. Composição que se repete nas boas referências

- **Topo com assinatura discreta** (logo pequeno, co-branding "Shark. + Porto", @ ou nome) e **rodapé fixo** (logo à esquerda, site à direita): é a "gramática" que segura a variação do meio.
- **Seta "→" pequena no canto** em vez de botão grande de "arrasta".
- **Hierarquia em 3 níveis por slide**: rótulo pequeno espaçado → título com pesos misturados → corpo curto com negrito no meio.
- **Escala extrema**: palavra ou número de 300+ px ao lado de rótulos de 20 px.
- **Card branco sobre cor saturada** (azul, rosa), sem sombra: o contraste de valor separa o card do fundo, lê bem e parece interface de verdade.
- **Variação de layout dentro da mesma paleta**: na grade lima, nenhum slide repete composição, mas todos usam as mesmas 3 cores e a mesma fonte.
