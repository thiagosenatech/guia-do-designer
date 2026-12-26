# Diagramação: espaço, equilíbrio, leitura e unidade

Estudo de princípios de diagramação, adaptado para o carrossel 1080 × 1350.

**A ideia:** diagramar é organizar tudo para que a pessoa **identifique cada elemento em menos de 2 segundos**. Diagramar não é encher o slide: o espaço vazio é parte da diagramação. Se a pessoa bate o olho e não entende, tem erro de diagramação.

## 1. Grid e margem: o esqueleto vem antes
- **Margem de segurança de 96 px (`M`)** em volta de todo slide; nada de texto ou informação passa dela (o Instagram e o WhatsApp cortam a borda). Só sangra forma, foto ou palavra usada como desenho, que a borda corta de verdade (15 % ou mais). Texto que precisa ser lido nunca sangra, com qualquer nome de camada.
- **O centro marcado:** muita arte fica torta por falta de noção de onde é o meio. O `novoCarrossel` já cria as **guias do Photoshop** (margem e centro de cada slide) para o designer continuar diagramando; `GUIAS = false` no job desliga.
- **Blocos:** divida o slide em blocos (texto, imagem, informação) e encaixe cada coisa num bloco. Pouco texto pede módulos e blocos; muito texto pede colunas.
- **Teste posições:** monte, olhe a prévia, mova. A primeira posição raramente é a melhor.

## 2. Espaçamento que comunica (proximidade)
O espaço diz o que tem relação com o quê (a razão está em `gestalt.md`).
- **Perto = relacionado.** O título e o subtítulo ficam juntos; a imagem fica perto do texto que ela explica. Se um texto fica mais perto da imagem errada, a pessoa entende a relação errada.
- **Longe = outro assunto.** Entre grupos diferentes, o espaço é bem maior que dentro do grupo: **no mínimo 2× o espaço interno** (e, entre blocos de texto, ≥ 1,5× a entrelinha, `tipografia.md` §4).
- **Uma unidade de espaço por carrossel.** Escolha um passo (ex.: 24 px) e use só múltiplos dele (24, 48, 72, 96). Espaços parecidos mas diferentes (40, 44, 52) parecem erro.
- **Nada grudado:** a foto não encosta no texto e o texto não encosta na borda. Margem é equilíbrio: nem sufocada nem exagerada.

## 3. Semelhança: agrupe o que é igual
Coisas do mesmo tipo ficam juntas e iguais: foto com foto, número com número, círculo com círculo, rótulo com rótulo. A semelhança de forma, tamanho e cor diz "isto é uma série" sem precisar de explicação.

## 4. Equilíbrio
- **Peso pede contrapeso.** Um elemento forte de um lado (foto grande, número gigante) pede algo do outro (bloco de texto, logo, outro elemento). Tudo importante de um lado só tomba o slide.
- **Espaço vazio espelhado:** o respiro da direita conversa com o da esquerda, o de cima com o de baixo.
- **Preencha numa direção:** ao ocupar espaço, siga o mesmo eixo (linha reta, mesma altura) em vez de espalhar pontos soltos. Números pares de elementos de apoio (2, 4) equilibram mais fácil que ímpares soltos.
- **Equilíbrio não é simetria.** Assimetria pensada (foto ocupando metade, todas as informações na outra) é equilibrada.

## 5. Ordem de leitura: Z e F
- O olho entra no **canto superior esquerdo**, vai à direita, desce na diagonal e termina embaixo à direita (Z). Em bloco de texto, lê em F.
- **O que está em cima ganha destaque**, mesmo se for menor. Coloque a informação na ordem em que deve ser lida.
- O fim do Z (embaixo à direita) é o lugar natural do "arrasta" e da chamada para ação.
- A hierarquia usa juntos o tamanho, o peso, a cor (mais escura ou viva no que importa), a posição e o espaço.

## 6. Alinhamento: um eixo por bloco
- **Dentro de um slide, um eixo dominante.** Tudo à esquerda (o preferido: é de onde a leitura começa), ou tudo centralizado em composição simétrica. Bloco à esquerda + bloco ao centro + bloco à direita no mesmo slide confunde.
- Quebrar o eixo só com intenção visível (rótulos nos cantos, número sangrando).
- **Óptico, não matemático:** letra com perna, logo com cauda e fonte condensada se alinham pela tinta (`alinharTinta`, `alinharColuna`); o programa alinha pela caixa e erra.
- Texto justificado não se usa.

## 7. Cor e fonte que combinam com a mensagem
Errar aqui estraga metade da peça, mesmo com a diagramação certa.
- **Clima antes da paleta:** no conceito, escreva **3 adjetivos** do que a peça tem de transmitir (ex.: "alegre, infantil, seguro"). Cor e fonte têm de confirmar esses adjetivos; se a paleta sugere outra coisa (terror num post infantil, vulgar num post elegante), troque.
- **Cor fala com o público:** a mesma peça muda de público só trocando a paleta (feminino, sério, jovem, neutro). Confira contra o `marca.md` e o briefing.
- **Evite saturação máxima chapada** em área grande (rosa, amarelo, azul puros) quando a marca não pede: um gradiente suave (mais claro em cima, mais fundo embaixo) ou um tom menos saturado deixa mais agradável.
- **Fonte tem personalidade:** fina e leve para delicadeza, serifa para seriedade, cursiva só se o tema pedir. Fonte agressiva em tema delicado (ou o contrário) é erro.
- **No máximo 2 famílias** (3 em caso raro) por carrossel, contando a da marca. Tudo tem de parecer **um universo só**.

