// lib_acabamento.jsx — gradiente editável, estilos de camada, continuidade, acabamento e mockups do repertório
// (carregado sozinho pelo lib_carrossel.jsx). Ver referencias/repertorio-visual.md.
//
// gradiente(g, pts, paradas, o)    camada de preenchimento de gradiente EDITÁVEL (linear/radial), recortada por máscara
// estiloTexto(ly, o)               estilos de camada editáveis: gradiente, brilho interno, brilho externo (neon), contorno (sombra projetada é proibida)
// acabamento(o)                    grupo ACABAMENTO no topo: grão + cor de unificação (o "filtro" que junta o carrossel)
// luz, blob, faixa                 elementos que atravessam emendas (use em CONTINUO_FRENTE / CONTINUO_FUNDO)
// vidro, cantos, preco             recursos de diagramação vistos nas referências
// recorteSujeito, sujeitoNaFrente  pessoa/objeto na frente do texto (profundidade)
// OBJ.selo, OBJ.cardMordida, OBJ.pasta, OBJ.caderno, OBJ.cardSocial, OBJ.marcasGuia
//
// paradas = [["#hex", posição 0–100, opacidade 0–100 (opcional)], ...]

function corDesc(hex) { var c = C(hex), d = new ActionDescriptor(); d.putDouble(cTID("Rd  "), c.rgb.red); d.putDouble(cTID("Grn "), c.rgb.green); d.putDouble(cTID("Bl  "), c.rgb.blue); return d; }
function gradDesc(paradas) {
  var gd = new ActionDescriptor(), cl = new ActionList(), tl = new ActionList();
  gd.putString(cTID("Nm  "), "Custom"); gd.putEnumerated(cTID("GrdF"), cTID("GrdF"), cTID("CstS")); gd.putDouble(cTID("Intr"), 4096);
  for (var i = 0; i < paradas.length; i++) {
    var p = paradas[i], pos = Math.round((p[1] == null ? i / Math.max(1, paradas.length - 1) * 100 : p[1]) * 40.96);
    var cd = new ActionDescriptor(); cd.putObject(cTID("Clr "), cTID("RGBC"), corDesc(p[0])); cd.putEnumerated(cTID("Type"), cTID("Clry"), cTID("UsrS"));
    cd.putInteger(cTID("Lctn"), pos); cd.putInteger(cTID("Mdpn"), 50); cl.putObject(cTID("Clrt"), cd);
    var td = new ActionDescriptor(); td.putUnitDouble(cTID("Opct"), cTID("#Prc"), p[2] == null ? 100 : p[2]); td.putInteger(cTID("Lctn"), pos); td.putInteger(cTID("Mdpn"), 50); tl.putObject(cTID("TrnS"), td);
  }
  gd.putList(cTID("Clrs"), cl); gd.putList(cTID("Trns"), tl); return gd;
}
// camada de gradiente editável (duplo clique no PS muda as cores). pts = área (vira máscara) ou null = documento inteiro
// o: {ang (90 = de baixo pra cima), tipo: "linear"|"radial", escala (%), ofx, ofy (deslocamento do centro, %), op, modo (BlendMode), name}
function gradiente(g, pts, paradas, o) {
  o = o || {}; app.activeDocument = doc; doc.activeLayer = g.layers.length ? g.layers[0] : g;
  if (pts) sel(pts); else doc.selection.deselect();
  var d = new ActionDescriptor(), r = new ActionReference(); r.putClass(sTID("contentLayer")); d.putReference(cTID("null"), r);
  var cl = new ActionDescriptor(), gl = new ActionDescriptor();
  gl.putUnitDouble(cTID("Angl"), cTID("#Ang"), o.ang == null ? 90 : o.ang);
  gl.putEnumerated(cTID("Type"), cTID("GrdT"), o.tipo == "radial" ? cTID("Rdl ") : cTID("Lnr "));
  if (o.escala) gl.putUnitDouble(cTID("Scl "), cTID("#Prc"), o.escala);
  if (o.ofx != null || o.ofy != null) { var of = new ActionDescriptor(); of.putUnitDouble(cTID("Hrzn"), cTID("#Prc"), o.ofx || 0); of.putUnitDouble(cTID("Vrtc"), cTID("#Prc"), o.ofy || 0); gl.putObject(cTID("Ofst"), cTID("Pnt "), of); }
  gl.putObject(cTID("Grad"), cTID("Grdn"), gradDesc(paradas));
  cl.putObject(cTID("Type"), sTID("gradientLayer"), gl); d.putObject(cTID("Usng"), sTID("contentLayer"), cl);
  executeAction(cTID("Mk  "), d, DialogModes.NO);
  var ly = doc.activeLayer; doc.selection.deselect(); try { ly.move(g, ElementPlacement.INSIDE); } catch (e) {}
  ly.name = o.name || "GRADIENTE"; if (o.op != null) ly.opacity = o.op; if (o.modo) ly.blendMode = o.modo; return ly;
}

