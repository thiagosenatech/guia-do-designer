// lib_carrossel.jsx — o sistema de carrossel (ver referencias/direcao-de-arte.md)
// Ordem no job: lib_base.jsx → marca/marca.jsx → lib_carrossel.jsx
var REG = MARCA.fonteRegular, MED = MARCA.fonteMedia, WH = "#FFFFFF";
// pesos extras (as referências misturam leve e forte na mesma frase): caem no regular/médio se a marca não tiver
var LEVE = (MARCA.fonteLeve || []).concat(REG), FORTE = (MARCA.fonteForte || []).concat(MED), ITAL = (MARCA.fonteItalica && MARCA.fonteItalica.length) ? MARCA.fonteItalica : null;

// texto simples. o: {tr (sem tr: tracking automático pelo tamanho), it, right, center, op, name}
function TT(g, s, fonts, size, hex, x, y, o) {
  o = o || {}; var ly = g.artLayers.add(); ly.kind = LayerKind.TEXT; var t = ly.textItem;
  t.contents = s; t.font = F(fonts); t.size = new UnitValue(size * KF, "px"); t.color = C(hex);
  t.tracking = o.tr != null ? o.tr : TIPO.track(size, s); if (o.it) t.fauxItalic = true;
  if (o.right) t.justification = Justification.RIGHT; if (o.center) t.justification = Justification.CENTER;
  t.position = [new UnitValue(x, "px"), new UnitValue(y, "px")];
  ly.name = o.name || s.substr(0, 30); if (o.op != null) ly.opacity = o.op;
  // ALINHAMENTO ÓPTICO: em tamanho de título (>= 60 px), ou com o.otico, a TINTA visível da letra encosta em x
  // (esquerda), termina em x (right) ou centra em x (center). O ponto de origem do texto não é a borda da letra:
  // fontes condensadas (Tusker, Druk, Bebas) têm recuo lateral grande e sem isso o título fica desalinhado do resto.
  if (o.otico || (size >= 60 && o.otico !== false)) alinharTinta(ly, x, o.right ? "dir" : (o.center ? "centro" : "esq"));
  return ly;
}
// limites da tinta da camada sem efeitos (sombra/contorno não contam no alinhamento)
function bndTinta(ly) {
  try {
    var r = new ActionReference(); r.putIdentifier(cTID("Lyr "), ly.id); var d = executeActionGet(r), k = d.hasKey(sTID("boundsNoEffects")) ? "boundsNoEffects" : "bounds";
    var b = d.getObjectValue(sTID(k)); return [b.getUnitDoubleValue(sTID("left")), b.getUnitDoubleValue(sTID("top")), b.getUnitDoubleValue(sTID("right")), b.getUnitDoubleValue(sTID("bottom"))];
  } catch (e) { return bnd(ly); }
}
// move a camada para a tinta encostar em x. lado: "esq" (padrão), "dir" ou "centro"
function alinharTinta(ly, x, lado) {
  var b = bndTinta(ly), dx = lado == "dir" ? x - b[2] : (lado == "centro" ? x - (b[0] + b[2]) / 2 : x - b[0]);
  if (Math.abs(dx) > 0.01) ly.translate(dx, 0); return ly;
}
// alinha várias camadas (linhas de título, texto, chamada) pela mesma borda de tinta
function alinharEsq(lys, x) { for (var i = 0; i < lys.length; i++) alinharTinta(lys[i], x, "esq"); return lys; }
// alinha pela tinta todas as camadas de texto do grupo cuja borda esquerda está a até tol px (padrão 20) de x: a coluna inteira bate no mesmo pixel
function alinharColuna(g, x, tol) {
  tol = tol || 20; for (var i = 0; i < g.artLayers.length; i++) { var ly = g.artLayers[i];
    try { if (ly.kind == LayerKind.TEXT && ly.textItem.justification != Justification.RIGHT && Math.abs(bndTinta(ly)[0] - x) <= tol) alinharTinta(ly, x, "esq"); } catch (e) {} }
}
// empilha linhas pela tinta: o topo de cada linha fica gap px abaixo da base visível da anterior (entrelinha óptica,
// igual em caixa alta condensada). Devolve a base da última linha.
function empilhar(lys, topo, gap) {
  var y = topo; for (var i = 0; i < lys.length; i++) { var b = bndTinta(lys[i]); lys[i].translate(0, y - b[1]); y = bndTinta(lys[i])[3] + (gap || 0); }
  return y - (gap || 0);
}
// linha com segmentos: "texto" | {t, b (médio), forte, leve, it (itálico), hl (destaque), c (cor), f (lista de fontes), s (tamanho próprio)}
// destaque: o.estilo || MARCA.estiloDestaque = "caixa" (padrão) | "marcador" (faixa atrás da metade de baixo) | "texto" (só cor)
// MARCA.destaqueGradiente = [["#hex",0],["#hex",100]] faz a caixa em gradiente editável
function line(g, x, y, segs, size, o) {
  o = o || {}; var cx = x;
  for (var i = 0; i < segs.length; i++) {
    var sg = segs[i]; if (typeof sg == "string") sg = { t: sg };
    var sz = sg.s || size, est = sg.hl ? (sg.estilo || o.estilo || MARCA.estiloDestaque || "caixa") : null;
    var col = sg.c || (est == "caixa" ? (sg.hc || MARCA.textoNoDestaque) : (est == "texto" ? MARCA.destaque : (o.c || WH)));
    var fonts = sg.f || (sg.leve ? LEVE : (sg.forte ? FORTE : ((sg.b || o.b) ? MED : REG))), fi = false;
    if (sg.it) { if (ITAL && !sg.f) fonts = ITAL; else fi = true; }
    var ly = TT(g, sg.t, fonts, sz, col, cx, y, { it: fi, tr: o.tr });
    var b = bnd(ly); ly.translate(cx - b[0], 0); b = bnd(ly);
    if (est == "caixa") {
      var pad = sz * 0.07, bx = rectPts(b[0] - pad, y - sz * 0.80, b[2] + pad, y + sz * 0.20), r;
      r = MARCA.destaqueGradiente && !sg.hb ? gradiente(g, bx, MARCA.destaqueGradiente, { ang: MARCA.destaqueAng || 0, name: "DESTAQUE" }) : fill(g, bx, sg.hb || MARCA.destaque, "DESTAQUE");
      r.move(ly, ElementPlacement.PLACEAFTER);
    } else if (est == "marcador") {
      // marcador de texto: cor clara atrás da metade de baixo (MARCA.marcador; sem ela, o destaque a 35%)
      var mk = fill(g, rectPts(b[0] - sz * 0.12, y - sz * 0.5, b[2] + sz * 0.12, y + sz * 0.14), sg.hb || MARCA.marcador || MARCA.destaque, "DESTAQUE-MARCADOR", (sg.hb || MARCA.marcador) ? 100 : 35);
      mk.move(ly, ElementPlacement.PLACEAFTER);
    }
    cx = b[2] + size * 0.3 + (est == "caixa" ? sz * 0.07 : 0);
  }
  return cx;
}
function lineC(g, cx, y, segs, size, o) {
  var n0 = g.layers.length; line(g, 0, y, segs, size, o); var n = g.layers.length - n0, mn = 1e9, mx = -1e9, i, b;
  for (i = 0; i < n; i++) { b = bnd(g.layers[i]); mn = Math.min(mn, b[0]); mx = Math.max(mx, b[2]); }
  var dx = cx - (mn + mx) / 2; for (i = 0; i < n; i++) g.layers[i].translate(dx, 0);
}
function lines(g, x, y, arr, size, lead, o) { for (var i = 0; i < arr.length; i++) line(g, x, y + i * lead, arr[i], size, o); return y + (arr.length - 1) * lead; }

