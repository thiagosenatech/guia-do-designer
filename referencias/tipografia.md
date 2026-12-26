# Tipografia: entrelinha e hierarquia de tamanhos

**Regras irrefutáveis da skill.** Valem em todo carrossel, story, capa e peça com texto. Nenhum conceito, referência ou pressa passa por cima delas. A checagem automática cobra o que dá para medir; o resto você cobra na crítica visual (§6).

Use estas regras sempre que a tarefa envolver criação, análise ou organização de textos em uma composição visual, como cartazes, flyers, anúncios, capas, posts, apresentações ou layouts editoriais.

## 1. Defina a hierarquia antes de escolher os tamanhos

Organize o conteúdo pelo papel que cada trecho cumpre. Em geral, identifique:

1. **Título principal:** comunica a ideia central e deve ser o primeiro texto percebido.
2. **Subtítulo:** complementa o título ou acrescenta contexto.
3. **Informação de apoio:** explica, detalha ou qualifica a mensagem.
4. **Texto secundário:** inclui datas, locais, condições, observações ou informações complementares.
5. **Microtexto:** contém informações de menor prioridade, que ainda precisam permanecer legíveis.

Não atribua tamanhos de fonte aleatoriamente. Primeiro decida a ordem de leitura e, em seguida, escolha tamanhos que expressem essa ordem com clareza.

**Na skill:** no roteiro (passo 4), cada texto de cada slide recebe um destes cinco níveis antes de qualquer tamanho. Os níveis correspondem aos papéis do `TIPO`:

| Nível | Papel no `TIPO` |
|---|---|
| Título principal | `titulo` (e `numero`, quando o número É a mensagem) |
| Subtítulo | `sub` |
| Informação de apoio | `corpo` |
| Texto secundário | `apoio` (rótulo, data, local, condição) |
| Microtexto | `legenda` (fonte, @, observação) |

### Mesmo conteúdo, com e sem hierarquia
Estudo de antes e depois. **Se tudo tem o mesmo peso, o olhar se perde.** A correção não troca nenhuma palavra; troca o papel de cada texto:

| Trecho | Sem hierarquia | Com hierarquia |
|---|---|---|
| Tema ("Informação acessível") | do tamanho do título, disputando com ele | rótulo pequeno em pílula, acima do título |
| Título | quase igual ao resto, um peso só | o maior do slide, com a **palavra-chave em peso forte** |
| Explicação | solta no fundo | dentro de um painel, junto da imagem que ela explica |
| Chamada | mais uma linha de texto | **botão** com a cor de destaque, a única do slide |
| Site e telefone | texto solto | menor nível, com ícone, alinhados na base |

- Use **pelo menos dois recursos** para separar os níveis: tamanho, peso, posição, cor, caixa.
- **Título com pelo menos 1,6× o corpo** em todo slide com três ou mais textos (a checagem avisa).
- **Teste do borrão:** na prévia reduzida e desfocada, a ordem título → apoio → chamada ainda aparece.
- Texto justificado com buracos entre as palavras é proibido, também no rodapé.

## 2. Use uma escala tipográfica consistente

Escolha um tamanho-base adequado ao formato e derive os demais tamanhos a partir dele. Use uma progressão coerente entre título, subtítulo, corpo e informações secundárias, em vez de inventar um novo tamanho para cada trecho.

Uma escala tipográfica deve:

- diferenciar claramente os níveis de informação;
- manter uma relação visual consistente entre os tamanhos;
- criar contraste suficiente para que o título se destaque;
- evitar diferenças tão pequenas que pareçam acidentais;
- evitar diferenças tão grandes que os elementos percam a relação entre si.

A proporção exata depende do projeto. Se for útil, escolha um multiplicador constante para construir a escala. Por exemplo, partindo de um corpo de 16 px e usando uma progressão aproximada de 1,25, os níveis podem ser 16, 20, 25, 31 e 39 px. Esse exemplo é apenas um método de organização; ajuste os valores ao formato, à fonte, ao conteúdo e à referência visual.

