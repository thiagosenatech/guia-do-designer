#target photoshop
// REFERÊNCIA DE CÓDIGO do repertório (referencias/repertorio-visual.md) aplicada num carrossel de verdade.
// Conceito: "o carrossel é o gráfico". A curva de alcance atravessa os 5 slides, quase reta no "antes",
// vira no slide 3 e sobe até o fim; os marcos laranja na curva carregam os dados.
// Mostra: fundo contínuo com motivo (escurece → clareia junto com o resultado), elemento contínuo calculado
// por uma função usada no fundo e nos slides, profundidade (luz de onde o resultado sobe, card na frente da curva, número gigante em primeiro plano; referencias/profundidade.md), pesos misturados
// com salto de tamanho, moldura de cantos como assinatura, grão. O layout é DESTE tema: não copie para outro.
var SK = new File($.fileName).parent.parent.absoluteURI;   // NO JOB NOVO: caminho da skill com barras normais
var OUT = Folder.temp.absoluteURI + "/carrossel-exemplo-repertorio/"; new Folder(OUT).create();   // NO JOB NOVO: a pasta do próprio job
$.evalFile(new File(SK + "/scripts/lib_base.jsx"));
$.evalFile(acharMarca(OUT));
$.evalFile(new File(SK + "/scripts/lib_carrossel.jsx"));   // carrega lib_objetos e lib_acabamento
var N = 5, S = [];
TIPO.escala({ base: 30, razao: 1.33, numero: 120 });   // escala com proporção constante (referencias/tipografia.md)
MARCA.chrome = "nenhum";   // a moldura de cantos (abaixo) é a assinatura deste carrossel
var AZUL_TX = "#A9B8FF", TINTA = "#0B0F3A", LARANJA = MARCA.destaque;

// ---- a curva: EXCEÇÃO à continuidade local (repertório §5). Aqui a linha atravessa tudo porque a linha É o conceito.
// ---- uma função só, usada no fundo (linha e área) e nos slides (marcos), então tudo bate na emenda
var CV = { yL: 1165, yH: 330, x0: 2.75 * W, s: 330, fim: 4.85 * W };
function curvaY(X) { return CV.yL - (CV.yL - CV.yH) / (1 + Math.exp(-(X - CV.x0) / CV.s)) + 7 * Math.sin(X / 97) + 5 * Math.sin(X / 41 + 1.3); }
function curvaPts() { var p = [], X; for (X = 0; X < CV.fim; X += 24) p.push([X, curvaY(X)]); p.push([CV.fim, curvaY(CV.fim)]); return p; }

// marco na curva: halo, anel, ponto laranja e etiqueta branca (acima, ou à esquerda quando é o último)
function marco(g, X, rotulo, ultimo) {
  var cy = curvaY(X), r = ultimo ? 17 : 12;
  fill(g, ellPts(X, cy, r * 3.4, r * 3.4), "#FFFFFF", "MARCO halo", ultimo ? 16 : 12);
  if (ultimo) fill(g, ellPts(X, cy, r * 6, r * 6), "#FFFFFF", "MARCO halo 2", 7);
  fill(g, ellPts(X, cy, r + 7, r + 7), "#FFFFFF", "MARCO anel");
  fill(g, ellPts(X, cy, r, r), LARANJA, "MARCO ponto");
  var dir = chip(g, X, 0, rotulo, { size: 22, h: 46, bg: "#FFFFFF", tc: TINTA, bop: 100 }), w = dir - X, dx, dy;
  if (ultimo) { dx = -w - r * 3.4 - 14; dy = cy - 23; } else { dx = -w / 2; dy = cy - 46 - 62; fill(g, rectPts(X - 1, cy - 62, X + 1, cy - r - 9), "#FFFFFF", "MARCO haste", 55); }
  for (var k = ultimo ? 0 : 1; k < (ultimo ? 2 : 3); k++) g.layers[k].translate(dx, dy);
}
// moldura de cantos, igual em todos os slides: segura a variação do meio
// paginação (nunca "01 / 05"): os marcos da curva numa linha RETA, centrada na altura do @ do outro canto;
// o ponto do slide atual aceso em laranja
function moldura(g, x, i) {
  cantos(g, x, { te: "*Marca Exemplo", td: "Case · 90 dias", be: MARCA.handle, size: 22, c: WH, op: 72 });
  paginacao(g, x, i, { estilo: "pontos", ref: g.layers[0] });   // g.layers[0] = o @ (último canto desenhado)
}
// um mês em grade (7 colunas, começa na quarta): quadrado cheio = dia com post
function calendario(g, l, t, comPost) {
  var c = 40, e = 50, ini = 3, sem = ["D", "S", "T", "Q", "Q", "S", "S"], on = [], off = [], k;
  for (k = 0; k < 7; k++) TT(g, sem[k], MED, 20, AZUL_TX, l + k * e + c / 2, t - 18, { center: true, tr: 0, name: "ROTULO dia" });
  for (k = 0; k < 35; k++) { var d = k - ini, cl = l + (k % 7) * e, ct = t + Math.floor(k / 7) * e, p = rrPts(cl, ct, cl + c, ct + c, 9);
    if (d >= 0 && d < 30 && comPost(d)) on.push(p); else off.push(p); }
  var a = newLayer(g, "CALENDARIO vazio"); multiSel(off); doc.selection.fill(C("#FFFFFF")); doc.selection.deselect(); a.opacity = 10;
  var b = newLayer(g, "CALENDARIO post"); multiSel(on); doc.selection.fill(C("#FFFFFF")); doc.selection.deselect(); b.opacity = 92;
  return t + 4 * e + c;
}

