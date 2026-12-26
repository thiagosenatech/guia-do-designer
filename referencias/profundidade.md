# Profundidade: o layout é um espaço, não uma folha

Estudo de profundidade em design, adaptado para a skill.

**A ideia:** o design plano é texto e imagem colados numa folha. O design com profundidade trata o slide como **um lugar**: tem frente, meio e fundo, a luz vem de algum lugar, e as coisas ficam umas na frente das outras. Pôster de cinema, capa de álbum e campanha grande fazem isso o tempo todo porque o volume prende o olhar, cria imersão e faz a pessoa parar para explorar a cena. Também ajuda a hierarquia: o que está na frente é lido primeiro.

**Regra da skill:** pelo menos metade dos slides de cada carrossel usa **um ou mais** dos 5 recursos abaixo, e a capa usa **dois**. No conceito (passo 3), diga quais recursos vão ser usados e onde.

## Os 5 recursos

### 1. Perspectiva
Linhas que fogem para um ponto criam um espaço onde antes havia uma superfície.
- **Linhas de fuga apontam para o que importa:** estrada, trilho, prédio, corredor ou fios desenhados convergem no título ou no personagem. O olhar segue a linha e chega na mensagem.
- **Planos diferentes:** frente, meio e fundo bem separados (objeto grande cortado na borda, assunto no meio, cenário ao fundo).
- **Simetria com ponto central:** dois elementos espelhados apontando para o centro.
- **A peça inteira em perspectiva:** o card ou cartaz inclinado "para dentro do vidro", como se estivesse sobre uma mesa ou numa parede.

**Na skill:** linha de fuga com `traco(g, pontos, largura, cor)` ou `OBJ.tracejado` partindo dos cantos para o ponto focal; foto com fuga real (rua, corredor) escolhida de propósito e o título no ponto de fuga. Mockup em perspectiva: a peça entra como objeto inteligente (`IMG`) e a distorção é feita depois por Editar › Transformar › Perspectiva (continua editável). Nomeie a camada `PROF-perspectiva`.

### 2. Escala
O tamanho relativo diz a distância: o que é grande está perto, o que é pequeno está longe.
- **Grande + perto:** um elemento enorme, cortado pela borda, em primeiro plano, e o assunto pequeno lá atrás. O contraste de tamanho é o que dá a sensação de espaço.
- **Monumental:** um objeto gigante ao lado de algo de tamanho conhecido (pessoa, cidade) para mostrar o quanto ele é grande.

**Na skill:** objeto ou foto em primeiro plano com escala de 1,5 a 3× o assunto, sangrando a borda (`SANGRA…` no nome) e um pouco desfocado (Desfoque gaussiano em objeto inteligente, editável). Nomeie `PROF-frente`. Use junto com o salto de tamanho na tipografia (repertório §1).

### 3. Sobreposição
Uma coisa na frente da outra é a pista de profundidade mais forte que existe.
- **Personagem na frente do título:** a cabeça, a mão ou o corpo cobre parte das letras.
- **Parcialmente, nunca tudo:** cobre um pedaço, e o título continua legível de primeira. Se for preciso adivinhar a palavra, cobriu demais.
- **O texto vira parte da cena:** atrás do personagem, ele deixa de ser um adesivo colado por cima.

**Na skill:** foto primeiro, título depois, `sujeitoNaFrente(foto)` por último (cria `SUJEITO (frente)`). Regra de leitura: no máximo 25 % da altura das letras coberta, e nunca a primeira ou a última letra da palavra-chave. Também vale para objeto (`OBJ.*`, card, mão, produto) passando por cima do texto.

### 4. Opacidade e textura
Texto que deixa ver o fundo fica **dentro** da imagem, não por cima dela.
- **Título translúcido:** letras grandes com opacidade baixa ou modo de mesclagem (Sobrepor, Luz suave), e a foto aparecendo através delas.
- **Textura da foto no texto:** a superfície da imagem (parede, asfalto, tecido) atravessa as letras.
- **Vidro:** um card ou interface translúcida que deixa um pedaço do fundo aparecer.

**Na skill:** `TIPO.t(..., { op: 35 })` ou `TT(..., { op: 35 })` no título grande, ou a foto recortada dentro do texto com `clip`; `vidro(g, l, t, r, b)` para o card. Mantenha um texto 100 % opaco por perto com a mensagem principal: o translúcido é atmosfera, não leitura. Nomeie o título translúcido `PROF-texto`.

### 5. Luz e sombra
A luz é o que amarra todos os elementos no mesmo ambiente.
- **Uma fonte de luz só, com direção clara:** poste, janela, céu ou luz atrás do personagem. Tudo na cena obedece a ela.
- **Luz atrás do assunto** (contraluz) descola o assunto do fundo.
- **Sombra que vem da cena:** a sombra real da foto, a escuridão do canto oposto à luz, a vinheta. Ela existe porque a luz existe.
- **Cuidado com o efeito de sombra:** a sombra genérica, colada no texto, é a marca de design amador. O vídeo avisa para não "pesar a mão no drop".

**Na skill:** `luz(g, cx, cy, rx, ry, cor)` atrás do assunto ou no ponto de onde a luz vem; escurecimento do lado oposto com `gradiente` (radial ou linear, em `Multiplicação`). **A regra "nunca sombra projetada" continua valendo:** o efeito Drop Shadow do Photoshop segue proibido. Sombra só quando vem da cena (foto, gradiente, vinheta) ou quando um objeto está apoiado numa superfície: aí entra `sombraContato` (`diagramacao.md` §8).

## Como cobrar
- **Conceito (passo 3):** cada conceito diz os recursos de profundidade ("capa: escala + sobreposição; slides 3 e 5: perspectiva").
- **Checagem automática:** conta os slides com pelo menos um recurso (camadas `SUJEITO`, `LUZ`, `VIDRO`, `PROF…` ou texto grande translúcido). Menos da metade → aviso "carrossel plano".
- **Crítica (passo 7):** na prévia, pergunte "isto é uma folha ou um lugar?". Confira também:
  - a sobreposição deixa o título legível;
  - a luz vem de uma direção só;
  - nenhuma sombra genérica entrou.