// estilos de camada editáveis (NUNCA sombra projetada). o: {gradiente:{paradas, ang, modo}, brilhoInterno:{cor, op, tam, modo},
//   brilhoExterno:{cor, op, tam} (neon), contorno:{cor, tam, op}}
function estiloTexto(ly, o) {
  o = o || {}; doc.activeLayer = ly;
  var d = new ActionDescriptor(), r = new ActionReference(); r.putProperty(cTID("Prpr"), cTID("Lefx")); r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt")); d.putReference(cTID("null"), r);
  var fx = new ActionDescriptor(); fx.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
  function modo(m, pad) { return cTID({ normal: "Nrml", multiplicar: "Mltp", tela: "Scrn", sobrepor: "Ovrl", luzSuave: "SftL", cor: "Clr " }[m || pad]); }
  if (o.gradiente) {
    var go = new ActionDescriptor(); go.putBoolean(cTID("enab"), true); go.putEnumerated(cTID("Md  "), cTID("BlnM"), modo(o.gradiente.modo, "normal"));
    go.putUnitDouble(cTID("Opct"), cTID("#Prc"), o.gradiente.op || 100); go.putObject(cTID("Grad"), cTID("Grdn"), gradDesc(o.gradiente.paradas));
    go.putUnitDouble(cTID("Angl"), cTID("#Ang"), o.gradiente.ang == null ? 90 : o.gradiente.ang); go.putEnumerated(cTID("Type"), cTID("GrdT"), cTID("Lnr "));
    go.putBoolean(cTID("Rvrs"), false); go.putBoolean(cTID("Algn"), true); go.putUnitDouble(cTID("Scl "), cTID("#Prc"), 100);
    fx.putObject(cTID("GrFl"), cTID("GrFl"), go);
  }
  if (o.brilhoInterno) {
    var bi = o.brilhoInterno, ig = new ActionDescriptor(); ig.putBoolean(cTID("enab"), true); ig.putEnumerated(cTID("Md  "), cTID("BlnM"), modo(bi.modo, "sobrepor"));
    ig.putObject(cTID("Clr "), cTID("RGBC"), corDesc(bi.cor || "#FFFFFF")); ig.putUnitDouble(cTID("Opct"), cTID("#Prc"), bi.op || 48);
    ig.putEnumerated(cTID("GlwT"), cTID("BETE"), cTID("SfBL")); ig.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0); ig.putUnitDouble(cTID("blur"), cTID("#Pxl"), bi.tam || 4);
    ig.putUnitDouble(cTID("ShdN"), cTID("#Prc"), 0); ig.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0); ig.putBoolean(cTID("AntA"), false); ig.putEnumerated(cTID("glwS"), cTID("IGSr"), cTID("SrcE"));
    fx.putObject(cTID("IrGl"), cTID("IrGl"), ig);
  }
  // SOMBRA PROJETADA (efeito nativo do Photoshop) é PROIBIDA na skill: feia e fora de moda. o.sombra é ignorado.
  if (o.sombra) log("AVISO sombra projetada é proibida (regra da skill): ignorada em " + ly.name);
  if (o.brilhoExterno) {
    var be = o.brilhoExterno, og = new ActionDescriptor(); og.putBoolean(cTID("enab"), true); og.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Scrn"));
    og.putObject(cTID("Clr "), cTID("RGBC"), corDesc(be.cor || "#FFFFFF")); og.putUnitDouble(cTID("Opct"), cTID("#Prc"), be.op || 80);
    og.putEnumerated(cTID("GlwT"), cTID("BETE"), cTID("SfBL")); og.putUnitDouble(cTID("Ckmt"), cTID("#Pxl"), 0); og.putUnitDouble(cTID("blur"), cTID("#Pxl"), be.tam || 16);
    og.putUnitDouble(cTID("ShdN"), cTID("#Prc"), 0); og.putUnitDouble(cTID("Nose"), cTID("#Prc"), 0); og.putBoolean(cTID("AntA"), false); og.putUnitDouble(cTID("Inpr"), cTID("#Prc"), 50);
    fx.putObject(cTID("OrGl"), cTID("OrGl"), og);
  }
  if (o.contorno) {
    var ct = o.contorno, fr = new ActionDescriptor(); fr.putBoolean(cTID("enab"), true); fr.putEnumerated(cTID("Styl"), cTID("FStl"), cTID("OutF"));
    fr.putEnumerated(cTID("PntT"), cTID("FrFl"), cTID("SClr")); fr.putEnumerated(cTID("Md  "), cTID("BlnM"), cTID("Nrml")); fr.putUnitDouble(cTID("Opct"), cTID("#Prc"), ct.op || 100);
    fr.putUnitDouble(cTID("Sz  "), cTID("#Pxl"), ct.tam || 2); fr.putObject(cTID("Clr "), cTID("RGBC"), corDesc(ct.cor || "#FFFFFF"));
    fx.putObject(cTID("FrFX"), cTID("FrFX"), fr);
  }
  d.putObject(cTID("T   "), cTID("Lefx"), fx);
  try { executeAction(cTID("setd"), d, DialogModes.NO); } catch (e) { log("AVISO estiloTexto em " + ly.name + ": " + e.message); }
  return ly;
}
// paradas prontas (medidas nos PSDs de referência)
var GRAD = {
  ouro: [["#F4E070", 0], ["#F49911", 51], ["#5B1400", 100]],
  ouroClaro: [["#B17439", 0], ["#CDC68D", 100]],
  vermelho: [["#FF0000", 0], ["#600000", 100]]
};