// título padrão: 66/70 à esquerda, linha 2 em médio (coloque o destaque nela) + apoio em caixa alta
function title(g, x, y, l1, l2, dark, o) {
  o = o || {}; var c = dark ? WH : MARCA.tinta;
  line(g, x, y, l1, 66, { c: c }); line(g, x, y + 70, l2, 66, { c: c, b: true });
  if (o.apoio) TT(g, o.apoio, MED, 19, dark ? WH : MARCA.tinta2, x, y + 132, { tr: 140, op: dark ? 60 : 100, name: "APOIO" });
}
// cabeçalho + paginação + rodapé (em TODOS os slides). i = índice 0..n-1
// estilo vem de MARCA.chrome: "completo" (nome + paginação + @ + arrasta), "minimo" (só @ discreto), "nenhum"
function chrome(g, x0, i, dark, n) {
  n = n || 10; var c = dark ? WH : MARCA.tinta, nx = x0 + M, est = MARCA.chrome || "completo";
  if (est == "nenhum") return;
  // 3.0: cabeçalho e rodapé com a TINTA encostada nas guias de margem (topo em M, base em H − M, lados em x0 + M e x0 + W − M)
  if (est == "minimo") { var rm = TT(g, MARCA.handle, REG, 18, c, x0 + M, H - M, { tr: 0, op: dark ? 50 : 55, name: "RODAPE" }); encostarMargem([rm], "esq", "base", x0); return; }
  var topo = [], esq = [];
  if (MARCA.simbolo) { try { var sb = IMG(g, MARCA.simbolo, x0 + M, M, x0 + M + 24, M + 24, { name: "SIMBOLO", noclip: true, stretch: true }); nx += 36; esq.push(sb); } catch (e) {} }
  var cab = TT(g, MARCA.nome, MED, 16, c, nx, M + 12, { tr: 240, op: dark ? 80 : 100, name: "CABECALHO" }); esq.push(cab);
  for (var k = 1; k <= n; k++) {
    var px = x0 + W - M - (n - k) * 33 - 22, on = k == i + 1;
    topo.push(TT(g, (k < 10 ? "0" : "") + k, MED, 14, c, px, M + 11, { tr: 40, op: on ? 100 : (dark ? 35 : 40), name: "PAG-" + k }));
    if (on) topo.push(fill(g, rectPts(px, M + 20, px + 20, M + 22), c, "PAG-ATIVA"));
  }
  encostarMargem(esq, "esq", "topo", x0); encostarMargem(topo, "dir", "topo", x0);
  var rod = TT(g, MARCA.handle, REG, 18, c, x0 + M, H - M, { tr: 0, op: dark ? 55 : 60, name: "RODAPE" }); encostarMargem([rod], "esq", "base", x0);
  if (i == n - 1 && MARCA.logo) { try { IMG(g, MARCA.logo, x0 + W - M - 110, H - M - 38, x0 + W - M, H - M, { name: "LOGO", noclip: true, stretch: true }); } catch (e) { log("AVISO logo: " + e.message); } }
  if (i < n - 1) { var ar = TT(g, "arrasta", REG, 18, c, x0 + W - M - 34, H - M, { tr: 0, op: dark ? 55 : 60, right: true, name: "ARRASTA" }); var a = arrow(g, x0 + W - M - 11, H - M - 6, 22, c, 0); a.opacity = dark ? 55 : 60; encostarMargem([ar, a], "dir", "base", x0); }
}
// card de imagem com borda fina (sem sombra: regra "nunca sombra projetada")
function card(g, path, l, t, r, b, rad, o) {
  o = o || {}; var p = rrPts(l, t, r, b, rad);
  var ly = IMG(g, path, l, t, r, b, { clip: p, fx: o.fx, fy: o.fy, name: o.name || "IMAGEM" });
  if (o.stroke !== false) stroke(g, p, "#FFFFFF", 1.5, "BORDA-CARD", o.sop || 16); return ly;
}
// cartão chapado (sem imagem), sem sombra
function plate(g, l, t, r, b, rad, hex, o) {
  o = o || {}; var p = rrPts(l, t, r, b, rad);
  fill(g, p, hex, o.name || "CARD", o.op); if (o.border) stroke(g, p, "#FFFFFF", 1.5, "BORDA-CARD", 16); return p;
}
function chip(g, x, y, label, o) {
  o = o || {}; var size = o.size || 20, h = o.h || 40;
  var t = TT(g, label, MED, size, o.tc || WH, x + 16, y + h / 2 + size * 0.36, { tr: 0, name: "CHIP" }); var b = bnd(t);
  var p = rrPts(x, y, b[2] + 16, y + h, o.rad != null ? o.rad : h / 2);
  var f = fill(g, p, o.bg || "#0B0A0F", "CHIP-FUNDO", o.bop || 85); f.move(t, ElementPlacement.PLACEAFTER);
  if (o.stroke) stroke(g, p, o.stroke, 1.5, "CHIP-BORDA", o.sop || 50); return b[2] + 16;
}
// seleção estilo Figma com etiqueta
function anotar(g, l, t, r, b, label) {
  var A = MARCA.anotacao; stroke(g, rectPts(l, t, r, b), A, 2, "SELECAO");
  var c = [[l, t], [r, t], [l, b], [r, b]];
  for (var i = 0; i < 4; i++) { var q = rectPts(c[i][0] - 7, c[i][1] - 7, c[i][0] + 7, c[i][1] + 7); fill(g, q, "#FFFFFF", "ALCA"); stroke(g, q, A, 2, "ALCA-BORDA"); }
  if (label) { var tl = TT(g, label, MED, 17, "#00141A", l + 10, t - 20, { tr: 0, name: "ETIQUETA" }); var bb = bnd(tl); var f = fill(g, rectPts(l, t - 44, bb[2] + 10, t - 10), A, "ETIQUETA-FUNDO"); f.move(tl, ElementPlacement.PLACEAFTER); }
}
function solid(g, x, hex, name) { return fill(g, rectPts(x, 0, x + W, H), hex, name || "FUNDO"); }
function shade(g, x, t, b, op, blur) { var ly = fill(g, rectPts(x - 200, t, x + W + 200, b), "#000000", "ESCURECER"); ly.applyGaussianBlur(blur || 150); clip(ly, rectPts(x, 0, x + W, H)); ly.opacity = op; return ly; }
function gridLines(g, x, step, op) { var ly = newLayer(g, "GRID"), rs = []; for (var xx = x; xx <= x + W; xx += step) rs.push(rectPts(xx, 0, xx + 1, H)); for (var yy = 0; yy <= H; yy += step) rs.push(rectPts(x, yy, x + W, yy + 1)); multiSel(rs); doc.selection.fill(C("#FFFFFF")); doc.selection.deselect(); ly.opacity = op; return ly; }
function slideArea(x) { return rectPts(x, 0, x + W, H); }

