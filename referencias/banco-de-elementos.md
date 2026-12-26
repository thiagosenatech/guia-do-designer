# Banco de elementos: inspeção imersiva, busca por ambiente e juiz

Use quando o carrossel precisa de objeto, fundo, textura, luz ou efeito que a skill não desenha sozinha (foto de produto, objeto 3D, papel, concreto, cena). Nunca saia procurando só pelo nome do objeto. Primeiro inspecione, depois busque pelo visual, depois deixe um juiz decidir.

## 1. Inspeção imersiva da referência
Abra a imagem de referência e descreva, camada por camada, numa **ficha** (`ficha.json` na pasta de trabalho da busca):
- **elementos:** cada objeto ou pessoa, com tipo, material (vidro, metal, papel, tecido), ângulo da câmera, escala na página e se atravessa a emenda entre slides.
- **fundo:** tipo (estúdio liso, parede, papel, cena), cor e temperatura, textura, nível de ruído e de desfoque, onde sobra espaço calmo para texto.
- **efeitos:** direção e dureza da luz, luz de contorno, brilho colorido, sombra de contato, reflexo, vinheta, granulado, profundidade de campo, gradação de cor.
- **clima:** em três adjetivos (ex.: dramático, tecnológico, editorial).
Registre também o que é **da marca** e deve mudar (paleta, tipografia, logotipos). Nada da referência original entra no trabalho: só o que ela ensina.

Formato mínimo:
```json
{"modo": "objeto", "elementos": [{"tipo": "ampulheta", "material": "vidro e areia", "angulo": "frontal levemente de baixo", "escala": "ocupa 70% da altura"}],
 "fundo": {"tipo": "estúdio escuro", "cor": "quase preto quente", "textura": "granulado fino"},
 "efeitos": ["luz lateral dura à esquerda", "luz de contorno fria à direita", "reflexo suave no chão"],
 "clima": ["dramático", "editorial", "limpo"],
 "marca": {"trocar": ["roxo para vermelho #FF2D22"]},
 "consultas": []}
```

## 2. Busca por ambiente, não por nome
Monte de 6 a 12 consultas que descrevem **a cena**, em inglês (as fontes indexam melhor assim) e em português quando útil:
- objeto + material + luz + fundo + câmera: `glass hourglass dark studio rim light shallow depth of field`
- só o ambiente: `black seamless studio backdrop product photography`
- só o efeito: `red rim light dark smoke macro`, `film grain dark concrete wall texture`
- vizinhos visuais: troque o objeto por parentes de forma e material (relógio de areia, cronômetro de vidro, esfera de cristal) para achar o mesmo clima com outro assunto.
- para fundo: textura, material e luz (`warm paper texture soft shadow top light`), sem citar o tema.
Coloque as consultas na ficha e rode `python scripts/buscar_assets.py ficha.json pasta/`. O script junta candidatos de fontes com licença livre e API oficial (Pexels, Pixabay e Unsplash por chave gratuita em variável de ambiente; Wikimedia Commons e Met Museum sem chave).
Depois rode `python scripts/ranquear.py referencia.png --cand pasta/cand --modo objeto|fundo|cena`. Ele mede paleta, luz, composição, textura e recorte fácil e monta folhas numeradas. É só um filtro barato.

**Regras de fonte**
- Só fontes com API ou licença que permita uso comercial sem crédito. Nunca raspar site que bloqueia robô, nem contornar verificação anti-robô.
- Coleções de imagens de terceiros (murais, portfólios, redes sociais) não entram: as imagens têm dono.
- Sem chave de API, a busca fica limitada. Avise o usuário e peça as chaves gratuitas; não finja que procurou em tudo.

## 3. O juiz
O juiz olha as folhas e decide. Para ser independente, **chame um agente novo** (ferramenta de agente) que recebe só: as imagens das folhas, a ficha e o `pasta/juiz/pedido.md` (gerado por `python scripts/juiz.py preparar pasta/`). Não passe a sua conclusão nem o candidato que você prefere.
O agente devolve `veredito.json` com, para cada candidato: veredito (`APROVADO`, `APROVADO_COM_AJUSTE`, `REPROVADO`), seis notas de 1 a 5, cinco portões (licença, sem logo ou texto, sem pessoa identificável, resolução, não ser cópia da referência), motivo e ajuste.
Rode `python scripts/juiz.py validar pasta/juiz/veredito.json`. Ele recusa veredito incoerente (aprovado com portão falso, folha não vista, reprovado sem motivo).
Se nenhum candidato for aprovado, refine as consultas com o que o juiz apontou e repita. Máximo de 3 rodadas; depois diga ao usuário o que faltou.

## 4. Admissão e uso
`python scripts/admitir.py pasta/juiz/veredito.json --biblioteca biblioteca --tipo objeto|fundo --tags a,b` leva à `biblioteca/` só os aprovados, regrava sem metadados, recorta objetos (se `REMBG_PY` apontar para um Python com rembg) e atualiza `biblioteca/indice.json`.
A origem e a licença ficam em `biblioteca/_notas-locais/origens.json`. **Essa pasta nunca entra em pacote, zip ou VPS.**
Ao usar um item `APROVADO_COM_AJUSTE`, faça o ajuste escrito pelo juiz (cor da marca, recorte, espelhar, cortar). Todo elemento levado à peça passa pela cor e pela luz da marca e ganha algo autoral (sombra, brilho, recorte, combinação com outro elemento).

## 5. Quando nada passa no juiz: gerar
Se três rodadas de busca não aprovaram um objeto necessário (por exemplo, um celular ou um calendário em estilo parecido com os já aprovados), a alternativa é gerar a imagem com um modelo de imagem:
- Diga antes ao usuário quantas imagens e o custo estimado, e só gere com o aval dele.
- Use como referência de estilo um objeto já aprovado da biblioteca, para manter luz e material iguais entre os slides. Peça fundo liso para o recorte.
- A imagem gerada passa pelo mesmo juiz, com o mesmo `juiz.py validar`. Portões de pessoa identificável, marca e texto valem igual.
- Guarde em `_notas-locais` o modelo usado e os termos de uso dele. Verifique se os termos permitem uso comercial antes de levar a um trabalho vendido.
- Consistência entre slides: gere em lote, com o mesmo estilo de referência, para os objetos da série parecerem da mesma sessão de fotos.