// ---------------------------------------------------------------- acabamento
// Grupo ACABAMENTO no topo do documento: grão (sobrepor) + cor de unificação (luz suave). É o que tira a cara de "vetor limpo".
// o: {grao: opacidade do grão (padrão 8; 0 desliga), ruido: quantidade (padrão 14), cor: "#hex" (unifica a paleta), corOp (padrão 10), corModo}
function acabamento(o) {
  o = o || {}; var g = doc.layerSets.add(); g.name = "ACABAMENTO"; var Wd = doc.width.as("px");
  if (o.cor) { var c = fill(g, rectPts(0, 0, Wd, H), o.cor, "UNIFICAR COR"); c.blendMode = o.corModo || BlendMode.SOFTLIGHT; c.opacity = o.corOp || 10; }
  if (o.grao !== 0) {
    var gr = fill(g, rectPts(0, 0, Wd, H), "#808080", "GRAO");
    try { gr.applyAddNoise(o.ruido || 14, NoiseDistribution.GAUSSIAN, true); } catch (e) { log("AVISO grão: " + e.message); }
    gr.blendMode = BlendMode.OVERLAY; gr.opacity = o.grao || 8;
  }
  return g;
}

// ---------------------------------------------------------------- continuidade
// ABA (espiadinha), do jeito do designer: o FUNDO do slide é um retângulo VETORIAL que avança `espia` px para dentro do slide
// anterior, com os cantos da esquerda arredondados. É a primeira camada do slide; a arte segue por cima normalmente.
// Use DENTRO de S[k], no lugar do FUNDO: aba(g, x, { cor: "#0A0B14" }). Como o grupo do slide k fica acima do k−1,
// a borda aparece no slide anterior como uma aba que convida a arrastar.
// o: {cor, paradas + ang (gradiente por cima, recortado na forma), espia (60), raio (100, altura da curva),
//     rx (largura da curva; padrão = espia, para a curva caber toda no slide anterior), lados: "esq" | "dir" (aba para o próximo)}
function aba(g, x, o) {
  o = o || {}; var e = o.espia || 60, ry = o.raio || 100, rx = o.rx || Math.min(ry, e), dir = o.lados == "dir";
  var l = dir ? x : x - e, r = dir ? x + W + e : x + W, ly = formaVetor(g, l, 0, r, H, dir ? [0, 0, rx, ry, rx, ry, 0, 0] : [rx, ry, 0, 0, 0, 0, rx, ry], o.cor || "#0A0B14", "SANGRA ABA fundo");
  if (o.paradas) { var gr = gradiente(g, rectPts(l, 0, r, H), o.paradas, { ang: o.ang || 90, name: "SANGRA ABA gradiente" }); doc.selection.deselect(); gr.grouped = true; }
  return ly;
}
// retângulo VETORIAL (camada de forma com cor sólida, borda lisa e editável) com cantos arredondados independentes.
// c = [rxTE, ryTE, rxTD, ryTD, rxBD, ryBD, rxBE, ryBE] (topo-esq, topo-dir, base-dir, base-esq; 0 = canto reto)
function formaVetor(g, l, t, r, b, c, hex, name) {
  var K = 0.5523, pts = [];
  function pt(x, y, ix, iy, ox, oy) { var p = new PathPointInfo(); p.kind = PointKind.CORNERPOINT; p.anchor = [x, y]; p.rightDirection = [ix == null ? x : ix, iy == null ? y : iy]; p.leftDirection = [ox == null ? x : ox, oy == null ? y : oy]; pts.push(p); }
  // sentido horário; no Photoshop rightDirection = alça que chega, leftDirection = alça que sai (testado)
  if (c[0]) pt(l + c[0], t, l + c[0] - K * c[0], t, null, null); else pt(l, t);
  if (c[2]) { pt(r - c[2], t, null, null, r - c[2] + K * c[2], t); pt(r, t + c[3], r, t + c[3] - K * c[3], null, null); } else pt(r, t);
  if (c[4]) { pt(r, b - c[5], null, null, r, b - c[5] + K * c[5]); pt(r - c[4], b, r - c[4] + K * c[4], b, null, null); } else pt(r, b);
  if (c[6]) { pt(l + c[6], b, null, null, l + c[6] - K * c[6], b); pt(l, b - c[7], l, b - c[7] + K * c[7], null, null); } else pt(l, b);
  if (c[0]) pt(l, t + c[1], null, null, l, t + c[1] - K * c[1]);
  var sp = new SubPathInfo(); sp.closed = true; sp.operation = ShapeOperation.SHAPEADD; sp.entireSubPath = pts;
  app.activeDocument = doc; doc.activeLayer = g.layers.length ? g.layers[0] : g; doc.selection.deselect();
  var pi = doc.pathItems.add("tmp forma", [sp]); pi.select();
  var d = new ActionDescriptor(), rf = new ActionReference(); rf.putClass(sTID("contentLayer")); d.putReference(cTID("null"), rf);
  var cl = new ActionDescriptor(), sc = new ActionDescriptor(); sc.putObject(cTID("Clr "), cTID("RGBC"), corDesc(hex)); cl.putObject(cTID("Type"), sTID("solidColorLayer"), sc);
  d.putObject(cTID("Usng"), sTID("contentLayer"), cl); executeAction(cTID("Mk  "), d, DialogModes.NO);
  var ly = doc.activeLayer; try { pi.remove(); } catch (e) {} try { ly.move(g, ElementPlacement.INSIDE); } catch (e) {}
  ly.name = name || "FORMA"; return ly;
}
// luz grande e macia em "tela", sem recorte: atravessa emendas. o: {op, blur, rot, modo}
function luz(g, cx, cy, rx, ry, hex, o) {
  o = o || {}; var p = ellPts(cx, cy, rx, ry, 72); if (o.rot) p = OBJ.rotPts(p, cx, cy, o.rot);
  var ly = fill(g, p, hex, o.name || "LUZ"); ly.applyGaussianBlur(o.blur || Math.min(250, Math.max(rx, ry) * 0.45));
  ly.blendMode = o.modo || BlendMode.SCREEN; ly.opacity = o.op == null ? 60 : o.op; return ly;
}
// ---------------------------------------------------------------- sombra realista e volume (diagramacao.md §6)
// cor de sombra: o próprio tom da cena escurecido (nunca preto puro). f = quanto escurece (0–1)
function corSombra(hex, f) {
  f = f == null ? 0.8 : f; var c = C(hex).rgb, k = 1 - f;
  function h2(v) { var s = Math.round(v * k).toString(16); return s.length < 2 ? "0" + s : s; }
  return "#" + h2(c.red) + h2(c.green) + h2(c.blue);
}
// sombra de objeto APOIADO numa superfície (garrafa na mesa, produto no chão). Desenhe ANTES do objeto (fica embaixo dele).
// cx = centro do objeto, base = y onde ele toca o chão, larg = largura do objeto. Duas camadas em Multiplicação:
// contato (curta, dura, escura, onde encosta) e ambiente (longa, macia, mais clara, puxada para o lado oposto à luz).
// o: {sobre (cor da superfície embaixo do objeto, padrão MARCA.papel), luz (-1 luz da esquerda, 1 da direita, 0 de cima), op, longa (1 = padrão)}
// NÃO é sombra projetada: é a sombra da cena. Nunca use em texto, card ou interface flutuando.
function sombraContato(g, cx, base, larg, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "SOMBRA de contato";
  var cor = corSombra(o.sobre || MARCA.papel || "#3A3026", o.escurece), lg = o.longa || 1, dx = -(o.luz || 0) * larg * 0.35 * lg;
  var amb = fill(s, ellPts(cx + dx, base, larg * 0.75 * lg, Math.max(8, larg * 0.11)), cor, "SOMBRA ambiente");
  amb.applyGaussianBlur(Math.max(6, larg * 0.12)); amb.blendMode = BlendMode.MULTIPLY; amb.opacity = Math.round((o.op || 100) * 0.45);
  var ct = fill(s, ellPts(cx, base, larg * 0.48, Math.max(3, larg * 0.035)), cor, "SOMBRA contato");
  ct.applyGaussianBlur(Math.max(2, larg * 0.022)); ct.blendMode = BlendMode.MULTIPLY; ct.opacity = Math.round((o.op || 100) * 0.8);
  return s;
}
// volume em foto de produto/pessoa: cópia com Passa-alta em Sobrepor (mais raio = mais volume, menos = mais nitidez).
// Use o MESMO raio e opacidade em todos os produtos do carrossel (tratamento igual). o: {raio (15), op (25)}
function volumeProduto(ly, o) {
  o = o || {}; var d = ly.duplicate(); d.name = "VOLUME passa-alta"; doc.activeLayer = d;
  d.applyHighPass(o.raio || 15); d.blendMode = BlendMode.OVERLAY; d.opacity = o.op || 25; return d;
}
// forma orgânica (mancha) suave. o: {semente, irregular (0–1), rot, op, name}
function blob(g, cx, cy, r, hex, o) {
  o = o || {}; var s = o.semente || 9, k = o.irregular == null ? 0.28 : o.irregular, amp = [], fas = [], i;
  function rr() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
  for (i = 0; i < 4; i++) { amp.push(rr() * k / (i + 1)); fas.push(rr() * Math.PI * 2); }
  var p = []; for (i = 0; i < 120; i++) { var a = Math.PI * 2 * i / 120, m = 1; for (var j = 0; j < 4; j++) m += amp[j] * Math.sin((j + 2) * a + fas[j]); p.push([cx + r * m * Math.cos(a) * (o.sx || 1), cy + r * m * Math.sin(a)]); }
  if (o.rot) p = OBJ.rotPts(p, cx, cy, o.rot);
  return fill(g, p, hex, o.name || "BLOB", o.op);
}
// FAIXA diagonal com texto repetido (fita de evento, "BLACK FRIDAY"), boa para atravessar a emenda. o: {cor, tinta, size, sep}
function faixa(g, x1, y1, x2, y2, alt, texto, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "FAIXA · " + texto.substr(0, 20);
  var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy * alt / 2, ny = ux * alt / 2;
  var p = [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]];
  fill(s, p, o.cor || MARCA.destaque, "FAIXA");
  var sz = o.size || Math.round(alt * 0.42), unid = texto.toUpperCase() + (o.sep || "   •   "), rep = "";
  var t0 = TT(s, unid, MED, sz, o.tinta || WH, 0, 0, { tr: 60 }), uw = bnd(t0)[2] - bnd(t0)[0]; t0.remove();
  for (var k = 0; k < Math.ceil(L / Math.max(40, uw)) + 1; k++) rep += unid;
  var t = TT(s, rep, MED, sz, o.tinta || WH, 0, 0, { tr: 60, name: "FAIXA-TEXTO" }), ang = Math.atan2(uy, ux) * 180 / Math.PI;
  if (ang) t.rotate(ang); var b = bnd(t); t.translate((x1 + x2) / 2 - (b[0] + b[2]) / 2, (y1 + y2) / 2 - (b[1] + b[3]) / 2);
  clip(t, p); return s;
}