// ---- contínuo: fundo que clareia junto com a curva, grade discreta, área e linha
var CONTINUO_FUNDO = function (g) {
  gradiente(g, rectPts(0, 0, W * N, H), [["#03051A", 0], ["#06115C", 30], ["#0A26C8", 72], ["#1E44F0", 100]], { ang: 12, name: "FUNDO clareia com o resultado" });
  for (var k = 0; k < N; k++) gridLines(g, k * W, 108, 5);
  var p = curvaPts(), yf = curvaY(CV.fim), tr = [], X;
  gradiente(g, p.concat([[W * N, yf], [W * N, H], [0, H]]), [["#FFFFFF", 0, 0], ["#FFFFFF", 40, 0], ["#FFFFFF", 100, 15]], { ang: 90, name: "CURVA area" });
  for (X = CV.fim + 46; X < W * N; X += 34) tr.push(rectPts(X, yf - 2, X + 16, yf + 2));   // projeção tracejada: "e continua"
  var pj = newLayer(g, "CURVA projeção"); multiSel(tr); doc.selection.fill(C("#FFFFFF")); doc.selection.deselect(); pj.opacity = 55;
  luz(g, CV.x0 + 0.8 * W, CV.yH - 120, 900, 520, "#77A2FE", { name: "LUZ de onde o resultado sobe" });   // luz: uma fonte só, amarra os 5 slides
  var br = traco(g, p, 18, "#FFFFFF", "CURVA brilho", 28); br.applyGaussianBlur(14);
  traco(g, p, 5, "#FFFFFF", "CURVA");
};
var ACABAMENTO = { grao: 8, cor: "#0A26C8", corOp: 6 };