// ---------- fundos prontos (direcao-de-arte.md §8) ----------
var FUNDO = {
  papel: function (g, x) { solid(g, x, MARCA.papel, "F-PAPEL"); pastel(g, slideArea(x), x + W * 0.9, H * 0.98, 420, 300, MARCA.brilho[0], 180, 20); pastel(g, slideArea(x), x + W * 0.1, H * 1.02, 380, 260, MARCA.anotacao, 180, 16); return false; },
  cor: function (g, x, hex) { solid(g, x, hex || MARCA.destaque, "F-COR"); gridLines(g, x, 90, 6); pastel(g, slideArea(x), x + W * 0.95, H * 0.05, 380, 300, MARCA.brilho[1] || "#FFFFFF", 200, 30); return true; },
  preto: function (g, x) { solid(g, x, MARCA.preto, "F-PRETO"); return true; },
  grid: function (g, x, hex) { solid(g, x, hex || "#0A0B14", "F-GRID"); pastel(g, slideArea(x), x + W * 0.5, H * 0.62, 620, 360, MARCA.destaque, 220, 40); gridLines(g, x, 60, 5); return true; },
  foto: function (g, x, path) { IMG(g, path, x, 0, x + W, H, { name: "F-FOTO" }); var v = solid(g, x, "#000000", "ESCURECER"); v.opacity = 55; shade(g, x, -400, 560, 80, 160); shade(g, x, 1000, 1700, 85, 170); return true; },
  quente: function (g, x) { solid(g, x, MARCA.papelQuente, "F-QUENTE"); pastel(g, slideArea(x), x + W * 0.85, H * 0.75, 360, 300, MARCA.destaque, 200, 12); return false; },
  brilho: function (g, x) { solid(g, x, "#060509", "F-BRILHO"); glow(g, slideArea(x), x + W / 2, H * 0.55, 480, 280, MARCA.brilho, 190, 45); return true; },
  fantasma: function (g, x, txt) { solid(g, x, MARCA.grafite, "F-FANTASMA"); TT(g, txt || "?", MED, 760, WH, x + W - M + 40, 1150, { tr: -80, op: 5, right: true, name: "FANTASMA" }); return true; }
};

// ---------- montar, prévia e exportação ----------
// cria um documento novo com N slides lado a lado (W*N × H, 72 dpi)
function novoCarrossel(nome, n) {
  for (var d = app.documents.length - 1; d >= 0; d--) if (app.documents[d].name == nome) app.documents[d].close(SaveOptions.DONOTSAVECHANGES); // só o rascunho do próprio job
  app.preferences.rulerUnits = Units.PIXELS; app.preferences.typeUnits = TypeUnits.PIXELS;
  doc = app.documents.add(W * n, H, 72, nome, NewDocumentMode.RGB, DocumentFill.WHITE); KF = 72 / doc.resolution;
  if (typeof GUIAS == "undefined" || GUIAS !== false) guiasCarrossel(n);
  return doc;
}
// guias do Photoshop em cada slide: margem de segurança (M) e centro, para o designer seguir diagramando (diagramacao.md §1)
function guiasCarrossel(n) {
  try {
    for (var i = 0; i < n; i++) { var x = i * W; doc.guides.add(Direction.VERTICAL, new UnitValue(x + M, "px")); doc.guides.add(Direction.VERTICAL, new UnitValue(x + W / 2, "px")); doc.guides.add(Direction.VERTICAL, new UnitValue(x + W - M, "px")); }
    doc.guides.add(Direction.HORIZONTAL, new UnitValue(M, "px")); doc.guides.add(Direction.HORIZONTAL, new UnitValue(H / 2, "px")); doc.guides.add(Direction.HORIZONTAL, new UnitValue(H - M, "px"));
  } catch (e) { log("AVISO guias: " + e.message); }
}
// roda S[i](g, x) para cada slide; S[i] devolve true se o fundo é escuro (define a cor da assinatura)
// Continuidade: se o job definir CONTINUO_FUNDO = function (g) {...} ela desenha ANTES dos slides, num grupo do documento inteiro
// (fundo/gradiente/foto panorâmica que atravessa as emendas; aí os slides não pintam fundo próprio).
// CONTINUO_FRENTE = function (g) {...} desenha DEPOIS, por cima (objetos, luz, faixas e pessoas sobre a emenda).
// ACABAMENTO = { grao: 8, cor: "#hex", corOp: 10 } aplica o acabamento no topo. Tudo em coordenadas do documento (x de 0 a W*N).
function montar(S, n) {
  var ok = 0;
  if (typeof CONTINUO_FUNDO == "function") { try { var gf = doc.layerSets.add(); gf.name = "Contínuo · fundo"; CONTINUO_FUNDO(gf); } catch (e) { log("ERRO contínuo fundo linha " + e.line + ": " + e.message); } }
  for (var i = 0; i < n; i++) {
    try { var g = doc.layerSets.add(); g.name = nomeSlide(i); var x0 = i * W; var dark = S[i](g, x0); chrome(g, x0, i, dark, n); ok++; }
    catch (e) { log("ERRO slide " + (i + 1) + " linha " + e.line + ": " + e.message); }
  }
  if (typeof CONTINUO_FRENTE == "function") { try { var gt = doc.layerSets.add(); gt.name = "Contínuo · frente"; CONTINUO_FRENTE(gt); } catch (e) { log("ERRO contínuo frente linha " + e.line + ": " + e.message); } }
  if (typeof ACABAMENTO == "object" && ACABAMENTO) { try { acabamento(ACABAMENTO); } catch (e) { log("ERRO acabamento: " + e.message); } }
  doc.selection.deselect();
  if (typeof CHECAR == "undefined" || CHECAR) { try { checar(n); } catch (e) { log("AVISO checagem não rodou: " + e.message); } }
  return ok;
}
function nomeSlide(i) { return "Slide " + (i < 9 ? "0" : "") + (i + 1); }
// refaz só alguns slides (números a partir de 1) no documento já aberto, sem remontar o resto.
// Se o documento não estiver aberto, monta tudo. Uso: refazer("Nome", S, N, [4]); previa(OUT + "previa.jpg");
function refazer(nome, S, n, lista) {
  var d = null; for (var k = 0; k < app.documents.length; k++) if (app.documents[k].name == nome) d = app.documents[k];
  if (!d) { log("refazer: documento " + nome + " não está aberto, montando tudo"); novoCarrossel(nome, n); return montar(S, n); }
  doc = d; app.activeDocument = doc; app.preferences.rulerUnits = Units.PIXELS; app.preferences.typeUnits = TypeUnits.PIXELS; KF = 72 / doc.resolution;
  try { var fb = new File(OUT + "blocos.txt"); if (fb.open("r")) { var pb = fb.read().split(","); fb.close(); for (k = 0; k < pb.length; k++) { var pq = pb[k].split(":"); if (pq.length == 2) { TIPO.reg[pq[0]] = Number(pq[1]); TIPO.nreg = Math.max(TIPO.nreg, Number(pq[1])); } } } } catch (e0) {}
  for (k = 0; k < lista.length; k++) {
    var i = lista[k] - 1, old = null; try { old = doc.layerSets.getByName(nomeSlide(i)); } catch (e) {}
    try {
      var g = doc.layerSets.add(); g.name = nomeSlide(i); if (old) { g.move(old, ElementPlacement.PLACEBEFORE); old.remove(); }
      var dark = S[i](g, i * W); chrome(g, i * W, i, dark, n); log("refeito slide " + (i + 1));
    } catch (e) { log("ERRO slide " + (i + 1) + " linha " + e.line + ": " + e.message); }
  }
  doc.selection.deselect();
  if (typeof CHECAR == "undefined" || CHECAR) { try { checar(n); } catch (e) { log("AVISO checagem não rodou: " + e.message); } }
}

