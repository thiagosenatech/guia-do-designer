// MODELO de perfil de marca. Não edite este arquivo: para cada marca (própria ou de cliente)
// a skill copia ele para <pasta de trabalho>/<Marca>/marca.jsx e preenche lá.
// Tudo o resto (grid, tipografia, ritmo, fundos, layouts) é direção de arte fixa.
// Fontes: nomes PostScript instalados no Mac. A primeira que existir é usada.
var MARCA = {
  tipo: "propria",                  // "propria" ou "cliente"
  nome: "MARCA EXEMPLO",            // vai no cabeçalho, em caixa alta
  handle: "@marcaexemplo",          // rodapé
  cta: "Me chama no direct",        // ação final, quando o post tiver CTA
  chrome: "completo",               // assinatura em cada slide: "completo" | "minimo" | "nenhum" (o job pode trocar: MARCA.chrome = "nenhum")
  destaque: "#FF4D1F",              // cor de destaque (caixa, botão, chip ativo)
  textoNoDestaque: "#FFFFFF",       // cor da palavra dentro da caixa de destaque
  brilho: ["#FF4D1F", "#FFB36B"],   // cores dos brilhos suaves (nunca viram fundo cheio)
  anotacao: "#2EE6D6",              // seleção estilo Figma
  simbolo: "",                      // PNG do símbolo, ao lado do nome no cabeçalho (caminho absoluto ou vazio)
  logo: "",                         // PNG do logo, assina o último slide (caminho absoluto ou vazio)
  // PESOS: a diagramação variável (leve + forte na mesma frase) precisa de pelo menos 3. Preencha todos que a família tiver.
  fonteLeve:    ["Inter-Light", "HelveticaNeue-Light"],          // ~x~ e frases de apoio
  fonteRegular: ["Inter-Regular", "HelveticaNeue", "ArialMT"],   // corpo
  fonteMedia:   ["Inter-Medium", "Inter-SemiBold", "HelveticaNeue-Medium", "Arial-BoldMT"],
  fonteForte:   ["Inter-Bold", "HelveticaNeue-Bold", "Arial-BoldMT"],  // *x* e nomes grandes
  fonteItalica: [],                 // _x_ (ex.: ["Inter-LightItalic"]); vazio = sem itálico
  fonteSerif:   [],                 // ^x^ serifa de contraste, só se a marca tiver (ex.: ["PlayfairDisplay-Italic"])
  fonteExtra:   [],                 // outras fontes do manual (manuscrita, display): a checagem não acusa
  // DESTAQUE (**x**): "caixa" (cor cheia atrás), "marcador" (faixa atrás da metade de baixo, como marca-texto) ou "texto" (só a cor)
  estiloDestaque: "caixa",
  marcador: "",                     // cor do marcador (ex.: "#E2EF48"); vazio = destaque a 35%
  destaqueGradiente: null,          // caixa em gradiente editável, ex.: [["#F4E070", 0], ["#F49911", 51], ["#5B1400", 100]]
  destaqueAng: 0,                   // ângulo desse gradiente
  fonteMono:    [],                 // opcional: monoespaçada da marca para recibos e tickets (padrão Courier New / Menlo)
  // neutros: raramente precisa mudar
  papel: "#EFEDE9", papelQuente: "#F3EFE8", preto: "#08070B", grafite: "#0B0A0F",
  tinta: "#111111", tinta2: "#55545C", muted: "#B9B4C9"
};