## 8. Sombra realista (objeto apoiado)
Quando há um **objeto apoiado numa superfície** (garrafa na mesa, produto no chão, pessoa num piso), ele precisa de sombra, senão flutua. Essa sombra é **da cena**, não o efeito Sombra projetada (que continua proibido).
- **Nunca preto puro:** a sombra é o tom da cena escurecido (`corSombra(hex)`).
- **Duas sombras:** a de **contato** (curta, dura e escura onde o objeto encosta) e a de **ambiente** (longa, macia e mais clara, para o lado oposto ao da luz).
- **Em perspectiva no chão:** uma elipse achatada, não uma cópia do objeto.
- **Multiplicação, nunca Normal.**
- **Mesmo tratamento** em todos os objetos do carrossel (mesma luz, mesma força).

**Na skill:** `sombraContato(g, cx, base, larg, { luz: -1, sobre: "#cor da superfície" })`, desenhada **antes** do objeto. Para dar volume ao produto ou à pessoa: `volumeProduto(foto, { raio: 15, op: 25 })` (Passa-alta em Sobrepor), com o mesmo raio em todos.

**Nunca** sombra em texto, card, selo ou interface flutuando: ali a profundidade vem de sobreposição, escala e contraste (`profundidade.md`).

## 9. Os 12 princípios, num lugar só
Os que já têm seção própria só apontam para ela.

| Princípio | Regra na skill |
|---|---|
| **Espaço branco** | o vazio é elemento. Pelo menos um slide por carrossel com mais da metade da área livre |
| **Contraste** | §10 |
| **Proporção** | §10 |
| **Hierarquia** | `tipografia.md` §1: primeiro, segundo, último |
| **Ênfase** | §10 |
| **Equilíbrio** | §4. Elementos de mesmo peso têm dimensões parecidas (o bloco do título e o card ao lado, dois logos, dois cards) |
| **Alinhamento** | §6: esquerda ou centro |
| **Harmonia** | §10 |
| **Margens** | §1: definem onde o conteúdo pode morar |
| **Direcionamento** | §5. Além do Z: **L** (imagem alta, depois a base) e **reta** (lista, linha do tempo). Escolha um por slide |
| **Variedade** | §10 |
| **Ritmo** | §10 |

## 10. Contraste, proporção, ênfase, harmonia, variedade e ritmo
- **Contraste se mede.** `contraste(corDoTexto, corDoFundo)` devolve a razão: **4,5 ou mais** em corpo, apoio e legenda; **3 ou mais** em título grande. Abaixo disso, troque a cor. Sobre foto, meça no ponto mais difícil e escureça ou clareie a foto ali. Um elemento funciona nos dois sentidos: escuro no claro, claro no escuro.
- **Proporção:** as partes são múltiplos umas das outras (um bloco grande = 4 pequenos, metade, um terço), nunca "um pouco maior". Quem importa mais ocupa mais módulos.
- **Ênfase: um ponto por slide.** Um item diferente no meio de iguais (cor, tamanho ou forma) e o resto quieto. Dois destaques se anulam. Teste: semicerre os olhos; o que sobra é o destaque, e tem de ser a mensagem.
- **Harmonia:** ícones, formas e ilustrações de **uma família só**: mesmo traço, mesmo raio de canto, mesmo preenchimento. Ícone de linha com ícone cheio, ou 3D com plano, só com motivo no conceito.
- **Variedade na hora certa:** mude **uma** coisa por vez (forma, escala ou cor) e onde a atenção cairia, por volta do meio e antes do fechamento.
- **Ritmo, rápido e lento:** alterne slide **denso** (lista, grade, mosaico) com slide **de respiro** (uma frase, uma imagem). Nunca três densos seguidos. No plano, marque cada slide com R (rápido, se entende num olhar) ou L (lento, pede leitura): `R L R L L R` tem ritmo, `L L L L L` cansa.

## 11. Como cobrar
- **Conceito (passo 3):** os 3 adjetivos do clima, o nível de energia (`layouts.md` §2) e o eixo de alinhamento de cada slide.
- **Plano (passo 4):** a unidade de espaço do carrossel, o esqueleto de cada slide (`layouts.md`), o bloco de cada elemento, o ponto de ênfase e o ritmo R/L.
- **Crítica (passo 7):**
  - **teste dos 2 segundos** na `capa_miniatura.jpg` e em cada slide;
  - o espaço agrupa certo;
  - o slide está equilibrado;
  - há um só ponto de ênfase, e é a mensagem;
  - o contraste passa na medida;
  - ícones e formas são da mesma família;
  - o Z leva à mensagem;
  - cor e fonte confirmam os 3 adjetivos;
  - objeto apoiado tem sombra de contato.