// ---------- checagem automática (vai para checagem.txt; a crítica visual vem depois) ----------
// Ignora a assinatura (cabeçalho, paginação, rodapé). SANGRA só cala esta primeira checagem: o rigor.py mede a arte pronta e não olha o nome.
var CHK_IGNORA = /^(CABECALHO|PAG-|ROTULO-CANTO|RODAPE|ARRASTA|LOGO|SIMBOLO|FANTASMA|SANGRA|SOMBRA|BRILHO|GRID|F-|FUNDO|ESCURECER)/;
var FONTES_USADAS = {}, SANGRA_EMENDA = false;
var CHK_ROTULO = /^(CHIP|ETIQUETA|CREDITO|APOIO|LEGENDA|URL|COTA|REGUA|ROTULO)/;   // rótulos podem ser menores que o corpo
// profundidade (referencias/profundidade.md): conta os slides com pelo menos um recurso de espaço
// (SUJEITO na frente, LUZ, VIDRO, camada PROF…, texto grande translúcido). Menos da metade → aviso "carrossel plano".
function temProfundidade(set) {
  for (var i = 0; i < set.layers.length; i++) {
    var ly = set.layers[i], nm = ly.name || "";
    if (/^(SUJEITO|LUZ|VIDRO|PROF|SANGRA PROF|SOMBRA de contato)/i.test(nm)) return true;   // só a sombra da cena (sombraContato) conta como profundidade
    if (ly.typename == "LayerSet") { if (temProfundidade(ly)) return true; continue; }
    try { if (ly.kind == LayerKind.TEXT && ly.opacity < 100 && ly.textItem.size.as("px") >= TIPO.niveis()[2] * 0.9) return true; } catch (e) {}
  }
  return false;
}
function chkProfundidade(n, erros) {
  var doc = app.activeDocument, com = 0, sem = [];
  for (var i = 0; i < n; i++) {
    var g = null; try { g = doc.layerSets.getByName(nomeSlide(i)); } catch (e) {}
    if (g && temProfundidade(g)) com++; else sem.push(i + 1);
  }
  try { for (var k = 0; k < doc.layerSets.length; k++) if (/^Contínuo/.test(doc.layerSets[k].name) && temProfundidade(doc.layerSets[k])) { com = n; sem = []; } } catch (e) {}   // luz/objeto contínuo vale para todos
  if (n > 0 && com < Math.ceil(n / 2)) erros.push("profundidade: carrossel plano, só " + com + " de " + n + " slides com recurso de espaço (sem nenhum: " + sem.join(", ") + "). Use perspectiva, escala, sobreposição, opacidade/textura ou luz (profundidade.md)");
}