// ---------------------------------------------------------------- diagramação
// VIDRO: card translúcido com borda clara e reflexo no topo (cards de preço, chips sobre foto). o: {raio, op, borda, cor, reflexo}
function vidro(g, l, t, r, b, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "VIDRO"; var rad = o.raio == null ? 28 : o.raio, p = rrPts(l, t, r, b, rad), cor = o.cor || "#FFFFFF";
  fill(s, p, cor, "VIDRO-FUNDO", o.op == null ? 10 : o.op);
  if (o.reflexo !== false) gradiente(s, p, [[cor, 0, 0], [cor, 100, 22]], { ang: 90, name: "VIDRO-REFLEXO" });
  stroke(s, p, cor, o.espessura || 1.5, "VIDRO-BORDA", o.borda == null ? 28 : o.borda);
  return s;
}
// CANTOS editoriais: rótulos nos 4 cantos do slide (nome/cargo, ano, assinatura). "*" no começo da linha = peso médio.
// o: {te, td, be, bd: textos com \n, size, c, op, margem}
function cantos(g, x, o) {
  // 3.0: a TINTA dos rótulos encosta nas guias de margem (M): topo em M, base em H − M, lados em x + M e x + W − M
  o = o || {}; var sz = o.size || 20, m = o.margem || M, c = o.c || MARCA.tinta, ld = Math.round(sz * 1.2);
  var pos = { te: [x + m, m + sz, false, "topo"], td: [x + W - m, m + sz, true, "topo"], be: [x + m, H - m - ld, false, "base"], bd: [x + W - m, H - m - ld, true, "base"] };
  for (var k in pos) {
    if (!o[k]) continue; var ls = o[k].split("\n"), lys = [];
    for (var i = 0; i < ls.length; i++) { var forte = ls[i].charAt(0) == "*", tx = (forte ? ls[i].substring(1) : ls[i]).replace(/\*$/, "");   // (no ExtendScript, /^a|b$/g não pega o ^)
      lys.push(TT(g, tx, forte ? MED : REG, sz, c, pos[k][0], pos[k][1] + i * ld, { right: pos[k][2], tr: 0, op: o.op, name: "ROTULO-CANTO" })); }
    encostarMargem(lys, pos[k][2] ? "dir" : "esq", pos[k][3], x, m);
  }
}
// move um conjunto de camadas para a tinta encostar nas guias de margem. lado: "esq"|"dir"; vert: "topo"|"base"; m = margem (M)
function encostarMargem(lys, lado, vert, x, m) {
  m = m || M; var b = null, i;
  for (i = 0; i < lys.length; i++) { var t = bndTinta(lys[i]); if (!b) b = t.slice(0); else { b[0] = Math.min(b[0], t[0]); b[1] = Math.min(b[1], t[1]); b[2] = Math.max(b[2], t[2]); b[3] = Math.max(b[3], t[3]); } }
  if (!b) return; var dx = lado == "dir" ? (x + W - m) - b[2] : (lado == "esq" ? (x + m) - b[0] : 0), dy = vert == "base" ? (H - m) - b[3] : (vert == "topo" ? m - b[1] : 0);
  for (i = 0; i < lys.length; i++) lys[i].translate(dx, dy);
}
// PREÇO com centavos sobrescritos ("29.⁹⁹"). o: {size, c, prefixo ("R$"), sufixo ("/mês"), sep (",")}. Devolve o x final.
function preco(g, x, y, inteiro, centavos, o) {
  o = o || {}; var sz = o.size || 200, c = o.c || MARCA.tinta, cx = x;
  if (o.prefixo) { var pf = TT(g, o.prefixo, MED, Math.round(sz * 0.28), c, cx, y - sz * 0.42, { tr: 0, name: "PRECO-MOEDA" }); cx = bnd(pf)[2] + sz * 0.06; }
  // a vírgula vai pequena junto dos centavos: no tamanho cheio ela vira um rabo enorme embaixo do número
  var it = TT(g, String(inteiro), MED, sz, c, cx, y, { name: "PRECO" }); var b = bnd(it);
  var ct = TT(g, (o.sep == null ? "," : o.sep) + String(centavos), MED, Math.round(sz * 0.34), c, b[2] + sz * 0.02, y - sz * 0.42, { name: "PRECO-CENTAVOS" });
  var e = bnd(ct)[2];
  if (o.sufixo) { var sf = TT(g, o.sufixo, REG, Math.round(sz * 0.16), c, b[2] + sz * 0.03, y, { tr: 0, op: 70, name: "ROTULO-PRECO" }); e = Math.max(e, bnd(sf)[2]); }
  return e;
}