O tamanho não precisa ser o único recurso de hierarquia. Combine-o com peso tipográfico, cor, alinhamento, posição, espaçamento e contraste. Use esses recursos de forma intencional para controlar se cada texto deve parecer mais marcante, discreto ou refinado.

**Na skill:**
- Monte a escala com base e razão: `TIPO.escala({ base: 34, razao: 1.333 })`. A base é o corpo (no carrossel 1080 × 1350, entre 30 e 38 px). A razão costuma ficar entre 1,25 (sóbrio, muito texto) e 1,5 (editorial, pouco texto). A função calcula todos os níveis e grava no log.
- Ajustar um nível à mão é permitido (`TIPO.escala({ base: 34, razao: 1.333, titulo: 120 })`), mas o valor tem de continuar sendo o maior e bem separado do vizinho.
- O carrossel inteiro usa só os tamanhos da escala. Um tamanho fora dela precisa de motivo (o número gigante do conceito, o salto de tamanho do repertório §1) e, nesse caso, a camada leva o nome começando com `ESCALA`. Vale para **um** tamanho especial por carrossel; do segundo em diante é erro. Esticar cada frase até encher a largura é proibido: quem decide o tamanho é o nível, não o comprimento da frase.
- Níveis vizinhos com diferença menor que 15 % parecem acidente: ou junta os dois num nível só, ou separa de verdade.
- Peso, cor e posição reforçam a hierarquia; nunca a substituem quando o tamanho está errado.

## 3. Ajuste a entrelinha com intenção

A entrelinha é a distância vertical entre as linhas de um texto. Ela influencia o ritmo de leitura, a densidade e a presença visual do bloco.

Calcule a entrelinha como uma proporção do tamanho da fonte:

**Entrelinha = tamanho da fonte × fator de entrelinha**

Um ponto de partida é **150%**:

- fonte de 40 px × 1,5 = entrelinha de 60 px;
- fonte de 20 px × 1,5 = entrelinha de 30 px.

Use esse valor como referência inicial, não como regra fixa. Ajuste conforme a família tipográfica, o peso, o tamanho do texto, a largura da coluna e o espaço disponível.

Ao revisar a entrelinha:

- evite linhas tão próximas que pareçam coladas ou prejudiquem a leitura;
- evite linhas tão afastadas que quebrem a unidade do parágrafo;
- observe o bloco como um conjunto, não apenas a distância entre duas linhas;
- dê atenção especial a títulos grandes, textos curtos em várias linhas e parágrafos longos;
- preserve a leitura confortável em telas pequenas e nos formatos finais de publicação.

**Na skill:** o `TIPO.bloco` já calcula a entrelinha como tamanho × fator, partindo de 1,5 no corpo e fechando conforme o texto cresce:

| Tamanho | Fator padrão | Faixa aceita pela checagem |
|---|---|---|
| até 35 px (corpo, apoio, microtexto) | 1,50 | 1,30 a 1,80 |
| 36 a 55 px (subtítulo) | 1,30 | 1,15 a 1,60 |
| 56 px ou mais (títulos) | óptica, ver abaixo | vão visível de 32 a 46 % do tamanho (até 52 % com tamanhos mistos; 20 a 36 % em caixa alta) |

Em texto até 55 px, mude o fator com `ent:` quando a fonte pedir (condensada em caixa alta fecha mais; serifada leve abre mais), sempre dentro da faixa. Fora dela a checagem acusa: abaixo do mínimo é **ERRO** (linhas coladas), acima do máximo é aviso (bloco solto). Título condensado em caixa alta empilhado pela tinta (`empilhar`) segue o próprio `gap` e não entra nessa conta.

### Entrelinha óptica: títulos não usam tamanho × número
Em letra grande o olho não vê a distância entre bases, vê o **vão**: da base da linha de cima ao topo das minúsculas (ou das maiúsculas) da de baixo. Cada fonte tem uma altura de minúscula diferente, então um número fixo abre demais numa fonte e cola em outra. E em linhas de tamanhos diferentes ele dá à linha pequena a distância da grande e abre um buraco.