function checar(n) {
  var erros = [], avisos = [], i, k; FONTES_USADAS = {}; SANGRA_EMENDA = false; TAMS_USADOS = [];
  var marcaFontes = {}; var lst = REG.concat(MED, LEVE, FORTE, ITAL || [], MARCA.fonteSerif || [], MONO, MONOB, MARCA.fonteExtra || []); for (k = 0; k < lst.length; k++) marcaFontes[lst[k]] = 1;
  for (k = 0; k < FALLBACKS.length; k++) erros.push("fonte substituída: " + FALLBACKS[k]);
  for (k = 0; k < doc.layers.length; k++) { var top = doc.layers[k]; if (top.typename == "ArtLayer" && !top.isBackgroundLayer) avisos.push("camada solta fora dos grupos de slide: " + top.name); }
  for (i = 0; i < n; i++) {
    var g = null, x = i * W, tag = "slide " + (i + 1) + ": "; try { g = doc.layerSets.getByName(nomeSlide(i)); } catch (e) {}
    if (!g) { erros.push(tag + "grupo " + nomeSlide(i) + " não existe (o slide deu erro?)"); continue; }
    var st = { textos: 0, fontes: FONTES_USADAS, bordas: [], tams: TAMS_USADOS }, nt0 = TAMS_USADOS.length; chkGrupo(g, x, tag, false, st, erros, avisos, marcaFontes);
    chkHierarquia(TAMS_USADOS.slice(nt0), tag, avisos);
    chkAlinhamento(st.bordas, tag, erros, avisos);
    if (!st.textos) avisos.push(tag + "nenhuma camada de texto (texto dentro de imagem não é editável)");
  }
  chkTipografia(erros, avisos);
  chkProfundidade(n, erros);
  chkLayouts(n, avisos);
  // sinais de "cara de IA" (repertorio-visual.md): só avisos
  var nf = 0; for (k in FONTES_USADAS) nf++;
  if (nf == 1) avisos.push("um peso de fonte só no carrossel inteiro: misture leve e forte na mesma frase (repertório §1)");
  var temCont = false, temAcab = false; for (k = 0; k < doc.layerSets.length; k++) { if (/^Contínuo/.test(doc.layerSets[k].name)) temCont = true; if (doc.layerSets[k].name == "ACABAMENTO") temAcab = true; }
  if (!temCont && !SANGRA_EMENDA && n > 1) avisos.push("nada atravessa as emendas: considere continuidade em 1 ou 2 emendas (aba, imagem, texto ou retângulo cortado; repertório §5)");
  if (!temAcab) avisos.push("sem ACABAMENTO (grão e cor de unificação): o carrossel tende a parecer vetor limpo de IA (repertório §3)");
  var f = new File(OUT + "checagem.txt"); f.encoding = "UTF-8"; f.lineFeed = "Unix"; f.open("w");
  f.writeln("Checagem automática: " + erros.length + " erro(s), " + avisos.length + " aviso(s)");
  for (k = 0; k < erros.length; k++) f.writeln("ERRO  " + erros[k]);
  for (k = 0; k < avisos.length; k++) f.writeln("aviso " + avisos[k]);
  f.close(); log("checagem: " + erros.length + " erro(s), " + avisos.length + " aviso(s) → checagem.txt");
  return erros.length;
}
// ---------- tipografia (referencias/tipografia.md: regras irrefutáveis) ----------
// escala: tamanhos fora da escala, escala aleatória (níveis demais) e níveis vizinhos parecidos demais.
// entrelinha: blocos do TIPO.bloco fora da faixa do tamanho (abaixo = ERRO, linhas coladas; acima = aviso, bloco solto).
var TAMS_USADOS = [];
function chkTipografia(erros, avisos) {
  var k, j, niv = TIPO.niveis(), fora = {}, grupos = [];
  if (!TIPO.info.base) avisos.push("tipografia: escala sem base e razão. Use TIPO.escala({ base, razao }) no começo do job (tipografia.md §2)");
  for (k = 0; k < TAMS_USADOS.length; k++) {
    var t = TAMS_USADOS[k], perto = false;
    for (j = 0; j < niv.length; j++) if (Math.abs(t.sz - niv[j]) <= Math.max(2, niv[j] * 0.03)) perto = true;
    if (!perto && !/^ESCALA/.test(t.nm)) fora[t.sz] = (fora[t.sz] ? fora[t.sz] + ", " : "") + "\"" + t.nm.substr(0, 24) + "\"";
    var achou = false; for (j = 0; j < grupos.length; j++) if (Math.abs(grupos[j] - t.sz) <= Math.max(2, t.sz * 0.03)) achou = true;
    if (!achou && !/^ESCALA/.test(t.nm)) grupos.push(t.sz);   // tamanho fora da escala de propósito não conta como nível
  }
  for (k in fora) avisos.push("tipografia: " + k + " px fora da escala em " + fora[k] + " (use um nível da escala ou nomeie a camada ESCALA… se for de propósito)");
  grupos.sort(function (a, b) { return b - a; });
  if (grupos.length > 7) erros.push("tipografia: " + grupos.length + " tamanhos de texto diferentes (" + grupos.join(", ") + " px): escala aleatória. Reduza aos níveis da escala (tipografia.md §2)");
  for (k = 0; k < grupos.length - 1; k++) if (grupos[k] >= 28 && grupos[k] < grupos[k + 1] * 1.15) avisos.push("tipografia: " + grupos[k] + " e " + grupos[k + 1] + " px quase iguais (menos de 15 %): parece acidente, junte num nível ou separe de verdade");
  var vistos = {};
  for (k = 0; k < TIPO.blocos.length; k++) {
    var bl = TIPO.blocos[k], fx = TIPO.faixaEnt(bl.sz), chave = bl.txt + bl.sz; if (vistos[chave]) continue; vistos[chave] = 1;
    var tag = "slide " + (Math.floor(bl.x / W) + 1) + ": ", pc = Math.round(bl.fator * 100);
    if (bl.fator < fx[0] - 0.005) erros.push(tag + "entrelinha " + pc + " % em \"" + bl.txt + "\" (" + bl.sz + " px): linhas coladas, mínimo " + Math.round(fx[0] * 100) + " % (tipografia.md §3)");
    else if (bl.fator > fx[1] + 0.005) avisos.push(tag + "entrelinha " + pc + " % em \"" + bl.txt + "\" (" + bl.sz + " px): bloco solto, máximo " + Math.round(fx[1] * 100) + " %");
  }
}
// bordas de texto QUASE alinhadas (1,5 a 14 px de diferença) são erro de alinhamento, não intenção.
// Com título (>= 60 px) envolvido vira ERRO; entre textos menores, aviso. Correção: alinharEsq([...], x) no job.
function chkAlinhamento(bs, tag, erros, avisos) {
  for (var a = 0; a < bs.length; a++) for (var c = a + 1; c < bs.length; c++) {
    var lados = [["esquerda", bs[a].l, bs[c].l], ["direita", bs[a].r, bs[c].r]];
    for (var q = 0; q < 2; q++) {
      if (q == 1 && !(bs[a].dir && bs[c].dir)) continue;
      if (q == 0 && bs[a].dir && bs[c].dir) continue;   // em texto alinhado à direita a borda esquerda é irregular por natureza   // borda direita só conta em texto alinhado à direita (em texto à esquerda ela é irregular por natureza)
      var d = Math.abs(lados[q][1] - lados[q][2]); if (d <= 1.5 || d > 14) continue;
      var m = tag + "borda " + lados[q][0] + " quase alinhada (" + Math.round(d) + " px): \"" + bs[a].nm + "\" × \"" + bs[c].nm + "\" — alinhe pela tinta (alinharEsq / alinharTinta)";
      if (Math.max(bs[a].sz, bs[c].sz) >= 60) erros.push(m); else avisos.push(m);
    }
  }
}
// sombra projetada nativa (estilo de camada) é proibida na skill
function temSombraProjetada(ly) {
  try {
    var r = new ActionReference(); r.putIdentifier(cTID("Lyr "), ly.id); var d = executeActionGet(r);
    if (!d.hasKey(sTID("layerEffects"))) return false; var fx = d.getObjectValue(sTID("layerEffects"));
    if (fx.hasKey(sTID("dropShadow")) && fx.getObjectValue(sTID("dropShadow")).getBoolean(sTID("enabled"))) return true;
    if (fx.hasKey(sTID("dropShadowMulti"))) { var l = fx.getList(sTID("dropShadowMulti")); for (var i = 0; i < l.count; i++) if (l.getObjectValue(i).getBoolean(sTID("enabled"))) return true; }
  } catch (e) {}
  return false;
}
function chkGrupo(g, x, tag, emObj, st, erros, avisos, mf) {
  for (var k = 0; k < g.layers.length; k++) {
    var ly = g.layers[k], nm = ly.name, ign = CHK_IGNORA.test(nm);
    if (/^(Camada|Layer|Grupo|Group)( \d+)?$/.test(nm)) avisos.push(tag + "camada sem nome (" + nm + ")");
    if (ly.typename == "LayerSet") { if (!ign) chkGrupo(ly, x, tag, emObj || /^OBJ /.test(nm), st, erros, avisos, mf); continue; }
    if (!ly.visible) continue;
    // cabeçalho, rodapé, paginação e rótulos de canto: a tinta não passa das guias de margem
    if (/^(CABECALHO|PAG-|ROTULO-CANTO|RODAPE|ARRASTA|LOGO|SIMBOLO)/.test(nm)) { try { var bt = bndTinta(ly), fg = 2;
      if (bt[0] < x + M - fg || bt[2] > x + W - M + fg || bt[1] < M - fg || bt[3] > H - M + fg) erros.push(tag + "\"" + nm + "\" passa da guia de margem (" + M + " px): cabeçalho, rodapé e rótulos de canto encostam na guia, nunca para fora (encostarMargem)"); } catch (e) {} }
    if (temSombraProjetada(ly)) erros.push(tag + "sombra projetada (efeito do Photoshop) em \"" + nm + "\": é proibida, tire o efeito");
    if (ly.kind != LayerKind.TEXT && /sombra|shadow/i.test(nm) && !/^SOMBRA (de )?contato|^SOMBRA ambiente/i.test(nm)) erros.push(tag + "sombra falsa em \"" + nm + "\": camada de sombra embaixo de objeto flutuando é sombra projetada feita à mão. Tire, ou use sombraContato se o objeto está apoiado (diagramacao.md §8)");
    var b = bndVis(ly); if (b[2] - b[0] <= 0) continue;
    if (/^SANGRA/.test(nm) && (b[0] < x - 1 || b[2] > x + W + 1)) SANGRA_EMENDA = true;
    if (ly.kind == LayerKind.TEXT) {
      st.textos++; if (ign) continue;
      var ti = ly.textItem; try { st.fontes[ti.font] = 1; } catch (e) {}
      var sz = Math.round(ti.size.as("px") / KF), txt = ti.contents, caps = txt === txt.toUpperCase() && /[A-ZÀ-Ý]/.test(txt);
      if (st.tams && !emObj && !CHK_ROTULO.test(nm)) st.tams.push({ sz: sz, nm: nm });
      if (st.bordas && !emObj && !CHK_ROTULO.test(nm)) { var bt = bndTinta(ly), jr = false; try { jr = ly.textItem.justification == Justification.RIGHT; } catch (e) {} st.bordas.push({ nm: nm, l: bt[0], r: bt[2], sz: sz, dir: jr }); }
      try { if (!mf[ti.font]) avisos.push(tag + "fonte fora do perfil da marca: " + ti.font + " em \"" + nm + "\""); } catch (e) {}
      var rotulo = emObj || CHK_ROTULO.test(nm) || (caps && sz >= 16);
      if (!rotulo && sz < 20) erros.push(tag + "texto pequeno demais para o celular (" + sz + " px): \"" + nm + "\"");
      else if (!rotulo && sz < 28) avisos.push(tag + "abaixo do corpo mínimo de 28 px (" + sz + " px), ok só se for rótulo ou legenda: \"" + nm + "\"");
      var folga = 4 + sz * 0.12;   // número gigante costuma ter recuo ótico
      var pend = /^[“"‘«]/.test(txt) ? sz * 0.45 : 0;   // aspa de abertura pendurada
      if (b[0] < x + M - folga - pend || b[2] > x + W - M + folga || b[1] < M - folga || b[3] > H - M + folga) erros.push(tag + "texto fora da margem de " + M + " px: \"" + nm + "\"");
    } else if (!ign && (b[0] < x - 1 || b[2] > x + W + 1)) erros.push(tag + "\"" + nm + "\" invade o slide vizinho (use clip(ly, slideArea(x)) ou nomeie SANGRA se for de propósito)");
  }
}

// ---------- story 9:16 para divulgar o post ----------
// Copia o grupo do slide (editável) para um documento 1080×1920. o: {fundo, escala (0.86), topo ("NOVO POST"), base (@)}
function story(slide, arquivo, o) {
  o = o || {}; var src = doc, nome = "Story " + src.name, i = slide - 1, SW = 1080, SH = 1920;
  for (var d = app.documents.length - 1; d >= 0; d--) if (app.documents[d].name == nome) app.documents[d].close(SaveOptions.DONOTSAVECHANGES);
  var sd = app.documents.add(SW, SH, 72, nome, NewDocumentMode.RGB, DocumentFill.WHITE); doc = sd;
  var gb = sd.layerSets.add(); gb.name = "Fundo story"; var esc = o.fundo || MARCA.preto; fill(gb, rectPts(0, 0, SW, SH), esc, "FUNDO");
  // leva junto o fundo e a frente contínuos (e o acabamento), recortados no slide por máscara do grupo
  // (grupo não entra "dentro" de outro grupo pelo DOM: usa uma camada-âncora e insere de cima pra baixo)
  var post = sd.layerSets.add(); post.name = "Post"; var ancora = post.artLayers.add(); ancora.name = "ancora";
  var nomes = ["ACABAMENTO", "Contínuo · frente", nomeSlide(i), "Contínuo · fundo"];
  for (var q = 0; q < nomes.length; q++) {
    var gq = null; try { gq = src.layerSets.getByName(nomes[q]); } catch (e) {}
    if (!gq) continue; app.activeDocument = src; var dq = gq.duplicate(sd, ElementPlacement.PLACEATBEGINNING); app.activeDocument = sd; doc = sd; dq.move(ancora, ElementPlacement.PLACEBEFORE);
  }
  app.activeDocument = sd; doc = sd; ancora.remove(); var dup = post;
  // ao duplicar entre documentos de tamanhos diferentes o Photoshop centraliza: mede o deslocamento real pelo grupo do slide
  var sb = bnd(src.layerSets.getByName(nomeSlide(i))), db = bnd(post.layerSets.getByName(nomeSlide(i)));
  dup.translate(sb[0] - db[0] - i * W, sb[1] - db[1]); clip(dup, rectPts(0, 0, W, H));
  // escala em volta do centro do slide com ponto fixo (os limites do grupo ignoram a máscara, então nada de medir)
  var k = (o.escala || 0.86) * 100; doc.activeLayer = dup;
  var td = new ActionDescriptor(), tr = new ActionReference(); tr.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt")); td.putReference(cTID("null"), tr);
  td.putEnumerated(cTID("FTcs"), cTID("QCSt"), sTID("QCSIndependent"));
  var pc = new ActionDescriptor(); pc.putUnitDouble(cTID("Hrzn"), cTID("#Pxl"), W / 2); pc.putUnitDouble(cTID("Vrtc"), cTID("#Pxl"), H / 2); td.putObject(cTID("Pstn"), cTID("Pnt "), pc);
  td.putUnitDouble(cTID("Wdth"), cTID("#Prc"), k); td.putUnitDouble(cTID("Hght"), cTID("#Prc"), k); td.putEnumerated(cTID("Intr"), cTID("Intp"), cTID("Bcbc"));
  executeAction(cTID("Trnf"), td, DialogModes.NO);
  var cy = SH / 2 + 20; dup.translate(SW / 2 - W / 2, cy - H / 2);
  var pw = W * k / 100, ph = H * k / 100, b = [SW / 2 - pw / 2, cy - ph / 2, SW / 2 + pw / 2, cy + ph / 2];
  var claro = esc.replace("#", "").toUpperCase() > "999999", c = claro ? MARCA.tinta : WH, gt = sd.layerSets.add(); gt.name = "Textos story";
  TT(gt, (o.topo || "NOVO POST"), MED, 26, c, SW / 2, b[1] - 70, { center: true, tr: 200 });
  TT(gt, (o.base || MARCA.handle), REG, 30, c, SW / 2, b[3] + 120, { center: true, tr: 0, op: 70 });
  if (arquivo) { var po = new PNGSaveOptions(); sd.saveAs(new File(arquivo), po, true, Extension.LOWERCASE); }
  app.activeDocument = src; doc = src; log("story do slide " + slide + (arquivo ? " → " + arquivo : "") + " (documento \"" + nome + "\" aberto para ajuste)");
}

function previa(arquivo) {
  var pv = doc.duplicate("previa", true); pv.resizeImage(new UnitValue(doc.width.as("px") / 2, "px"), new UnitValue(H / 2, "px"), 72, ResampleMethod.BICUBIC);
  var jo = new JPEGSaveOptions(); jo.quality = 9; pv.saveAs(new File(arquivo), jo, true, Extension.LOWERCASE); pv.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = doc;
  try { medidas(new File(arquivo).parent.absoluteURI + "/"); } catch (e) { log("ERRO medidas linha " + e.line + ": " + e.message); }
}
// grava textos.json (posição, tamanho e cor REAIS de todo texto visível, com qualquer nome) e fundo.jpg (a arte sem os textos) para o rigor.py
function medidas(pasta) {
  var v = [], n = Math.round(doc.width.as("px") / W), i, o = [], esc = {}, jo = new JPEGSaveOptions(), pv, f;
  function js(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\x00-\x1f]/g, " ") + '"'; }
  function anda(c, op, obj) { for (var k = 0; k < c.layers.length; k++) { var l = c.layers[k]; if (!l.visible) continue;
    if (l.typename == "LayerSet") anda(l, op * l.opacity / 100, obj || /^OBJ ·/.test(l.name)); else if (l.kind == LayerKind.TEXT) v.push([l, op * l.opacity / 100, obj]); } }
  function fator(l) { try { var r = new ActionReference(); r.putIdentifier(cTID("Lyr "), l.id); var t = executeActionGet(r).getObjectValue(sTID("textKey")); if (!t.hasKey(sTID("transform"))) return 1;
    t = t.getObjectValue(sTID("transform")); var a = t.getDouble(sTID("yx")), b = t.getDouble(sTID("yy")); return Math.sqrt(a * a + b * b) || 1; } catch (e) { return 1; } }
  function alturaTxt(l) { try { var s = l.textItem.contents, g = l.parent, a = doc.activeLayer; return TIPO.alturaLetra(g.artLayers ? g : doc, l.textItem.font, l.textItem.size.as("px") / KF * fator(l), s === s.toUpperCase()); } catch (e) { return l.textItem.size.as("px") / KF * 0.5; } }
  anda(doc, 100, false);
  var rb = []; for (i in TIPO.reg) rb.push(i + ":" + TIPO.reg[i]); f = new File(pasta + "blocos.txt"); f.open("w"); f.write(rb.join(",")); f.close();   // o refazer() lê de volta
  for (i = 0; i < v.length; i++) { var l = v[i][0], b = bndTinta(l), c = l.textItem.color.rgb; if (b[2] - b[0] <= 0) continue;
    o.push('{"txt":' + js(l.textItem.contents) + ',"nome":' + js(l.name) + ',"l":' + Math.round(b[0]) + ',"t":' + Math.round(b[1]) + ',"r":' + Math.round(b[2]) + ',"b":' + Math.round(b[3]) + ',"sz":' + Math.round(l.textItem.size.as("px") / KF * fator(l)) + ',"op":' + Math.round(v[i][1]) + ',"y":' + Math.round(l.textItem.position[1].as("px")) + ',"xh":' + Math.round(alturaTxt(l)) + ',"bl":' + (TIPO.reg[l.id] || 0) + ',"obj":' + (v[i][2] ? "true" : "false") + ',"cor":[' + Math.round(c.red) + "," + Math.round(c.green) + "," + Math.round(c.blue) + "]}"); }
  var nv = [], nm = ["numero", "titulo", "sub", "corpo", "apoio", "legenda"]; for (i = 0; i < nm.length; i++) nv.push('"' + nm[i] + '":' + TIPO.tam(nm[i]));
  f = new File(pasta + "textos.json"); f.encoding = "UTF-8"; f.open("w"); f.write('{"n":' + n + ',"niveis":{' + nv.join(",") + '},"textos":[' + o.join(",\n") + "]}"); f.close();
  for (i = 0; i < v.length; i++) v[i][0].visible = false;
  try { pv = doc.duplicate("fundo", true); pv.resizeImage(new UnitValue(doc.width.as("px") / 2, "px"), new UnitValue(H / 2, "px"), 72, ResampleMethod.BICUBIC);
    jo.quality = 9; pv.saveAs(new File(pasta + "fundo.jpg"), jo, true, Extension.LOWERCASE); pv.close(SaveOptions.DONOTSAVECHANGES); } finally { app.activeDocument = doc; for (i = 0; i < v.length; i++) v[i][0].visible = true; }
}
// exporta cada slide como PNG 1080×1350 (só quando o usuário pedir)
function exportar(pasta, prefixo, n) {
  new Folder(pasta).create();
  for (var i = 0; i < n; i++) {
    var d = doc.duplicate("exp", true); d.crop([new UnitValue(i * W, "px"), new UnitValue(0, "px"), new UnitValue((i + 1) * W, "px"), new UnitValue(H, "px")]);
    var o = new PNGSaveOptions(); d.saveAs(new File(pasta + "/" + prefixo + "_" + (i < 9 ? "0" : "") + (i + 1) + ".png"), o, true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES);
  }
  app.activeDocument = doc;
}