// ---------------------------------------------------------------- profundidade
// recorta o sujeito principal (pessoa, produto) da camada com "Selecionar assunto" e vira máscara
function recorteSujeito(ly) {
  doc.activeLayer = ly; var d = new ActionDescriptor(); d.putBoolean(sTID("sampleAllLayers"), false);
  executeAction(sTID("autoCutout"), d, DialogModes.NO);
  if (temMascara()) { intersectComMascara(); apagarMascara(); }
  mascaraDaSelecao(); doc.selection.deselect(); return ly;
}
// duplica a foto, recorta só o sujeito e põe a cópia no topo do grupo: o texto desenhado ANTES fica atrás da pessoa
function sujeitoNaFrente(ly) {
  var dup = ly.duplicate(); dup.name = "SUJEITO (frente)";
  try { if (ly.parent.typename == "LayerSet") dup.move(ly.parent, ElementPlacement.INSIDE); } catch (e) {}
  try { recorteSujeito(dup); } catch (e) { log("AVISO selecionar assunto falhou (" + e.message + "): sujeito na frente não aplicado"); dup.remove(); return null; }
  return dup;
}

// ---------------------------------------------------------------- objetos do repertório
// SELO estrela (starburst) com texto opcional. o: {pontas, interno (0–1), cor, tinta, size, rot}
OBJ.selo = function (g, cx, cy, r, texto, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · selo"; var n = o.pontas || 14, ri = r * (o.interno || 0.84), p = [];
  for (var i = 0; i < n * 2; i++) { var a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? ri : r; p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  fill(s, p, o.cor || MARCA.destaque, "SELO");
  if (texto) { var ls = texto.split("\n"), sz = o.size || Math.round(r * 0.34); for (var k = 0; k < ls.length; k++) TT(s, ls[k], MED, sz, o.tinta || MARCA.textoNoDestaque, cx, cy + sz * 0.36 + (k - (ls.length - 1) / 2) * sz * 1.05, { center: true, tr: 0 }); }
  OBJ.girar(s, o.rot); return { grupo: s };
};
// CARD COM MORDIDA: card arredondado com um recorte circular onde encaixa um botão redondo (seta). o: {raio, cor, mcx, mcy, mr, folga, botao, seta}
OBJ.cardMordida = function (g, l, t, r, b, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · cardMordida"; var rad = o.raio || 56;
  var mr = o.mr || 92, mcx = o.mcx == null ? r - mr * 0.55 : o.mcx, mcy = o.mcy == null ? t + (b - t) * 0.28 : o.mcy, folga = o.folga == null ? 20 : o.folga;
  var card = fill(s, rrPts(l, t, r, b, rad), o.cor || "#FBF8EF", "CARD");
  doc.activeLayer = card; doc.selection.select(ellPts(mcx, mcy, mr + folga, mr + folga, 72)); doc.selection.clear(); doc.selection.deselect();
  if (o.botao !== false) { fill(s, ellPts(mcx, mcy, mr, mr, 72), o.botao || MARCA.destaque, "BOTAO");
    if (o.seta !== false) OBJ.setaMao(s, [[mcx - mr * 0.32, mcy - mr * 0.32], [mcx + mr * 0.3, mcy + mr * 0.3]], { cor: o.corSeta || MARCA.tinta, w: Math.max(6, mr * 0.12), ponta: mr * 0.42 }); }
  return { grupo: s, l: l, t: t, r: r, b: b };
};
// PASTA com peças saindo: desenha o fundo da pasta, chama meio(grupo) para as peças (fotos, prints) e fecha com a frente.
// o: {cor (frente), corFundo, aba (largura da aba), rot}
OBJ.pasta = function (g, l, t, w, h, o, meio) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · pasta"; var r = l + w, b = t + h, aba = o.aba || w * 0.34, cor = o.cor || MARCA.destaque;
  fill(s, rrPts(l, t, r, b, 36), o.corFundo || "#000000", "PASTA-FUNDO", o.corFundo ? 100 : 35);
  if (meio) meio(s);
  var fy = t + h * 0.3, p = [[l, fy + 36], [l + 36, fy], [l + aba, fy], [l + aba + 50, fy + 50], [r - 36, fy + 50], [r, fy + 86], [r, b - 36], [r - 36, b], [l + 36, b], [l, b - 36]];
  sombraPasta(s, p, cor); fill(s, p, cor, "PASTA-FRENTE");
  OBJ.girar(s, o.rot); return { grupo: s, frente: [l, fy + 50, r, b] };
};
// a frente da pasta faz sombra nas folhas de dentro (sombra da cena, no tom da pasta, nunca preto)
function sombraPasta(s, p, cor) { var q = []; for (var i = 0; i < p.length; i++) q.push([p[i][0], p[i][1] - 10]); var sh = fill(s, q, corSombra(cor || "#3A3026", 0.7), "SOMBRA contato pasta", 40); sh.applyGaussianBlur(20); sh.blendMode = BlendMode.MULTIPLY; }
// CADERNO / folha pautada. o: {pauta (px), margem (linha vermelha), cor, rot}. Devolve {grupo, linhas: [y...], x (onde o texto começa)}
OBJ.caderno = function (g, l, t, w, h, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · caderno"; var r = l + w, b = t + h, pa = o.pauta || 52, ys = [], rs = [];
  OBJ.sombra(s, rectPts(l, t, r, b), { contato: true, sobre: o.sobre });   // folha apoiada
  fill(s, rectPts(l, t, r, b), o.cor || "#FBFBF8", "FOLHA");
  for (var y = t + pa * 2; y < b - pa * 0.5; y += pa) { rs.push(rectPts(l, y, r, y + 1.5)); ys.push(y); }
  var ly = newLayer(s, "PAUTA"); multiSel(rs); doc.selection.fill(C("#9DB4D9")); doc.selection.deselect(); ly.opacity = 55;
  var mx = l + (o.margem || 90); fill(s, rectPts(mx, t, mx + 2, b), "#E27A7A", "MARGEM", 60);
  OBJ.girar(s, o.rot); return { grupo: s, linhas: ys, x: mx + 28 };
};
// CARD de post de rede social (estilo X/Threads). o: {nome, arroba, texto, avatar (caminho) ou corAvatar, verificado, escuro, size, acoes}
OBJ.cardSocial = function (g, l, t, w, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · cardSocial"; var esc = o.escuro, sz = o.size || 30, pad = 44;
  var ls = TIPO.quebrar(o.texto || "", Math.round((w - pad * 2) / (sz * 0.5))), h = pad + 72 + 30 + ls.length * sz * 1.35 + (o.acoes !== false ? 90 : 30) + pad / 2, r = l + w, b = t + h;
  var p = rrPts(l, t, r, b, 30);   // card social flutuando: sem sombra (regra)
  fill(s, p, esc ? "#15161A" : "#FFFFFF", "CARD");
  var ax = l + pad + 32, ay = t + pad + 32, c1 = esc ? "#FFFFFF" : "#0F1419", c2 = esc ? "#8B98A5" : "#536471";
  if (o.avatar) IMG(s, o.avatar, ax - 32, ay - 32, ax + 32, ay + 32, { clip: ellPts(ax, ay, 32, 32, 48), name: "AVATAR" }); else fill(s, ellPts(ax, ay, 32, 32, 48), o.corAvatar || MARCA.destaque, "AVATAR");
  var nm = TT(s, o.nome || MARCA.nome, MED, 26, c1, ax + 48, ay - 4, { tr: -10 }), nb = bnd(nm);
  if (o.verificado !== false) { var vx = nb[2] + 16, vy = ay - 13; fill(s, ellPts(vx, vy, 11, 11, 24), "#1D9BF0", "VERIFICADO"); traco(s, [[vx - 5, vy], [vx - 1, vy + 4], [vx + 6, vy - 4]], 3, "#FFFFFF", "VERIFICADO-CHECK"); }
  TT(s, o.arroba || MARCA.handle, REG, 22, c2, ax + 48, ay + 26, { tr: 0, name: "ROTULO-ARROBA" });
  var y = t + pad + 72 + 30 + sz;
  for (var i = 0; i < ls.length; i++) TT(s, ls[i], REG, sz, c1, l + pad, y + i * sz * 1.35, { tr: 0 });
  if (o.acoes !== false) { var iy = b - pad / 2 - 30, step = (w - pad * 2) / 4;
    for (var k = 0; k < 4; k++) { var ix = l + pad + 10 + k * step; stroke(s, k == 2 ? ellPts(ix + 10, iy, 11, 10, 24) : rrPts(ix, iy - 10, ix + 22, iy + 10, k == 0 ? 10 : 4), c2, 2.5, "ACAO-" + (k + 1)); } }
  return { grupo: s, l: l, t: t, r: r, b: b };
};
// MARCAS DE GUIA de prancheta (cantos de corte e quadradinhos nos cruzamentos da margem), estética de bastidor de design.
// Use em CONTINUO_FRENTE com x = 0 e n = N para atravessar todos os slides. o: {cor, op, tam}
OBJ.marcasGuia = function (g, x, n, o) {
  o = o || {}; var s = g.layerSets.add(); s.name = "OBJ · marcasGuia"; var rs = [], q = o.tam || 12, cor = o.cor || "#F5C518", i;
  var xs = []; for (i = 0; i < (n || 1); i++) { xs.push(x + i * W + M); xs.push(x + (i + 1) * W - M); }
  var ys = [M, H - M];
  for (i = 0; i < xs.length; i++) for (var j = 0; j < ys.length; j++) rs.push(rectPts(xs[i] - q / 2, ys[j] - q / 2, xs[i] + q / 2, ys[j] + q / 2));
  var ly = newLayer(s, "GUIA-QUADRADOS"); multiSel(rs); doc.selection.fill(C(cor)); doc.selection.deselect(); ly.opacity = o.op || 90;
  var ln = []; for (j = 0; j < ys.length; j++) ln.push(rectPts(x, ys[j], x + (n || 1) * W, ys[j] + 1));
  var l2 = newLayer(s, "GUIA-LINHAS"); multiSel(ln); doc.selection.fill(C(cor)); doc.selection.deselect(); l2.opacity = (o.op || 90) * 0.35;
  return { grupo: s };
};