**vão = 0,37 × média dos dois tamanhos, com peso dobrado para o maior** (`TIPO.aperto`, um só no carrossel). O `TIPO.bloco` mede a letra de cada fonte, posiciona e afasta só se um q, g ou p for encostar num acento ou haste. Escolhido pela arte, comparando 24, 30, 37 e 48 % no Photoshop: 48 % fica frouxo, 30 % e 24 % colam.
- Linha de baixo em CAIXA ALTA: o vão cai para 0,24, porque não há perna nem acento ocupando o espaço. Automático.
- Não passe `ent:` nem `lead:` em título.
- Apoio embaixo do título: `y = TIPO.sob(g, yDaBaseDoTitulo, "titulo", "sub", FONTE)`. Dá 1,35× o vão de dentro do título: perto para ser do mesmo assunto, longe para não parecer mais uma linha.
- O bloco ficou mais compacto? Reequilibre a composição. Nunca abra as linhas para preencher espaço.

**Regras de linha que reprovam (3.1, medidas pelo `rigor.py` na arte):**
- Duas linhas ou mais do mesmo texto só pelo `TIPO.bloco`. Empilhar `TT` com a altura digitada é erro, mesmo que o número pareça certo. Fonte e cor por linha: `fontes: [[...], [...]]`, `cores: ["#...", "#..."]`.
- O mesmo par de níveis (título→título, sub→título, título→sub) tem o mesmo vão visível em todos os slides.
- O vão real entre as letras de duas linhas é de no mínimo 6 % do tamanho maior. O `TIPO.bloco` já afasta quando um q, g ou p chega perto de acento ou haste. A medida não substitui o olho: amplie cada bloco de título antes de mostrar.
- Entre título e apoio, o espaço que se vê fica entre 1,2× e 2× o de dentro do título.
- Aspa de abertura fica pendurada para fora da margem; quem alinha é a primeira letra.

## 4. Preserve a ordem e a legibilidade

Depois de definir tamanhos e entrelinha, confira se a composição conduz o olhar na ordem pretendida. O título deve ser percebido primeiro quando for a informação principal; os textos de apoio devem continuar claramente subordinados.

Verifique também:

- se todos os níveis da escala estão visualmente distintos;
- se o texto secundário continua legível no tamanho final;
- se as quebras de linha não criam palavras isoladas ou blocos desequilibrados;
- se a entrelinha não faz o título parecer solto nem o parágrafo parecer pesado;
- se os espaços entre título, subtítulo e corpo de texto ajudam a separar as informações.

**Na skill:** o espaço entre blocos de níveis diferentes é maior que a entrelinha de dentro de cada bloco (no mínimo 1,5 × a entrelinha do bloco menor). Senão, título e corpo parecem um parágrafo só. Quebra de linha sempre pelo `TIPO.bloco` (quebra equilibrada, sem palavra sozinha na última linha).

## 5. Respeite o conteúdo e as instruções do usuário

Não reescreva, corrija, traduza, encurte ou invente textos quando a tarefa exigir a preservação literal do conteúdo. Não acrescente texto visível quando o usuário solicitar uma imagem sem textos.

Se houver uma referência visual, use-a para entender o estilo e a hierarquia desejada. Preserve o conteúdo solicitado e adapte os tamanhos e espaçamentos à composição, sem copiar mecanicamente uma escala que não funcione no novo formato.

**Na skill:** texto aprovado no roteiro entra no Photoshop letra por letra. Se não couber, mude tamanho, quebra ou composição, nunca o texto, e avise o usuário se for preciso cortar.

## 6. Faça uma revisão final

Antes de concluir, avalie a composição em tamanho reduzido e no tamanho de uso previsto. Confirme que:

- a mensagem principal aparece com clareza;
- a escala de tamanhos parece intencional, não aleatória;
- a entrelinha favorece o ritmo e a leitura;
- os textos menores continuam utilizáveis;
- a hierarquia funciona sem depender de um único recurso visual;
- nenhum ajuste tipográfico alterou o conteúdo ou a intenção do usuário.

**Na skill:** esta revisão é parte do passo 7. Faça na `capa_miniatura.jpg` (tamanho reduzido) e em cada `previa/slide_NN.jpg` (tamanho de uso). Se um item falhar, corrija antes de mostrar, mesmo com a checagem em 0 erros.