// ---------- layouts (referencias/layouts.md): esqueletos, grid 6 x 6 e grades ----------
var LAYOUTS_USADOS = {};
function zona(l, t, r, b) { return { l: l, t: t, r: r, b: b, w: r - l, h: b - t, cx: (l + r) / 2, cy: (t + b) / 2 }; }
// bloco do grid 6 x 6 do slide inteiro (coluna e linha de 1 a 6): celula(x, 3, 2, 3, 3)
function celula(x, col, lin, cols, lins) { var cw = W / 6, ch = H / 6; return zona(x + (col - 1) * cw, (lin - 1) * ch, x + (col - 1 + (cols || 1)) * cw, (lin - 1 + (lins || 1)) * ch); }
// zonas de cada esqueleto, dentro da margem; y de 192 a 1158 deixa livre o cabeçalho e o rodapé
function LAYOUT(x, nome) {
  var L = x + M, R = x + W - M, T = 192, B = H - 192, z = null;
  switch (nome) {
    case "titulo-img": z = { sub: zona(L, T, R, 240), titulo: zona(L, 264, R, 504), img: zona(L, 552, R, B) }; break;
    case "img-titulo": z = { img: zona(L, T, R, 798), sub: zona(L, 846, R, 894), titulo: zona(L, 918, R, B) }; break;
    case "manchete": z = { titulo: zona(L, T, R, 480), img: zona(L, 528, R, B) }; break;
    case "info-img": z = { info: zona(L, T, R, 480), img: zona(L, 528, R, B) }; break;
    case "coluna-dir": z = { sub: zona(L, T, x + 516, 360), info: zona(L, 408, x + 516, B), img: zona(x + 564, T, R, B) }; break;
    case "coluna-esq": z = { img: zona(L, T, x + 516, B), sub: zona(x + 564, T, R, 360), info: zona(x + 564, 408, R, B) }; break;
    case "quina-dir": z = { sub: zona(L, T, x + 516, 312), info: zona(L, 360, x + 516, 720), img: zona(x + 564, T, R, 720), info2: zona(L, 768, R, B) }; break;
    case "quina-esq": z = { img: zona(L, T, x + 516, 720), sub: zona(x + 564, T, R, 312), info: zona(x + 564, 360, R, 720), info2: zona(L, 768, R, B) }; break;
    case "calmo": z = { img: celula(x, 3, 2, 3, 3), titulo: zona(L, 600, R, 816), info: zona(x + 360, 948, x + 900, B) }; break;
    case "equilibrio": z = { fundo: celula(x, 1, 1, 6, 3), img: celula(x, 3, 3, 3, 3), titulo: zona(L, 780, x + 624, B) }; break;
    case "energia": z = { fundo: celula(x, 1, 1, 6, 3), fundo2: celula(x, 1, 4, 6, 3), img: celula(x, 2, 2, 3, 3), titulo: zona(x + 480, 828, R, B) }; break;
  }
  if (!z) throw new Error("LAYOUT desconhecido: " + nome + " (ver layouts.md)");
  LAYOUTS_USADOS[Math.floor(x / W)] = nome; return z;
}
// grades de repetição: devolve a lista de células na ordem de leitura. o: { gap: 24, area: {l,t,r,b} }
var GRADES = {   // [coluna, linha, largura, altura] em doze avos da área
  "variavel": [[0, 0, 8, 5], [8, 0, 4, 5], [0, 5, 6, 4], [6, 5, 6, 4], [0, 9, 4, 3], [4, 9, 8, 3]],
  "equilibrado": [[0, 0, 6, 12], [6, 0, 6, 5], [6, 5, 6, 7]],
  "assimetrico": [[0, 0, 6, 9], [6, 0, 6, 5], [6, 5, 3, 7], [9, 5, 3, 7], [0, 9, 6, 3]],
  "editorial": [[0, 0, 7, 9], [7, 0, 5, 3], [7, 3, 5, 3], [7, 6, 5, 6], [0, 9, 7, 3]],
  "criativo": [[0, 0, 8, 5], [8, 0, 4, 8], [0, 5, 3, 7], [3, 5, 5, 3], [3, 8, 9, 4]]
};
function GRADE(x, nome, o) {
  o = o || {}; var a = o.area || zona(x + M, 192, x + W - M, H - 192), gap = o.gap == null ? 24 : o.gap, c = GRADES[nome], i, j, out = [];
  var m = /^(colunas|linhas|modular)-([1-4])$/.exec(nome);
  if (m) { var nc = m[1] == "linhas" ? 1 : +m[2], nl = m[1] == "colunas" ? 1 : +m[2]; c = []; for (j = 0; j < nl; j++) for (i = 0; i < nc; i++) c.push([i * 12 / nc, j * 12 / nl, 12 / nc, 12 / nl]); }
  if (!c) throw new Error("GRADE desconhecida: " + nome + " (ver layouts.md)");
  var uw = (a.r - a.l + gap) / 12, uh = (a.b - a.t + gap) / 12;
  for (i = 0; i < c.length; i++) out.push(zona(Math.round(a.l + c[i][0] * uw), Math.round(a.t + c[i][1] * uh), Math.round(a.l + (c[i][0] + c[i][2]) * uw - gap), Math.round(a.t + (c[i][1] + c[i][3]) * uh - gap)));
  if (!o.area) LAYOUTS_USADOS[Math.floor(x / W)] = nome;   // grade dentro de uma zona não troca o esqueleto do slide
  return out;
}
// razão de contraste entre duas cores (1 a 21): 4,5 ou mais em texto corrido, 3 ou mais em título grande (diagramacao.md §10)
function contraste(a, b) {
  function lum(h) { h = h.replace("#", ""); var v = [], i; for (i = 0; i < 3; i++) { var c = parseInt(h.substr(i * 2, 2), 16) / 255; v.push(c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)); } return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  var x = lum(a), y = lum(b); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100;
}
function chkLayouts(n, avisos) {
  var i, k, cont = {};
  for (i = 0; i < n; i++) {
    var a = LAYOUTS_USADOS[i]; if (!a) continue; cont[a] = (cont[a] || 0) + 1;
    if (i && LAYOUTS_USADOS[i - 1] == a) avisos.push("layout: slides " + i + " e " + (i + 1) + " com o mesmo esqueleto (" + a + "): troque um (layouts.md §4)");
  }
  if (n >= 5) for (k in cont) if (cont[k] > n / 2) avisos.push("layout: " + k + " em " + cont[k] + " de " + n + " slides: varie o esqueleto (layouts.md §4)");
}
// hierarquia: com 3 ou mais textos, o maior precisa ter pelo menos 1,6x o corpo (tipografia.md §1)
function chkHierarquia(tams, tag, avisos) {
  if (tams.length < 3 || !TIPO.info.base) return; var mx = 0; for (var i = 0; i < tams.length; i++) mx = Math.max(mx, tams[i].sz);
  if (mx < TIPO.info.base * 1.6) avisos.push(tag + "sem hierarquia clara: o maior texto tem " + Math.round(mx) + " px, menos de 1,6x o corpo (tipografia.md §1)");
}

// objetos nativos e escala tipográfica (OBJ.*, TIPO.*, traco)
$.evalFile(new File(SKILL + "/scripts/lib_objetos.jsx"));
// gradiente editável, estilos de camada, continuidade, acabamento e mockups do repertório (gradiente, estiloTexto, acabamento, luz, blob, faixa, ...)
$.evalFile(new File(SKILL + "/scripts/lib_acabamento.jsx"));