// ---------------------------------------------------------------- paginação
// PAGINAÇÃO (nunca "01 / 05"): componente pequeno, numa linha RETA, com o centro vertical alinhado ao que está
// do outro lado da faixa (o.ref = a camada do @, ou o.cy), encostado na margem direita (ou o.dir = x da borda direita).
// estilos: "pontos" (marcos numa linha, o atual aceso) · com número, estilo UI: "stepper" (etapas numeradas ligadas),
//   "segmentado" (controle segmentado), "slider" (trilha com botão numerado), "paginador" (‹ 2 de 5 ›)
// o: {estilo, ref, cy, dir, n (padrão N), cor (inativo, padrão branco), ativo (padrão MARCA.destaque),
//     tinta (número sobre o ativo, padrão branco), escuro (fundo escuro? padrão true)}
function paginacao(g, x, i, o) {
  o = o || {}; var n = o.n || N, est = o.estilo || "pontos", cor = o.cor || "#FFFFFF", at = o.ativo || MARCA.destaque, tn = o.tinta || "#FFFFFF";
  var cy = o.cy; if (cy == null && o.ref) { var rb = bnd(o.ref); cy = (rb[1] + rb[3]) / 2; } if (cy == null) cy = H - 74;
  var dir = o.dir != null ? o.dir : x + W - M, s = g.layerSets.add(), k, w, l; s.name = "PAG-" + est;
  function num(t, sz, c, cx, op, b) { return TT(s, String(t), b ? FORTE : MED, sz, c, cx, cy + sz * 0.36, { center: true, tr: 0, op: op, name: "PAG-num" }); }
  if (est == "pontos") {
    var e = 26; l = dir - 7 - (n - 1) * e;
    fill(s, rectPts(l, cy - 1, l + (n - 1) * e, cy + 1), cor, "PAG-linha", 35);
    for (k = 0; k < n; k++) fill(s, ellPts(l + k * e, cy, k == i ? 7 : 4, k == i ? 7 : 4), k == i ? at : cor, "PAG-" + (k + 1), k == i ? 100 : 55);
  } else if (est == "stepper") {
    var r = 15, e2 = 54; l = dir - r - (n - 1) * e2;
    for (k = 0; k < n - 1; k++) fill(s, rectPts(l + k * e2 + r + 5, cy - 1, l + (k + 1) * e2 - r - 5, cy + 1), k < i ? at : cor, "PAG-ligacao", k < i ? 100 : 30);
    for (k = 0; k < n; k++) { var cx = l + k * e2;
      if (k == i) { fill(s, ellPts(cx, cy, r + 6, r + 6), at, "PAG-halo", 25); fill(s, ellPts(cx, cy, r, r), at, "PAG-atual"); num(k + 1, 17, tn, cx, 100, true); }
      else if (k < i) { fill(s, ellPts(cx, cy, r, r), cor, "PAG-feito", 90); num(k + 1, 17, o.escuro === false ? "#FFFFFF" : "#0B0F3A", cx, 100); }
      else { stroke(s, ellPts(cx, cy, r, r), cor, 2, "PAG-proximo", 40); num(k + 1, 17, cor, cx, 60); } }
  } else if (est == "segmentado") {
    var sw = 40, h = 38, pad = 4; w = n * sw + 2 * pad; l = dir - w;
    fill(s, rrPts(l, cy - h / 2, dir, cy + h / 2, h / 2), cor, "PAG-trilha", 14);
    var al = l + pad + i * sw; fill(s, rrPts(al, cy - h / 2 + pad, al + sw, cy + h / 2 - pad, (h - 2 * pad) / 2), at, "PAG-atual");
    for (k = 0; k < n; k++) num(k + 1, 18, k == i ? tn : cor, l + pad + k * sw + sw / 2, k == i ? 100 : 55, k == i);
  } else if (est == "slider") {
    var tw = (n - 1) * 34, kw = 46, kh = 30; l = dir - kw / 2 - tw;
    fill(s, rectPts(l, cy - 1.5, l + tw, cy + 1.5), cor, "PAG-trilha", 28);
    if (i > 0) fill(s, rectPts(l, cy - 1.5, l + i * 34, cy + 1.5), at, "PAG-progresso");
    for (k = 0; k < n; k++) if (k != i) fill(s, ellPts(l + k * 34, cy, 3, 3), k < i ? at : cor, "PAG-marca", k < i ? 100 : 45);
    var kx = l + i * 34; fill(s, rrPts(kx - kw / 2, cy - kh / 2, kx + kw / 2, cy + kh / 2, kh / 2), at, "PAG-botao");
    num(i + 1, 17, tn, kx, 100, true);
  } else if (est == "paginador") {
    var rb2 = 17, gap = 104; l = dir - rb2 * 2 - gap - rb2 * 2;
    var c1 = l + rb2, c2 = dir - rb2, mid = (c1 + c2) / 2;
    stroke(s, ellPts(c1, cy, rb2, rb2), cor, 2, "PAG-voltar", i == 0 ? 20 : 45);
    var a1 = arrow(s, c1, cy, 14, cor, 180); a1.name = "PAG-seta"; a1.opacity = i == 0 ? 25 : 80;
    fill(s, ellPts(c2, cy, rb2, rb2), at, "PAG-avancar", i == n - 1 ? 30 : 100);
    var a2 = arrow(s, c2, cy, 14, tn, 0); a2.name = "PAG-seta";
    var t1 = TT(s, String(i + 1), FORTE, 20, cor, mid, cy + 20 * 0.36, { tr: 0, name: "PAG-num" }), b1 = bnd(t1);
    var t2 = TT(s, "de " + n, REG, 16, cor, b1[2] + 6, cy + 20 * 0.36, { tr: 0, op: 55, name: "PAG-total" }), b2 = bnd(t2);
    var dx = mid - (b1[0] + b2[2]) / 2; t1.translate(dx, 0); t2.translate(dx, 0);   // "3 de 5" centrado entre os botões
  }
  return s;
}
