#target photoshop
// REFERÊNCIA DE CÓDIGO dos objetos nativos (OBJ.*) e da escala tipográfica (TIPO.*). NÃO é layout para copiar:
// é um mostruário. Cada carrossel de verdade nasce do próprio conceito (referencias/direcao-de-arte.md).
var SK = new File($.fileName).parent.parent.absoluteURI;   // NO JOB NOVO: caminho da skill com barras normais
var OUT = Folder.temp.absoluteURI + "/carrossel-exemplo-objetos/"; new Folder(OUT).create();   // NO JOB NOVO: a pasta do próprio job
$.evalFile(new File(SK + "/scripts/lib_base.jsx"));
$.evalFile(acharMarca(OUT));
$.evalFile(new File(SK + "/scripts/lib_carrossel.jsx"));
var N = 4, S = [];
TIPO.escala({ base: 34, razao: 1.3, numero: 360 });   // escala com proporção constante (referencias/tipografia.md)
var FOTO = SK + "/exemplo/previa_exemplo.jpg";

// 01 · documento: recibo + carimbo + título com quebra equilibrada e destaque por marcação
S[0] = function (g, x) {
  FUNDO.quente(g, x);
  TIPO.t(g, "apoio", "o que entra na conta", x + M, 250, { c: MARCA.tinta2 });
  TIPO.bloco(g, "titulo", "Quanto custa um **carrossel** de verdade", x + M, 360, { max: 14 });
  OBJ.recibo(g, x + 430, 640, 470, { titulo: "CUPOM", sub: "carrossel nº 0042", itens: [["Ideia", "40%"], ["Direção", "35%"], ["Montagem", "15%"], ["Revisão", "10%"]], total: ["TOTAL", "100%"], rodape: "obrigado pela preferência", rot: -4 });
  OBJ.carimbo(g, x + 330, 1080, "pago", { sub: "não é o clique", rot: -12 });
  return false;
};
// 02 · interface: celular + card de app + janela, com anotação à mão
S[1] = function (g, x) {
  // continuidade LOCAL, só na emenda capa → slide 2: o fundo deste slide é a aba que avança 60 px na capa
  aba(g, x, { cor: "#0A0B14" });
  pastel(g, slideArea(x), x + W * 0.5, H * 0.62, 620, 360, MARCA.destaque, 220, 40); gridLines(g, x, 60, 5);
  var cel = OBJ.celular(g, x + 560, 260, 400, { imagem: FOTO, fy: 0.3 });
  OBJ.cardApp(g, x + M, 520, 600, { app: "Mensagens", titulo: "Cliente aprovou", texto: "Pode postar amanhã?", hora: "agora", escuro: true });
  OBJ.circuloMao(g, x + M + 300, 605, 330, 110, { cor: MARCA.anotacao });
  OBJ.setaMao(g, [[x + M + 120, 900], [x + M + 140, 760], [x + M + 260, 720]], { cor: MARCA.anotacao });
  TIPO.bloco(g, "corpo", "Real > genérico: a tela de verdade vale mais que um ícone.", x + M, 1000, { c: WH, max: 26 });
  return true;
};
// 03 · dados: barras, proporção, matriz de pontos, tabela
S[2] = function (g, x) {
  FUNDO.papel(g, x);
  TIPO.t(g, "apoio", "onde vai o tempo", x + M, 220, { c: MARCA.tinta2 });
  OBJ.barras(g, x + M, 260, W - 2 * M, 330, [["Texto", 3], ["Montagem", 2], ["Direção", 0.3]], { destaque: 2, sufixo: "h" });
  OBJ.proporcao(g, x + M, 640, W - 2 * M, 40, [["ideia", 40], ["direção", 35], ["montagem", 25]]);
  OBJ.matrizPontos(g, x + M, 840, 20, 3, 44, 12, 3);
  OBJ.tabela(g, x + M, 990, W - 2 * M, [["etapa", "tempo"], ["Roteiro", "40 min"], ["Montagem", "20 min"]], { destaque: 2 });
  return false;
};
// 04 · colagem e técnico: foto impressa, fita, post-it, etiqueta, ticket, cota, régua
S[3] = function (g, x) {
  FUNDO.papel(g, x);
  OBJ.fotoImpressa(g, FOTO, x + M + 10, 200, 470, 560, { base: 90, legenda: "bastidor, 2026", rot: -3 });
  OBJ.fita(g, x + M + 245, 210, 190, { rot: 4 });
  OBJ.postit(g, x + 620, 260, 330, "Uma ideia por slide.", { rot: 4 });
  OBJ.etiqueta(g, x + 640, 700, "R$ 490");
  OBJ.ticket(g, x + M, 830, W - 2 * M, 230, { titulo: "Admissão", linhas: ["CARROSSEL · 7 SLIDES", "SALVA PRA DEPOIS"], canhoto: "Nº 042", destaque: MARCA.destaque });
  OBJ.cota(g, x + M, 1125, x + W - M, 1125, "888 px");
  OBJ.regua(g, x + M, 1150, W - 2 * M, { passo: 11 });
  return false;
};

try {
  novoCarrossel("Exemplo Objetos", N);
  var ok = montar(S, N);
  previa(OUT + "previa.jpg");
  story(1, OUT + "story.png");
  log("OK exemplo objetos: " + ok + "/" + N + " slides");
} catch (e) { log("ERRO job linha " + e.line + ": " + e.message); }
