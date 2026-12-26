// lib_base.jsx — utilitários de desenho no Photoshop (ExtendScript / ES3)
// Carregar primeiro: $.evalFile(new File(SKILL + "/scripts/lib_base.jsx"))
app.displayDialogs = DialogModes.NO;
var SKILL = new File($.fileName).parent.parent.absoluteURI;   // pasta da skill (URI: funciona no Mac e no Windows)
// o log vai pra pasta do carrossel (OUT) quando o job define; senão pra pasta temporária do sistema (nunca suja a skill)
function log(m) { try { var LOG = new File((typeof OUT != "undefined" ? OUT : Folder.temp.absoluteURI + "/") + "log.txt"); LOG.encoding = "UTF-8"; LOG.lineFeed = "Unix"; LOG.open("a"); LOG.writeln(new Date().toString() + "  " + m); LOG.close(); } catch (e) {} }
function cTID(s) { return app.charIDToTypeID(s); }
function sTID(s) { return app.stringIDToTypeID(s); }

var W = 1080, H = 1350, M = 96, KF = 1, doc = null;

var FONTS = {};
for (var fi = 0; fi < app.fonts.length; fi++) FONTS[app.fonts[fi].postScriptName] = 1;
var FONT_CACHE = {}, FALLBACKS = [];
function F(list) {
  var k = list.join("|"); if (FONT_CACHE[k]) return FONT_CACHE[k];
  var r = null; for (var i = 0; i < list.length; i++) if (FONTS[list[i]]) { r = list[i]; break; }
  if (!r) { var pesada = /Medium|Semi|Bold|Md|Bd/i.test(k); r = pesada ? (FONTS["HelveticaNeue-Medium"] ? "HelveticaNeue-Medium" : "Arial-BoldMT") : (FONTS["HelveticaNeue"] ? "HelveticaNeue" : "ArialMT"); FALLBACKS.push(list[0] + " → " + r); log("AVISO fonte não instalada: " + list.join(", ") + " → usando " + r + ". Instale a fonte ou corrija o nome PostScript no marca.jsx (scripts/listar_fontes.jsx)."); }
  FONT_CACHE[k] = r; return r;
}
function C(hex) { var c = new SolidColor(); c.rgb.hexValue = hex.replace("#", ""); return c; }
function rectPts(l, t, r, b) { return [[l, t], [r, t], [r, b], [l, b]]; }
function ellPts(cx, cy, rx, ry, n) { n = n || 72; var p = []; for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return p; }
function rrPts(l, t, r, b, rad) {
  var p = [], seg = 8;
  var cs = [[r - rad, t + rad, -Math.PI / 2], [r - rad, b - rad, 0], [l + rad, b - rad, Math.PI / 2], [l + rad, t + rad, Math.PI]];
  for (var c = 0; c < 4; c++) for (var i = 0; i <= seg; i++) { var a = cs[c][2] + (Math.PI / 2) * i / seg; p.push([cs[c][0] + rad * Math.cos(a), cs[c][1] + rad * Math.sin(a)]); }
  return p;
}
function sel(pts) { doc.selection.select(pts); }
function multiSel(rects) { for (var i = 0; i < rects.length; i++) doc.selection.select(rects[i], i == 0 ? SelectionType.REPLACE : SelectionType.EXTEND); }
function newLayer(g, name) { var ly = g.artLayers.add(); ly.name = name || "FORMA"; doc.activeLayer = ly; return ly; }
function fill(g, pts, hex, name, opacity) { var ly = newLayer(g, name); sel(pts); doc.selection.fill(C(hex)); doc.selection.deselect(); if (opacity != null) ly.opacity = opacity; return ly; }
function stroke(g, pts, hex, w, name, opacity) { var ly = newLayer(g, name); sel(pts); doc.selection.stroke(C(hex), w, StrokeLocation.INSIDE); doc.selection.deselect(); if (opacity != null) ly.opacity = opacity; return ly; }
// recorte NÃO destrutivo: vira máscara de camada (o designer pode soltar ou mover o recorte depois).
// Se a camada já tem máscara, o novo recorte é a interseção com a antiga.
function clip(ly, pts) {
  doc.activeLayer = ly; sel(pts);
  try {
    if (temMascara()) { intersectComMascara(); apagarMascara(); }
    mascaraDaSelecao();
  } catch (e) { doc.activeLayer = ly; sel(pts); doc.selection.invert(); try { doc.selection.clear(); } catch (e2) {} }
  doc.selection.deselect();
}
function refAtual() { var r = new ActionReference(); r.putEnumerated(cTID("Lyr "), cTID("Ordn"), cTID("Trgt")); return r; }
function refMascara() { var r = new ActionReference(); r.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Msk ")); return r; }
function temMascara() { return executeActionGet(refAtual()).getBoolean(sTID("hasUserMask")); }
function mascaraDaSelecao() {
  var d = new ActionDescriptor(); d.putClass(cTID("Nw  "), cTID("Chnl")); d.putReference(cTID("At  "), refMascara());
  d.putEnumerated(cTID("Usng"), cTID("UsrM"), cTID("RvlS")); executeAction(cTID("Mk  "), d, DialogModes.NO);
}
function intersectComMascara() {
  var d = new ActionDescriptor(); d.putReference(cTID("null"), refMascara());
  var r = new ActionReference(); r.putProperty(cTID("Chnl"), cTID("fsel")); d.putReference(cTID("With"), r);
  executeAction(cTID("Intr"), d, DialogModes.NO);
}
function apagarMascara() { var d = new ActionDescriptor(); d.putReference(cTID("null"), refMascara()); executeAction(cTID("Dlt "), d, DialogModes.NO); }
// limites reais na tela (respeitam a máscara): [l, t, r, b]
function bndVis(ly) {
  try {
    var r = new ActionReference(); r.putIdentifier(cTID("Lyr "), ly.id);
    var b = executeActionGet(r).getObjectValue(sTID("bounds"));
    return [b.getUnitDoubleValue(sTID("left")), b.getUnitDoubleValue(sTID("top")), b.getUnitDoubleValue(sTID("right")), b.getUnitDoubleValue(sTID("bottom"))];
  } catch (e) { return bnd(ly); }
}
function bnd(ly) { var b = ly.bounds; return [b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px")]; }

// brilho suave: elipse desfocada recortada no slide
function pastel(g, S, cx, cy, rx, ry, hex, blur, op) {
  var ly = newLayer(g, "BRILHO"); sel(ellPts(cx, cy, rx, ry)); doc.selection.fill(C(hex)); doc.selection.deselect();
  ly.applyGaussianBlur(blur); clip(ly, S); ly.opacity = op; return ly;
}
// brilho de várias cores lado a lado (ex.: as cores do gradiente da marca)
function glow(g, S, cx, cy, rx, ry, colors, blur, opacity) {
  var ly = newLayer(g, "BRILHO"), n = colors.length;
  for (var i = 0; i < n; i++) {
    var off = n == 1 ? 0 : (i - (n - 1) / 2) * rx * 0.7;
    sel(ellPts(cx + off, cy, n == 1 ? rx : rx * 0.55, ry)); doc.selection.fill(C(colors[i])); doc.selection.deselect();
  }
  ly.applyGaussianBlur(blur); clip(ly, S); ly.blendMode = BlendMode.SCREEN; ly.opacity = opacity; return ly;
}
// seta desenhada (muitas fontes não têm o glifo →). angle em graus
function arrow(g, x, y, s, hex, angle) {
  var a = (angle || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), t = Math.max(1.6, s * 0.09);
  var raw = [[-s / 2, -t], [s / 2 - s * 0.32, -t], [s / 2 - s * 0.32, -s * 0.3], [s / 2, 0], [s / 2 - s * 0.32, s * 0.3], [s / 2 - s * 0.32, t], [-s / 2, t]];
  var p = []; for (var i = 0; i < raw.length; i++) p.push([x + raw[i][0] * ca - raw[i][1] * sa, y + raw[i][0] * sa + raw[i][1] * ca]);
  return fill(g, p, hex, "SETA");
}
// Fotos e PNGs entram como OBJETO INTELIGENTE (o designer troca a imagem e redimensiona sem perder qualidade).
// Para mexer nos pixels (desfocar, dessaturar) use rasterizar(ly) antes, ou IMG(..., {smart:false}).
var IMG_SMART = true;   // o job pode trocar para false
function placeSO(g, path) {
  app.activeDocument = doc;
  doc.activeLayer = g.layers.length ? g.layers[0] : g;
  var d = new ActionDescriptor(); d.putPath(cTID("null"), new File(path)); d.putEnumerated(cTID("FTcs"), cTID("QCSt"), cTID("Qcsa"));
  executeAction(cTID("Plc "), d, DialogModes.NO);
  var ly = doc.activeLayer;
  try { ly.move(g, ElementPlacement.INSIDE); } catch (e) {}
  return ly;
}
function abrirComoPixel(g, path) {
  var src = app.open(new File(path));
  if (src.mode != DocumentMode.RGB) src.changeMode(ChangeMode.RGB);
  if (src.bitsPerChannel != BitsPerChannelType.EIGHT) src.bitsPerChannel = BitsPerChannelType.EIGHT;
  var ly = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
  src.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = doc;
  try { ly.move(g, ElementPlacement.INSIDE); } catch (e) {}
  return ly;
}
function colocar(g, path, smart) {
  if (smart !== false && IMG_SMART) { try { return placeSO(g, path); } catch (e) { log("AVISO não deu para colocar como objeto inteligente (" + e.message + "): entrando como pixel"); } }
  return abrirComoPixel(g, path);
}
function rasterizar(ly) { doc.activeLayer = ly; try { ly.rasterize(RasterizeType.ENTIRELAYER); } catch (e) {} return ly; }
// preto e branco sem destruir: ajuste Matiz/Saturação (-100) preso à camada
function pbSobre(ly) {
  doc.activeLayer = ly;
  try {
    var d = new ActionDescriptor(); var r = new ActionReference(); r.putClass(cTID("AdjL")); d.putReference(cTID("null"), r);
    var u = new ActionDescriptor(); u.putBoolean(cTID("Grup"), true);
    var t = new ActionDescriptor(); t.putEnumerated(sTID("presetKind"), sTID("presetKindType"), sTID("presetKindCustom")); t.putBoolean(cTID("Clrz"), false);
    var l = new ActionList(), a = new ActionDescriptor(); a.putInteger(cTID("H   "), 0); a.putInteger(cTID("Strt"), -100); a.putInteger(cTID("Lght"), 0); l.putObject(cTID("Hst2"), a); t.putList(cTID("Adjs"), l);
    u.putObject(cTID("Type"), cTID("HStr"), t); d.putObject(cTID("Usng"), cTID("AdjL"), u); executeAction(cTID("Mk  "), d, DialogModes.NO);
    doc.activeLayer.name = "P&B"; return doc.activeLayer;
  } catch (e) { rasterizar(ly); ly.desaturate(); return ly; }
}
// imagem preenchendo uma caixa (cover), com foco fx/fy e recorte por máscara.
// o: {fx, fy, zoom, stretch, bw, noclip, clip, name, smart}
function IMG(g, path, l, t, r, b, o) {
  o = o || {};
  var ly = colocar(g, path, o.smart);
  ly.name = o.name || "IMAGEM"; doc.activeLayer = ly;
  var bb = bnd(ly), w = bb[2] - bb[0], h = bb[3] - bb[1];
  if (o.stretch) ly.resize((r - l) / w * 100, (b - t) / h * 100, AnchorPosition.MIDDLECENTER);
  else { var s = Math.max((r - l) / w, (b - t) / h) * (o.zoom || 1); ly.resize(s * 100, s * 100, AnchorPosition.MIDDLECENTER); }
  bb = bnd(ly);
  var W2 = bb[2] - bb[0], H2 = bb[3] - bb[1];
  var fx = o.fx == null ? 0.5 : o.fx, fy = o.fy == null ? 0.5 : o.fy;
  var nl = (l + r) / 2 - fx * W2, nt = (t + b) / 2 - fy * H2;
  nl = Math.min(l, Math.max(r - W2, nl)); nt = Math.min(t, Math.max(b - H2, nt));
  if (o.stretch) { nl = l; nt = t; }
  ly.translate(nl - bb[0], nt - bb[1]);
  if (!o.noclip) clip(ly, o.clip || rectPts(l, t, r, b));
  if (o.bw) pbSobre(ly);
  doc.activeLayer = ly; return ly;
}
// PNG (ex.: UI renderizada) com largura fixa, posicionado pelo canto superior esquerdo. Entra como objeto inteligente.
function PNG(g, path, width, x, y, name, rot) {
  var ly = colocar(g, path);
  ly.name = name || "PNG"; var b = bnd(ly); var k = width / (b[2] - b[0]) * 100;
  ly.resize(k, k, AnchorPosition.TOPLEFT); if (rot) ly.rotate(rot);
  b = bnd(ly); ly.translate(x - b[0], y - b[1]); return ly;
}
function deleteLayerById(id) {
  var rf = new ActionReference(); rf.putIdentifier(cTID("Lyr "), id);
  var d = new ActionDescriptor(); d.putReference(cTID("null"), rf); executeAction(cTID("Dlt "), d, DialogModes.NO);
}

// Perfil de marca: devolve o marca.jsx da pasta do carrossel ou da pasta da marca (um nível acima).
// Sem perfil, devolve o modelo da skill (Marca Exemplo) e avisa no log.
// Uso no job (no nível de cima, nunca dentro de função): $.evalFile(acharMarca(OUT));
function acharMarca(pastaCarrossel) {
  var c = [new File(pastaCarrossel + "marca.jsx"), new File(new Folder(pastaCarrossel).parent.absoluteURI + "/marca.jsx")];
  for (var i = 0; i < c.length; i++) if (c[i].exists) return c[i];
  log("AVISO sem marca.jsx na pasta do carrossel nem na pasta da marca: usando a marca de exemplo (Marca Exemplo)");
  return new File(SKILL + "/marca/modelo.jsx");
}