// 1 · capa: título leve → forte, o "3×" é o que se lê em miniatura; a curva entra reta por baixo
S[0] = function (g, x) {
  moldura(g, x, 0);
  TIPO.bloco(g, "titulo", "", x + M, 330, { linhas: ["~Em 90 dias, a gente~", "*postou metade.*"], tamanhos: ["sub", "titulo"], c: WH });
  var n3 = TT(g, "3×", FORTE, 610, LARANJA, x + M - 16, 1060, { tr: -30, name: "ESCALA numero 3x" }), b = bnd(n3);
  TIPO.bloco(g, "sub", "", b[2] + 30, 1003, { linhas: ["~mais~", "*alcance.*"], c: WH });
  return true;
};
// 2 · antes: números empilhados à esquerda, o mês cheio de posts à direita, primeiro marco
S[1] = function (g, x) {
  moldura(g, x, 1);
  TIPO.t(g, "apoio", "Antes", x + M, 220, { c: AZUL_TX });
  TIPO.bloco(g, "titulo", "", x + M, 318, { linhas: ["~A gente postava~", "*todo santo dia.*"], tamanhos: ["sub", "titulo"], c: WH });
  var st = [["30", "posts por mês"], ["2,1 mil", "de alcance médio"], ["18", "salvamentos por post"]];
  for (var k = 0; k < 3; k++) { var y = 610 + k * 172;
    TT(g, st[k][0], FORTE, 120, WH, x + M - 6, y, { name: "NUMERO " + st[k][0] });
    TT(g, st[k][1], REG, 26, AZUL_TX, x + M, y + 44, { tr: 0, name: "LEGENDA " + st[k][1] }); }
  alinharColuna(g, x + M);   // números grandes e texto batem pela tinta, não pela caixa
  var fim = calendario(g, x + W - M - 340, 560, function (d) { return true; });
  TT(g, "30 dias, 30 posts", REG, 26, AZUL_TX, x + W - M, fim + 50, { right: true, tr: 0, name: "LEGENDA calendario" });
  marco(g, x + 0.7 * W, "Dia 0 · 2,1 mil");
  return true;
};
// 3 · a virada: título em três linhas, card branco NA FRENTE da curva, o marco no ponto de inflexão
S[2] = function (g, x) {
  moldura(g, x, 2);
  TIPO.bloco(g, "titulo", "", x + M, 250, { linhas: ["~Até que a gente~", "*trocou volume*", "*por motivo.*"], tamanhos: ["sub", "titulo", "titulo"], c: WH });
  var l = x + M, r = x + 620, cp = rrPts(l, 600, r, 1010, 28);
  fill(g, cp, "#FFFFFF", "PROF-frente card");   // sobreposição: o card passa NA FRENTE da curva (sem sombra: a regra proíbe)
  TT(g, "O QUE MUDOU", MED, 20, LARANJA, l + 44, 676, { tr: 160, name: "ROTULO o que mudou" });
  var rg = ["Metade dos posts", "Uma ideia por post", "Capa que se lê no feed"];
  for (var k = 0; k < 3; k++) { var y = 772 + k * 82;
    TT(g, "0" + (k + 1), MED, TIPO.tam("corpo"), LARANJA, l + 44, y, { tr: 0, name: "NUM regra" });
    TT(g, rg[k], MED, TIPO.tam("corpo"), TINTA, l + 100, y, { tr: -10, name: "REGRA " + (k + 1) });
    if (k < 2) fill(g, rectPts(l + 44, y + 32, r - 44, y + 33), TINTA, "FIO", 12); }
  marco(g, x + 0.75 * W, "Dia 30 · a virada");
  return true;
};
// 4 · depois: tabela antes → depois embaixo da curva, que já está alta
S[3] = function (g, x) {
  moldura(g, x, 3);
  marco(g, x + 0.8 * W, "Dia 60 · 5,8 mil");
  TIPO.bloco(g, "titulo", "", x + M, 700, { linhas: ["~Metade dos posts.~", "*3× mais longe.*"], tamanhos: ["sub", "titulo"], c: WH });
  var tb = [["posts por mês", "30", "15"], ["alcance médio", "2,1 mil", "6,4 mil"], ["salvamentos por post", "18", "74"]];
  for (var k = 0; k < 3; k++) { var y = 932 + k * 120;
    fill(g, rectPts(x + M, y - 92, x + W - M, y - 91), "#FFFFFF", "FIO", 22);
    TT(g, tb[k][0], REG, 26, AZUL_TX, x + M, y - 8, { tr: 0, name: "LEGENDA " + tb[k][0] });
    TT(g, tb[k][1], LEVE, TIPO.tam("sub"), "#8C9CF0", x + 560, y - 8, { right: true, tr: 0, name: "ANTES " + tb[k][1] });
    arrow(g, x + 606, y - 22, 26, "#8C9CF0", 0);
    TT(g, tb[k][2], FORTE, TIPO.tam("titulo"), WH, x + W - M, y, { right: true, name: "DEPOIS " + tb[k][2] }); }
  return true;
};
// 5 · fecho: a curva termina no "hoje"; título centrado, a prova (a mensagem no direct) e o convite
S[4] = function (g, x) {
  moldura(g, x, 4);
  marco(g, CV.fim, "Hoje · 6,4 mil", true);
  TIPO.bloco(g, "titulo", "", x + W / 2, 610, { linhas: ["~Menos post.~", "*Mais motivo.*"], tamanhos: ["sub", "titulo"], c: WH, alinhar: "centro" });
  OBJ.cardApp(g, x + 190, 780, 700, { app: "Direct", titulo: "Nova mensagem", texto: "Vi o case de vocês. Bora fazer o meu?", hora: "agora", rot: -3 });
  TIPO.bloco(g, "corpo", "", x + W / 2, 1110, { linhas: ["Teu alcance pode ser o próximo. *Me chama no direct.*"], c: WH, alinhar: "centro" });
  return true;
};
try { novoCarrossel("Exemplo Repertorio", N); montar(S, N); previa(OUT + "previa.jpg"); story(1, OUT + "story.png"); log("OK"); } catch (e) { log("ERRO job linha " + e.line + ": " + e.message); }
