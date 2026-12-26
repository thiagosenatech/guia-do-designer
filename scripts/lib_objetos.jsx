// lib_objetos.jsx — objetos nativos e editáveis (carregado sozinho pelo lib_carrossel.jsx)
// Tudo aqui vira camada do Photoshop: formas preenchidas, traços e camadas de TEXTO, num grupo "OBJ · nome".
// São FERRAMENTAS, não layouts: combine, gire, escale, recorte. Nunca copie a composição de um exemplo.
//
// TIPO  · escala tipográfica, tracking e entrelinha automáticos, quebra equilibrada e marcação **destaque** *forte* ~leve~ _itálico_ ==cor== ^serifa^
// OBJ   · recibo, ticket, etiqueta, carimbo, tabela, celular, janela, cardApp, postit, fotoImpressa, fita,
//         barras, proporcao, matrizPontos, codigoBarras, circuloMao, sublinhadoMao, setaMao, cota, regua, tracejado, girar
// traco · pincel por pontos (linha grossa por uma lista de pontos), base dos traços à mão

var MONO = (MARCA.fonteMono || []).concat(["CourierNewPSMT", "Menlo-Regular", "Courier", "Monaco"]);
var MONOB = (MARCA.fonteMonoBold || []).concat(["CourierNewPS-BoldMT", "Menlo-Bold", "Courier-Bold", "Monaco"]);

// linha grossa passando pelos pontos (união de segmentos com juntas redondas). Uma camada só.
function traco(g, pts, w, hex, name, op) {
  var ly = newLayer(g, name || "TRACO"), r = w / 2, k, first = true;
  function add(p) { doc.selection.select(p, first ? SelectionType.REPLACE : SelectionType.EXTEND); first = false; }
  for (k = 0; k < pts.length - 1; k++) {
    var a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
    if (L < 0.01) continue;
    var nx = -dy / L * r, ny = dx / L * r;
    add([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
    if (r > 1.5 && k % 2 == 0) add(ellPts(b[0], b[1], r, r, 12));
  }
  if (r > 1.5) { add(ellPts(pts[0][0], pts[0][1], r, r, 12)); add(ellPts(pts[pts.length - 1][0], pts[pts.length - 1][1], r, r, 12)); }
  doc.selection.fill(C(hex)); doc.selection.deselect(); if (op != null) ly.opacity = op; return ly;
}

// ---------------------------------------------------------------- TIPO
var TIPO = (function () {
  // escala padrão = TIPO.escala({ base: 34, razao: 1.333 }). Regras em referencias/tipografia.md (irrefutáveis).
  var esc = { numero: 400, titulo: 107, sub: 60, corpo: 34, apoio: 26, legenda: 20 }, info = { base: null, razao: null };
  function caps(s) { return s === s.toUpperCase() && /[A-ZÀ-Ý]/.test(s); }
  // tracking por tamanho: negativo no grande, positivo em rótulo pequeno em caixa alta
  function track(size, s) {
    if (s && caps(s) && size <= 30) return 140;
    if (size >= 200) return -40; if (size >= 100) return -25; if (size >= 56) return -15; if (size >= 36) return -10; return 0;
  }
  function limpa(s) { return s.replace(/\*\*|==|\*|_|~|\^/g, ""); }
  // quebra equilibrada: n linhas de tamanho parecido, sem palavra órfã na última. max = caracteres por linha
  function lenOf(words, a, b) { return limpa(words.slice(a, b).join(" ")).length; }
  // quebra equilibrada: n linhas de tamanho parecido, sem palavra órfã na última. max = caracteres por linha
  function quebrar(texto, max) {
    var out = [], pars = String(texto).split("\n");
    for (var p = 0; p < pars.length; p++) {
      var w = pars[p].split(/\s+/), words = [];
      for (var i = 0; i < w.length; i++) if (w[i].length) words.push(w[i]);
      if (!words.length) continue;
      var tot = limpa(words.join(" ")).length, n = Math.min(words.length, Math.max(1, Math.ceil(tot / max)));
      if (n == 1) { out.push(words.join(" ")); continue; }
      var B = { best: null, cost: 1e12, words: words, alvo: tot / n, max: max };
      dividir(B, 0, n, [], 0);
      if (!B.best) { out.push(words.join(" ")); continue; }
      for (var q = 0; q < B.best.length; q++) out.push(words.slice(B.best[q], q + 1 < B.best.length ? B.best[q + 1] : words.length).join(" "));
    }
    return out;
  }
  // custo = soma dos quadrados do desvio da média + estouro + palavra órfã na última linha
  function dividir(B, start, left, acc, cost) {
    if (cost >= B.cost) return;
    var words = B.words;
    if (left == 1) {
      var L = lenOf(words, start, words.length), c = cost + Math.pow(L - B.alvo, 2) + (L > B.max ? 1e5 : 0);
      var prev = acc.length ? lenOf(words, acc[acc.length - 1], start) : L;
      if (words.length - start == 1 || L < prev * 0.35) c += 5e3;
      if (c < B.cost) { B.cost = c; B.best = acc.concat([start]); }
      return;
    }
    for (var e = start + 1; e <= words.length - (left - 1); e++) {
      var L2 = lenOf(words, start, e); if (L2 > B.max * 1.25 && e > start + 1) break;
      dividir(B, e, left - 1, acc.concat([start]), cost + Math.pow(L2 - B.alvo, 2) + (L2 > B.max ? 1e5 : 0));
    }
  }
  // "**x**" destaque (caixa), "*x*" médio, "_x_" itálico → segmentos do line(); estado continua entre linhas
  // marcação: **x** destaque (caixa/marcador conforme MARCA.estiloDestaque), *x* forte, ~x~ leve, _x_ itálico,
  // ==x== cor de destaque no texto, ^x^ serifa (MARCA.fonteSerif). O estado continua entre linhas.
  function segs(linhas) {
    var st = { hl: false, b: false, it: false, leve: false, cor: false, serif: false, cur: "", out: null }, res = [];
    for (var l = 0; l < linhas.length; l++) {
      var s = linhas[l], i = 0; st.cur = ""; st.out = [];
      while (i < s.length) {
        if (s.substr(i, 2) == "**") { empurra(st); st.hl = !st.hl; i += 2; continue; }
        if (s.substr(i, 2) == "==") { empurra(st); st.cor = !st.cor; i += 2; continue; }
        var ch = s.charAt(i);
        if (ch == "*") { empurra(st); st.b = !st.b; i++; continue; }
        if (ch == "_") { empurra(st); st.it = !st.it; i++; continue; }
        if (ch == "~") { empurra(st); st.leve = !st.leve; i++; continue; }
        if (ch == "^") { empurra(st); st.serif = !st.serif; i++; continue; }
        st.cur += ch; i++;
      }
      empurra(st); res.push(st.out);
    }
    return res;
  }
  function empurra(st) {
    if (!st.cur.replace(/\s/g, "").length) { st.cur = ""; return; }
    var sg = { t: st.cur.replace(/^\s+/, "").replace(/\s+$/, ""), hl: st.hl, b: st.b, forte: st.b, it: st.it, leve: st.leve };
    if (st.cor) sg.c = MARCA.destaque; if (st.serif && MARCA.fonteSerif && MARCA.fonteSerif.length) sg.f = MARCA.fonteSerif;
    st.out.push(sg); st.cur = "";
  }
  // entrelinha (distância entre bases) por tamanho, medida nos PSDs de referência: títulos apertados, corpo aberto
  // entrelinha = tamanho × fator (tipografia.md §3). Ponto de partida 150 % no corpo, fechando conforme o texto cresce.
  function fatorEnt(sz) { return sz >= 100 ? 0.95 : (sz >= 56 ? 1.05 : (sz >= 36 ? 1.3 : 1.5)); }
  // faixa aceita pela checagem [mínimo (abaixo = ERRO, linhas coladas), máximo (acima = aviso, bloco solto)]
  function faixaEnt(sz) { return sz >= 100 ? [0.85, 1.2] : (sz >= 56 ? [0.9, 1.3] : (sz >= 36 ? [1.15, 1.6] : [1.3, 1.8])); }
  // aspa pendurada: a primeira LETRA encosta na margem e a aspa fica para fora, senão a coluna parece torta
  function pendurar(lys) {
    var t = null, i; for (i = 0; i < lys.length; i++) if (lys[i].kind == LayerKind.TEXT && (!t || bndTinta(lys[i])[0] < bndTinta(t)[0])) t = lys[i];
    if (!t) return; var s = t.textItem.contents, b = bndTinta(t), w = b[2] - b[0]; t.textItem.contents = s.substr(1); b = bndTinta(t); w -= b[2] - b[0]; t.textItem.contents = s;
    for (i = 0; i < lys.length; i++) lys[i].translate(-w, 0);
  }
  // ENTRELINHA ÓPTICA (títulos, 56 px ou mais): o que o olho vê é o vão entre a base da linha de cima e o topo das minúsculas
  // (ou das maiúsculas) da de baixo. vão = aperto × média dos dois tamanhos, com peso dobrado para o maior. A altura da letra é medida em cada fonte.
  var alturas = {};
  function alturaLetra(g, fonte, sz, cx) {
    var ch = fonte + (cx ? "|H" : "|x"); if (alturas[ch] == null) { var t = TT(g, cx ? "H" : "x", [fonte], 200, "#000000", 0, 400, { tr: 0, otico: false }), b = bndTinta(t); alturas[ch] = (b[3] - b[1]) / 200; t.remove(); }
    return alturas[ch] * sz;
  }
  function caixaAlta(s) { s = limpa(s); return s === s.toUpperCase(); }   // sem pernas nem acentos no vão: fecha mais
  function textosDe(lys) { var o = [], i; for (i = 0; i < lys.length; i++) if (lys[i].kind == LayerKind.TEXT) o.push(lys[i]); return o; }
  function refLinha(g, lys, s, sz) { var t = textosDe(lys)[0]; s = limpa(s); return alturaLetra(g, t.textItem.font, sz, s === s.toUpperCase()); }
  function selLetra(ly, inter) {
    var d = new ActionDescriptor(), a = new ActionReference(), b = new ActionReference();
    a.putProperty(cTID("Chnl"), cTID("fsel")); b.putEnumerated(cTID("Chnl"), cTID("Chnl"), cTID("Trsp")); b.putIdentifier(cTID("Lyr "), ly.id);
    if (inter) { d.putReference(cTID("null"), b); d.putReference(cTID("With"), a); executeAction(cTID("Intr"), d, DialogModes.NO); }
    else { d.putReference(cTID("null"), a); d.putReference(cTID("T   "), b); executeAction(cTID("setd"), d, DialogModes.NO); }
  }
  // as letras das duas linhas chegam a menos de px uma da outra? (q, g, p contra til, f, l)
  function encosta(la, lb, px) {
    la = textosDe(la); lb = textosDe(lb);
    for (var i = 0; i < la.length; i++) for (var j = 0; j < lb.length; j++) {
      var A = bndTinta(la[i]), B = bndTinta(lb[j]); if (B[1] - A[3] >= px || A[2] + px < B[0] || B[2] + px < A[0]) continue;
      var sim = false; try { selLetra(la[i]); doc.selection.expand(new UnitValue(px, "px")); selLetra(lb[j], true); var q = doc.selection.bounds; sim = q[2].as("px") > q[0].as("px"); } catch (e) { sim = false; }
      doc.selection.deselect(); if (sim) return true;
    }
    return false;
  }
  function fontes(papel) { return (papel == "corpo" || papel == "legenda") ? REG : MED; }
  function tam(papel) { return typeof papel == "number" ? papel : (esc[papel] || esc.corpo); }
  return {
    esc: esc, track: track, quebrar: quebrar, segs: segs,
    // define a escala do carrossel inteiro, uma vez no começo do job: TIPO.escala({ titulo: 110, corpo: 36 })
    // Escala com proporção constante (tipografia.md §2): TIPO.escala({ base: 34, razao: 1.333 })
    //   corpo = base · sub = base×r² · titulo = base×r⁴ · apoio = base÷r · legenda = máx(20, base÷r²). numero fica como está.
    //   Ajuste fino por nível no mesmo objeto: TIPO.escala({ base: 34, razao: 1.333, titulo: 120 }).
    //   Sem base, só troca os níveis passados (modo antigo).
    escala: function (e) {
      if (e.base) {
        var r = e.razao || 1.333, b = e.base; info.base = b; info.razao = r;
        esc.corpo = b; esc.sub = Math.round(b * r * r); esc.titulo = Math.round(b * Math.pow(r, 4));
        esc.apoio = Math.round(b / r); esc.legenda = Math.max(20, Math.round(b / (r * r)));
      }
      for (var k in e) if (k != "base" && k != "razao") esc[k] = e[k];
      var ord = ["titulo", "sub", "corpo", "apoio", "legenda"], txt = [];
      for (var q = 0; q < ord.length; q++) txt.push(ord[q] + " " + esc[ord[q]]);
      try { log("escala tipográfica" + (info.base ? " (base " + info.base + ", razão " + info.razao + ")" : " (manual)") + ": " + txt.join(" · ") + " · numero " + esc.numero); } catch (er) {}
      for (q = 0; q < 3; q++) if (esc[ord[q]] < esc[ord[q + 1]] * 1.15) { try { log("AVISO escala: " + ord[q] + " (" + esc[ord[q]] + ") e " + ord[q + 1] + " (" + esc[ord[q + 1]] + ") com menos de 15 % de diferença"); } catch (er2) {} }
      return esc;
    },
    info: info, fatorEnt: fatorEnt, faixaEnt: faixaEnt,
    // tamanhos oficiais da escala (para a checagem)
    tam: tam,   // TIPO.tam("titulo") devolve o px do nível (para TT e objetos)
    niveis: function () { var o = []; for (var k in esc) o.push(esc[k]); return o; },
    aperto: 0.37,   // vão visível entre linhas de título ÷ tamanho. Um só no carrossel inteiro
    alturaLetra: alturaLetra,
    // linha de base do apoio que vem embaixo de um título: vão visível 1,35× o de dentro do título (1,7× se o bloco de cima é caixa alta, que fecha mais). y = base do título
    sob: function (g, y, papelTitulo, papelApoio, fonte) { var a = tam(papelTitulo), b = tam(papelApoio); return Math.round(y + (TIPO.ultCaixa ? 1.1 : 1.35) * TIPO.aperto * a + alturaLetra(g, F([].concat(fonte)), b, false)); },
    blocos: [], reg: {}, nreg: 0,   // reg: id da camada → número do bloco (o rigor.py cobra que linha empilhada venha daqui)
    // uma linha de texto num papel da escala. o: {c, b, it, tr, right, center, op, name}
    t: function (g, papel, s, x, y, o) {
      o = o || {}; var size = tam(papel); if (papel == "apoio") s = s.toUpperCase();
      var f = o.b ? MED : (o.b === false ? REG : fontes(papel));
      return TT(g, s, f, size, o.c || MARCA.tinta, x, y, { tr: o.tr != null ? o.tr : track(size, s), it: o.it, right: o.right, center: o.center, op: o.op, name: o.name || (papel + ": " + limpa(s)).substr(0, 30) });
    },
    // bloco com quebra equilibrada e marcação. o: {max (caracteres/linha), linhas (quebra manual), tamanhos ([papel ou px por linha]),
    //   fontes ([lista de fontes por linha]), cores ([cor por linha]); aspa de abertura fica pendurada para fora da margem sozinha;
    //   ent (fator de entrelinha), c, b, alinhar: "esq"|"centro", tr}. Devolve o y da última linha (base).
    // Ex.: TIPO.bloco(g, "titulo", "", x, y, { linhas: ["~Você é nosso convidado para a~", "*Marca 2026*"], tamanhos: ["sub", "titulo"] })
    bloco: function (g, papel, texto, x, y, o) {
      o = o || {}; var size = tam(papel);
      if (papel == "apoio") texto = texto.toUpperCase();
      var ls = o.linhas || quebrar(texto, o.max || Math.round(980 / (size * 0.52))), sg = segs(ls), yy = y, antes = null, szA = 0; TIPO.nreg++;
      for (var i = 0; i < sg.length; i++) {
        var sz = o.tamanhos && o.tamanhos[i] != null ? tam(o.tamanhos[i]) : size;
        var otica = i > 0 && !o.ent && !o.lead && Math.max(sz, szA) >= 56;
        if (i > 0 && !otica) { var passo = o.lead ? o.lead : Math.round(sz * (o.ent || fatorEnt(sz))); yy += passo; TIPO.blocos.push({ x: x, sz: sz, fator: passo / sz, txt: limpa(ls[0]).substr(0, 28) }); }
        var arr = [];
        for (var k = 0; k < sg[i].length; k++) { var q = sg[i][k]; arr.push({ t: q.t, hl: q.hl, b: q.b, forte: q.forte, it: q.it, leve: q.leve, c: q.c, f: (o.fontes && o.fontes[i]) || q.f }); }
        var n0 = g.layers.length, op = { c: (o.cores && o.cores[i]) || o.c || MARCA.tinta, b: o.b == null ? (fontes(papel) == MED) : o.b, tr: o.tr != null ? o.tr : track(sz, ls[i]), estilo: o.estilo };
        if (o.alinhar == "centro") lineC(g, x, yy, arr, sz, op); else line(g, x, yy, arr, sz, op);
        var novas = [], nv; for (nv = 0; nv < g.layers.length - n0; nv++) novas.push(g.layers[nv]);
        if (o.alinhar != "centro" && /^[“"‘«]/.test(limpa(ls[i]))) pendurar(novas);
        TIPO.ultCaixa = caixaAlta(ls[i]);
        if (otica) {   // ATENÇÃO: no ExtendScript, a ? b : c ? d : e sem parênteses é lido como (a ? b : c) ? d : e
          var desce = Math.round(TIPO.aperto * (caixaAlta(ls[i]) ? 0.65 : (Math.max(szA, sz) < 100 ? 1.15 : 1)) * (2 * Math.max(szA, sz) + Math.min(szA, sz)) / 3 + refLinha(g, novas, ls[i], sz)), px = Math.round(0.11 * Math.max(sz, szA)), vz = 0;
          for (nv = 0; nv < novas.length; nv++) novas[nv].translate(0, desce);
          while (vz < 30 && encosta(antes, novas, px)) { for (nv = 0; nv < novas.length; nv++) novas[nv].translate(0, 4); desce += 4; vz++; }
          yy += desce;
        }
        antes = novas; szA = sz;
        for (nv = 0; nv < novas.length; nv++) TIPO.reg[novas[nv].id] = TIPO.nreg;
      }
      return yy;
    }
  };
})();

// ---------------------------------------------------------------- OBJ
var OBJ = (function () {
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function grp(g, nome) { var s = g.layerSets.add(); s.name = "OBJ · " + nome; return s; }
  function girar(s, rot) { if (rot) { try { s.rotate(rot, AnchorPosition.MIDDLECENTER); } catch (e) { log("AVISO girar " + s.name + ": " + e.message); } } return s; }
  function rotPts(pts, cx, cy, deg) {
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), o = [];
    for (var i = 0; i < pts.length; i++) { var dx = pts[i][0] - cx, dy = pts[i][1] - cy; o.push([cx + dx * c - dy * s, cy + dx * s + dy * c]); }
    return o;
  }
  // sombra (3.0, diagramacao.md §8): objeto FLUTUANDO não tem sombra (regra "nunca sombra projetada") e a função devolve null.
  // Papel APOIADO na mesa (o.contato) ganha só a sombra de contato: colada na borda (3 px), curta, no tom da cena
  // (nunca preto), em Multiplicação. o: {contato, sobre (cor da superfície), op}
  function sombra(s, pts, o) {
    o = o || {}; if (!o.contato) return null;
    var p = []; for (var i = 0; i < pts.length; i++) p.push([pts[i][0], pts[i][1] + 3]);
    var cor = typeof corSombra == "function" ? corSombra(o.sobre || MARCA.papel || "#3A3026", 0.75) : "#2A241E";
    var ly = fill(s, p, cor, "SOMBRA contato", o.op == null ? 45 : o.op); ly.applyGaussianBlur(5); ly.blendMode = BlendMode.MULTIPLY; return ly;
  }
  function dash(s, x1, y1, x2, y2, w, d, gap, hex, name) {
    var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy * w / 2, ny = ux * w / 2, rs = [];
    for (var t = 0; t < L; t += d + gap) {
      var e = Math.min(L, t + d), a = [x1 + ux * t, y1 + uy * t], b = [x1 + ux * e, y1 + uy * e];
      rs.push([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
    }
    var ly = newLayer(s, name || "TRACEJADO"); multiSel(rs); doc.selection.fill(C(hex)); doc.selection.deselect(); return ly;
  }
  function larg(ly) { var b = bnd(ly); return b[2] - b[0]; }

  return {
    girar: girar, rotPts: rotPts, sombra: sombra, semente: function (n) { seed = n || 7; },
    tracejado: function (g, x1, y1, x2, y2, o) { o = o || {}; return dash(g, x1, y1, x2, y2, o.w || 2, o.dash || 10, o.gap || 8, o.cor || MARCA.tinta, o.name); },

    // RECIBO / cupom fiscal com serrilha embaixo. o: {titulo, sub, itens:[[a,b]], total:[a,b], rodape, size, papel, tinta, rot, sombra}
    // devolve {grupo, l, t, r, b}
    recibo: function (g, l, t, w, o) {
      o = o || {}; var s = grp(g, "recibo"), sz = o.size || 24, ld = Math.round(sz * 1.55), pad = Math.round(sz * 1.7), tinta = o.tinta || "#161616";
      var n = (o.itens || []).length, h = pad + (o.titulo ? ld * 1.3 : 0) + (o.sub ? ld : 0) + ld * 0.9 + n * ld + ld * 0.9 + (o.total ? ld * 1.4 : 0) + (o.rodape ? ld * 1.4 : 0) + pad;
      var r = l + w, b = t + h, dente = 22, p = [[l, t], [r, t], [r, b]];
      for (var x = r; x > l; x -= dente) { p.push([Math.max(l, x - dente / 2), b - 11]); p.push([Math.max(l, x - dente), b]); }
      p.push([l, b]);
      if (o.sombra !== false) sombra(s, p, { contato: true, sobre: o.sobre });   // papel apoiado
      fill(s, p, o.papel || "#FFFFFF", "PAPEL");
      var y = t + pad + sz, cx = l + w / 2;
      if (o.titulo) { TT(s, o.titulo, MONOB, sz * 1.15, tinta, cx, y, { center: true, tr: 60 }); y += ld * 1.3; }
      if (o.sub) { TT(s, o.sub, MONO, sz * 0.9, tinta, cx, y, { center: true, tr: 0, op: 80 }); y += ld; }
      dash(s, l + pad, y - sz * 0.35, r - pad, y - sz * 0.35, 2, 9, 7, "#9A9A9A"); y += ld * 0.9;
      for (var i = 0; i < n; i++) {
        TT(s, o.itens[i][0], MONO, sz, tinta, l + pad, y, { tr: 0 });
        TT(s, String(o.itens[i][1]), MONO, sz, tinta, r - pad, y, { tr: 0, right: true }); y += ld;
      }
      dash(s, l + pad, y - sz * 0.6, r - pad, y - sz * 0.6, 2, 9, 7, "#9A9A9A"); y += ld * 0.6;
      if (o.total) { TT(s, o.total[0], MONOB, sz * 1.25, tinta, l + pad, y + sz * 0.3, { tr: 0 }); TT(s, String(o.total[1]), MONOB, sz * 1.25, tinta, r - pad, y + sz * 0.3, { tr: 0, right: true }); y += ld * 1.4; }
      if (o.rodape) TT(s, o.rodape, MONO, sz * 0.85, tinta, cx, y + sz * 0.3, { center: true, tr: 40, op: 70 });
      girar(s, o.rot); return { grupo: s, l: l, t: t, r: r, b: b };
    },

    // TICKET / ingresso com picote e canhoto. o: {titulo, linhas:[], canhoto, cor, tinta, destaque, rot, codigo:true}
    ticket: function (g, l, t, w, h, o) {
      o = o || {}; var s = grp(g, "ticket"), cor = o.cor || "#FFFFFF", tinta = o.tinta || MARCA.tinta, dx = l + w * 0.72, rad = Math.min(26, h * 0.12);
      var p = rrPts(l, t, l + w, t + h, 18);
      if (o.sombra !== false) sombra(s, p, { contato: true, sobre: o.sobre });   // papel apoiado
      var base = fill(s, p, cor, "TICKET");
      doc.activeLayer = base; doc.selection.select(ellPts(dx, t, rad, rad, 36)); doc.selection.select(ellPts(dx, t + h, rad, rad, 36), SelectionType.EXTEND); doc.selection.clear(); doc.selection.deselect();
      dash(s, dx, t + rad + 10, dx, t + h - rad - 10, 2.5, 10, 8, tinta, "PICOTE").opacity = 45;
      if (o.destaque) fill(s, rectPts(l, t, l + 18, t + h), o.destaque, "FAIXA");
      var pad = Math.round(h * 0.13);
      if (o.titulo) TT(s, o.titulo, MED, Math.round(h * 0.2), tinta, l + pad + 18, t + pad + h * 0.17, { tr: -20 });
      for (var i = 0; o.linhas && i < o.linhas.length; i++) TT(s, o.linhas[i], REG, Math.round(h * 0.085), tinta, l + pad + 18, t + pad + h * 0.34 + i * h * 0.12, { tr: 20, op: 80 });
      if (o.canhoto) { var c = TT(s, o.canhoto, MED, Math.round(h * 0.11), tinta, 0, 0, { tr: 120 }); c.rotate(-90); var cb = bnd(c); c.translate((dx + l + w) / 2 - (cb[0] + cb[2]) / 2, t + h / 2 - (cb[1] + cb[3]) / 2); }
      if (o.codigo !== false) this.codigoBarras(s, l + pad + 18, t + h - pad - h * 0.14, w * 0.4, h * 0.14, { cor: tinta });
      girar(s, o.rot); return { grupo: s, l: l, t: t, r: l + w, b: t + h };
    },

    // ETIQUETA de produto/preço com furo e cordão. o: {cor, tinta, size, cordao:true, rot}
    etiqueta: function (g, x, y, texto, o) {
      o = o || {}; var s = grp(g, "etiqueta"), sz = o.size || 34, h = Math.round(sz * 2.1), tinta = o.tinta || MARCA.tinta;
      var tx = TT(s, texto, MED, sz, tinta, x + h * 0.95, y + h / 2 + sz * 0.36, { tr: -10, name: "ETIQUETA-TEXTO" }), tw = larg(tx);
      var r = x + h * 0.95 + tw + sz * 0.8, p = [[x, y + h / 2], [x + h * 0.45, y], [r, y], [r, y + h], [x + h * 0.45, y + h]];
      var sh = sombra(s, p, { contato: true, sobre: o.sobre }); var f = fill(s, p, o.cor || "#F1E6CF", "ETIQUETA");
      doc.activeLayer = f; doc.selection.select(ellPts(x + h * 0.42, y + h / 2, sz * 0.2, sz * 0.2, 24)); doc.selection.clear(); doc.selection.deselect();
      if (sh) sh.move(tx, ElementPlacement.PLACEAFTER); f.move(tx, ElementPlacement.PLACEAFTER); if (sh) sh.move(f, ElementPlacement.PLACEAFTER);
      if (o.cordao !== false) traco(s, [[x + h * 0.42, y + h / 2], [x + h * 0.1, y + h * 0.1], [x - h * 0.2, y - h * 0.5], [x - h * 0.25, y - h * 1.1]], 2.5, o.corCordao || "#6B5B45", "CORDAO");
      girar(s, o.rot); return { grupo: s, l: x, t: y, r: r, b: y + h };
    },

    // CARIMBO com borda dupla. o: {sub, cor, forma: "ret"|"circ", size, rot (padrão -8), op, multiplicar (fundo claro)}
    carimbo: function (g, cx, cy, texto, o) {
      o = o || {}; var s = grp(g, "carimbo"), cor = o.cor || "#D2261C", sz = o.size || 54, txt = texto.toUpperCase();
      var tx = TT(s, txt, MED, sz, cor, cx, cy + sz * 0.36 - (o.sub ? sz * 0.32 : 0), { center: true, tr: 60, name: "CARIMBO-TEXTO" });
      if (o.sub) TT(s, o.sub.toUpperCase(), MED, sz * 0.34, cor, cx, cy + sz * 0.62, { center: true, tr: 160 });
      var b = bnd(tx), hw = (b[2] - b[0]) / 2 + sz * 0.55, hh = sz * (o.sub ? 1.05 : 0.8);
      if (o.forma == "circ") { var R = Math.max(hw, hh) + sz * 0.2; stroke(s, ellPts(cx, cy, R, R, 96), cor, 5, "BORDA-1"); stroke(s, ellPts(cx, cy, R - 12, R - 12, 96), cor, 2, "BORDA-2"); }
      else { stroke(s, rrPts(cx - hw, cy - hh, cx + hw, cy + hh, 8), cor, 6, "BORDA-1"); stroke(s, rrPts(cx - hw + 12, cy - hh + 12, cx + hw - 12, cy + hh - 12, 4), cor, 2, "BORDA-2"); }
      s.opacity = o.op || 88; if (o.multiplicar !== false) s.blendMode = BlendMode.MULTIPLY;
      girar(s, o.rot == null ? -8 : o.rot); return { grupo: s };
    },

    // TABELA. linhas = [[cab1, cab2], [a, b], ...]. o: {cols:[0.6,0.4], size, cab:true, tinta, fio, destaque: índice da linha, alinhar:["esq","dir"]}
    // devolve o y de baixo
    tabela: function (g, l, t, w, linhas, o) {
      o = o || {}; var s = grp(g, "tabela"), sz = o.size || 30, ld = o.lead || Math.round(sz * 2.2), tinta = o.tinta || MARCA.tinta, fio = o.fio || tinta;
      var cols = o.cols, nc = linhas[0].length, i, j;
      if (!cols) { cols = []; for (j = 0; j < nc; j++) cols.push(1 / nc); }
      var y = t;
      for (i = 0; i < linhas.length; i++) {
        var cab = i == 0 && o.cab !== false, x = l, size = cab ? Math.round(sz * 0.62) : sz;
        if (o.destaque === i) fill(s, rectPts(l - 14, y, l + w + 14, y + ld), MARCA.destaque, "LINHA-DESTAQUE", 100);
        for (j = 0; j < nc; j++) {
          var cw = cols[j] * w, dir = o.alinhar ? o.alinhar[j] == "dir" : (j == nc - 1 && nc > 1);
          var txt = String(linhas[i][j]); if (cab) txt = txt.toUpperCase();
          var cor = o.destaque === i ? MARCA.textoNoDestaque : tinta;
          TT(s, txt, cab || (o.destaque === i) ? MED : REG, size, cor, dir ? x + cw : x, y + ld / 2 + size * 0.36, { right: dir, tr: cab ? 140 : 0, op: cab ? 65 : 100 });
          x += cw;
        }
        y += ld; fill(s, rectPts(l, y - 1, l + w, y + 0.5), fio, "FIO", cab ? 60 : 18);
      }
      return y;
    },

    // CELULAR (moldura genérica). o: {tela: cor, imagem: caminho, fx, fy, rot}. devolve {grupo, tela:[l,t,r,b], raio}
    celular: function (g, l, t, w, o) {
      o = o || {}; var s = grp(g, "celular"), h = Math.round(w * 2.05), R = w * 0.16, in_ = w * 0.035, r = l + w, b = t + h;
      var corpo = rrPts(l, t, r, b, R);
      // celular flutuando: sem sombra (regra)
      fill(s, corpo, "#0C0C0E", "CORPO"); stroke(s, corpo, "#3A3A40", 3, "ARO");
      var tl = l + in_, tt = t + in_, tr = r - in_, tb = b - in_, rt = R - in_, tela = rrPts(tl, tt, tr, tb, rt);
      if (o.imagem) IMG(s, o.imagem, tl, tt, tr, tb, { clip: tela, fx: o.fx, fy: o.fy, name: "TELA" });
      else fill(s, tela, o.tela || "#FFFFFF", "TELA");
      var iw = w * 0.3, ih = w * 0.085, iy = tt + w * 0.035; fill(s, rrPts(l + w / 2 - iw / 2, iy, l + w / 2 + iw / 2, iy + ih, ih / 2), "#000000", "ILHA");
      girar(s, o.rot); return { grupo: s, tela: [tl, tt, tr, tb], raio: rt };
    },

    // JANELA de navegador. o: {url, escuro, imagem, fx, fy, rot}. devolve {grupo, area:[l,t,r,b]}
    janela: function (g, l, t, r, b, o) {
      o = o || {}; var s = grp(g, "janela"), bar = 64, esc = o.escuro, p = rrPts(l, t, r, b, 20);
      // janela flutuando: sem sombra (regra)
      fill(s, p, esc ? "#1E1E22" : "#FFFFFF", "JANELA");
      fill(s, rectPts(l, t + bar, r, b - 20), esc ? "#141417" : "#F6F6F4", "CONTEUDO");
      var cs = ["#FF5F57", "#FEBC2E", "#28C840"]; for (var i = 0; i < 3; i++) fill(s, ellPts(l + 34 + i * 26, t + bar / 2, 8, 8, 24), cs[i], "BOTAO-" + (i + 1));
      if (o.url) { var uw = Math.min(520, (r - l) * 0.55), ux = (l + r) / 2 - uw / 2; fill(s, rrPts(ux, t + 14, ux + uw, t + bar - 14, 18), esc ? "#2C2C31" : "#EDEDEB", "URL"); TT(s, o.url, REG, 19, esc ? "#BDBDC4" : "#5A5A60", (l + r) / 2, t + bar / 2 + 7, { center: true, tr: 0, name: "URL-TEXTO" }); }
      fill(s, rectPts(l, t + bar - 1, r, t + bar), esc ? "#000000" : "#DADAD6", "DIVISA");
      var a = [l, t + bar, r, b];
      if (o.imagem) IMG(s, o.imagem, a[0], a[1], a[2], a[3], { clip: rrPts(l, t + bar, r, b, 20).slice(0), fx: o.fx, fy: o.fy, name: "PAGINA" });
      girar(s, o.rot); return { grupo: s, area: a };
    },

    // CARD de app / notificação. o: {app, titulo, texto, hora, icone (cor), escuro, rot}
    cardApp: function (g, l, t, w, o) {
      o = o || {}; var s = grp(g, "cardApp"), esc = o.escuro, h = o.texto ? 170 : 128, p = rrPts(l, t, l + w, t + h, 30);
      // card de app flutuando: sem sombra (regra)
      fill(s, p, esc ? "#1F1F23" : "#FFFFFF", "CARD", esc ? 100 : 96);
      fill(s, rrPts(l + 26, t + 26, l + 90, t + 90, 16), o.icone || MARCA.destaque, "ICONE");
      var c1 = esc ? "#FFFFFF" : "#111111", c2 = esc ? "#9C9CA3" : "#7A7A80";
      TT(s, (o.app || "APP").toUpperCase(), MED, 18, c2, l + 112, t + 46, { tr: 80 });
      if (o.hora) TT(s, o.hora, REG, 20, c2, l + w - 28, t + 46, { right: true, tr: 0 });
      TT(s, o.titulo || "", MED, 30, c1, l + 112, t + 86, { tr: -10 });
      if (o.texto) TT(s, o.texto, REG, 28, c2, l + 112, t + 128, { tr: 0 });
      girar(s, o.rot); return { grupo: s, l: l, t: t, r: l + w, b: t + h };
    },

    // POST-IT. texto = string (quebra sozinha) ou array de linhas. o: {cor, tinta, size, fonte, rot (padrão -3)}
    postit: function (g, l, t, lado, texto, o) {
      o = o || {}; var s = grp(g, "postit"), r = l + lado, b = t + lado, sz = o.size || Math.round(lado / 9);
      sombra(s, rectPts(l, t, r, b), { contato: true, sobre: o.sobre });   // papel apoiado
      fill(s, rectPts(l, t, r, b), o.cor || "#FFE45C", "PAPEL");
      fill(s, rectPts(l, t, r, t + lado * 0.1), "#000000", "COLA", 5);
      var ls = typeof texto == "string" ? TIPO.quebrar(texto, Math.max(6, Math.round(lado * 0.82 / (sz * 0.52)))) : texto;
      for (var i = 0; i < ls.length; i++) TT(s, ls[i], o.fonte || MED, sz, o.tinta || "#1A1A1A", l + lado * 0.1, t + lado * 0.22 + sz + i * sz * 1.25, { tr: -10 });
      girar(s, o.rot == null ? -3 : o.rot); return { grupo: s, l: l, t: t, r: r, b: b };
    },

    // FOTO IMPRESSA com borda de papel e sombra real (polaroid com o.base). o: {borda, base, legenda, papel, fx, fy, bw, rot}
    fotoImpressa: function (g, path, l, t, w, h, o) {
      o = o || {}; var s = grp(g, "fotoImpressa"), bd = o.borda == null ? 22 : o.borda, base = o.base == null ? bd : o.base, r = l + w, b = t + h, p = rectPts(l, t, r, b);
      sombra(s, p, { contato: true, sobre: o.sobre });   // foto impressa apoiada
      fill(s, p, o.papel || "#FBFAF6", "PAPEL");
      IMG(s, path, l + bd, t + bd, r - bd, b - base, { fx: o.fx, fy: o.fy, bw: o.bw, name: "FOTO" });
      if (o.legenda) TT(s, o.legenda, o.fonte || REG, Math.min(30, base * 0.34), o.tinta || "#2A2A2A", l + bd, b - base / 2 + 10, { tr: 0, name: "LEGENDA" });
      girar(s, o.rot); return { grupo: s, l: l, t: t, r: r, b: b };
    },

    // FITA adesiva semitransparente com pontas serrilhadas. o: {h, cor, op, rot}
    fita: function (g, cx, cy, w, o) {
      o = o || {}; var h = o.h || 48, l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, k, n = 6;
      var pts = []; for (k = 0; k <= n; k++) pts.push([l + (k % 2 ? 6 : 0), t + h * k / n]);
      for (k = n; k >= 0; k--) pts.push([r - (k % 2 ? 6 : 0), t + h * k / n]);
      var ly = fill(g, rotPts(pts, cx, cy, o.rot == null ? -6 : o.rot), o.cor || "#EFE6CC", "FITA", o.op || 78); return ly;
    },

    // BARRAS nativas. dados = [[rótulo, valor], ...]. o: {vertical, destaque: i, cor, corDestaque, tinta, size, sufixo, trilho, max}
    barras: function (g, l, t, w, h, dados, o) {
      o = o || {}; var s = grp(g, "barras"), n = dados.length, mx = o.max || 0, i, tinta = o.tinta || MARCA.tinta, sz = o.size || 28, suf = o.sufixo || "";
      for (i = 0; i < n; i++) mx = Math.max(mx, dados[i][1]);
      for (i = 0; i < n; i++) {
        var on = o.destaque === i, cor = on ? (o.corDestaque || MARCA.destaque) : (o.cor || tinta), v = dados[i][1] / mx;
        if (!o.vertical) {
          var rh = h / n, y = t + i * rh, bh = Math.max(14, rh * 0.36), by = y + rh * 0.42;
          TT(s, dados[i][0], on ? MED : REG, sz, tinta, l, by - sz * 0.45, { tr: 0, op: on ? 100 : 75 });
          TT(s, dados[i][1] + suf, MED, sz, tinta, l + w, by - sz * 0.45, { right: true, tr: -10 });
          if (o.trilho !== false) fill(s, rrPts(l, by, l + w, by + bh, bh / 2), tinta, "TRILHO", 8);
          fill(s, rrPts(l, by, l + Math.max(bh, w * v), by + bh, bh / 2), cor, "BARRA-" + (i + 1), on ? 100 : 55);
        } else {
          var cw = w / n, bw = cw * 0.56, x = l + i * cw + (cw - bw) / 2, bh2 = (h - sz * 3) * v, top = t + h - sz * 1.6 - bh2;
          fill(s, rrPts(x, top, x + bw, t + h - sz * 1.6, Math.min(12, bw / 4)), cor, "BARRA-" + (i + 1), on ? 100 : 55);
          TT(s, dados[i][1] + suf, MED, sz, tinta, x + bw / 2, top - sz * 0.5, { center: true, tr: -10 });
          TT(s, dados[i][0], REG, sz * 0.8, tinta, x + bw / 2, t + h - sz * 0.3, { center: true, tr: 0, op: 75 });
        }
      }
      return { grupo: s };
    },

    // PROPORÇÃO: barra empilhada. partes = [[rótulo, valor, cor?], ...]. o: {size, tinta, gap}
    proporcao: function (g, l, t, w, h, partes, o) {
      o = o || {}; var s = grp(g, "proporcao"), tot = 0, i, x = l, gap = o.gap == null ? 6 : o.gap, tinta = o.tinta || MARCA.tinta, sz = o.size || 26;
      var pal = [MARCA.destaque, tinta, MARCA.tinta2, MARCA.muted, "#D9D6CF"];
      for (i = 0; i < partes.length; i++) tot += partes[i][1];
      for (i = 0; i < partes.length; i++) {
        var pw = (w - gap * (partes.length - 1)) * partes[i][1] / tot;
        fill(s, rectPts(x, t, x + pw, t + h), partes[i][2] || pal[i % pal.length], "PARTE-" + (i + 1));
        if (pw > sz * 2.2) { TT(s, Math.round(partes[i][1] / tot * 100) + "%", MED, sz * 1.5, tinta, x, t + h + sz * 2, { tr: -20 }); TT(s, partes[i][0], REG, sz, tinta, x, t + h + sz * 3.4, { tr: 0, op: 75 }); }
        x += pw + gap;
      }
      return { grupo: s };
    },

    // MATRIZ de pontos (ex.: 100 pontos, 3 acesos). ligados = número (os primeiros) ou lista de índices. o: {cor, corOn, op}
    matrizPontos: function (g, l, t, cols, rows, passo, raio, ligados, o) {
      o = o || {}; var s = grp(g, "matrizPontos"), on = [], off = [], i, set = {};
      if (typeof ligados == "number") { for (i = 0; i < ligados; i++) set[i] = 1; } else for (i = 0; i < ligados.length; i++) set[ligados[i]] = 1;
      for (i = 0; i < cols * rows; i++) { var p = ellPts(l + (i % cols) * passo + raio, t + Math.floor(i / cols) * passo + raio, raio, raio, 20); (set[i] ? on : off).push(p); }
      if (off.length) { var a = newLayer(s, "PONTOS"); multiSel(off); doc.selection.fill(C(o.cor || MARCA.tinta)); doc.selection.deselect(); a.opacity = o.op || 18; }
      if (on.length) { newLayer(s, "PONTOS-ACESOS"); multiSel(on); doc.selection.fill(C(o.corOn || MARCA.destaque)); doc.selection.deselect(); }
      return { grupo: s };
    },

    codigoBarras: function (g, l, t, w, h, o) {
      o = o || {}; var rs = [], x = l; seed = o.semente || 11;
      while (x < l + w) { var bw = 2 + Math.floor(rnd() * 3) * 2; if (x + bw > l + w) break; rs.push(rectPts(x, t, x + bw, t + h)); x += bw + 2 + Math.floor(rnd() * 3) * 2; }
      var ly = newLayer(g, "CODIGO-BARRAS"); multiSel(rs); doc.selection.fill(C(o.cor || "#111111")); doc.selection.deselect(); return ly;
    },

    // CÍRCULO À MÃO em volta de algo (passa um pouco do fechamento). o: {cor, w, rot, voltas}
    circuloMao: function (g, cx, cy, rx, ry, o) {
      o = o || {}; seed = o.semente || 3; var pts = [], a0 = -2.2 + rnd() * 0.4, T = Math.PI * 2 * (o.voltas || 1.12), n = 110, f = rnd() * 6;
      for (var i = 0; i <= n; i++) {
        var u = i / n, a = a0 + T * u, k = 1 + 0.035 * Math.sin(3 * a + f) + 0.06 * u;
        pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
      }
      if (o.rot) pts = rotPts(pts, cx, cy, o.rot);
      return traco(g, pts, o.w || 6, o.cor || MARCA.destaque, "CIRCULO-MAO");
    },
    // SUBLINHADO À MÃO, levemente ondulado. o: {cor, w}
    sublinhadoMao: function (g, x1, x2, y, o) {
      o = o || {}; seed = o.semente || 5; var pts = [], n = 40;
      for (var i = 0; i <= n; i++) { var u = i / n; pts.push([x1 + (x2 - x1) * u, y + Math.sin(u * 5.5 + 1) * 3 + (u - 0.5) * 8 * (rnd() * 0.3 + 0.85)]); }
      return traco(g, pts, o.w || 6, o.cor || MARCA.destaque, "SUBLINHADO-MAO");
    },
    // SETA À MÃO por pontos de controle [[x,y], [x,y], [x,y]] (curva suave) com ponta. o: {cor, w, ponta}
    setaMao: function (g, ctrl, o) {
      o = o || {}; var pts = [], i, cor = o.cor || MARCA.destaque, w = o.w || 5;
      if (ctrl.length == 2) pts = ctrl;
      else for (i = 0; i <= 60; i++) {
        var u = i / 60, a = ctrl[0], b = ctrl[1], c = ctrl[2];
        pts.push([(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]]);
      }
      var s = grp(g, "setaMao"); traco(s, pts, w, cor, "SETA-CORPO");
      var e = pts[pts.length - 1], q = pts[Math.max(0, pts.length - 4)], ang = Math.atan2(e[1] - q[1], e[0] - q[0]), L = o.ponta || 34;
      traco(s, [[e[0] - L * Math.cos(ang - 0.5), e[1] - L * Math.sin(ang - 0.5)], e, [e[0] - L * Math.cos(ang + 0.5), e[1] - L * Math.sin(ang + 0.5)]], w, cor, "SETA-PONTA");
      return { grupo: s };
    },

    // COTA técnica entre dois pontos com rótulo. o: {cor, size, lado (1 em cima, -1 embaixo)}
    cota: function (g, x1, y1, x2, y2, texto, o) {
      o = o || {}; var s = grp(g, "cota"), cor = o.cor || MARCA.anotacao, sz = o.size || 22, L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
      var ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux, k = 14;
      traco(s, [[x1, y1], [x2, y2]], 2, cor, "COTA-LINHA");
      traco(s, [[x1 + nx * k, y1 + ny * k], [x1 - nx * k, y1 - ny * k]], 2, cor, "COTA-PONTA");
      traco(s, [[x2 + nx * k, y2 + ny * k], [x2 - nx * k, y2 - ny * k]], 2, cor, "COTA-PONTA");
      if (texto) {
        var lado = o.lado || 1, mx = (x1 + x2) / 2 - nx * lado * (sz * 1.2), my = (y1 + y2) / 2 - ny * lado * (sz * 1.2);
        var tx = TT(s, texto, MED, sz, cor, 0, 0, { tr: 40, name: "COTA-TEXTO" }), ang = Math.atan2(uy, ux) * 180 / Math.PI;
        if (Math.abs(ang) > 90) ang += 180; if (ang) tx.rotate(ang);
        var b = bnd(tx); tx.translate(mx - (b[0] + b[2]) / 2, my - (b[1] + b[3]) / 2);
      }
      return { grupo: s };
    },
    // RÉGUA com marcações. o: {vertical, passo (px por marca), cada (número a cada n marcas), cor, unidade, numeros:true}
    regua: function (g, l, t, comp, o) {
      o = o || {}; var s = grp(g, "regua"), passo = o.passo || 12, cada = o.cada || 10, cor = o.cor || MARCA.tinta, rs = [], v = o.vertical, i, n = Math.floor(comp / passo);
      for (i = 0; i <= n; i++) {
        var len = i % cada == 0 ? 30 : (i % (cada / 2) == 0 ? 20 : 11), p = i * passo;
        rs.push(v ? rectPts(l, t + p, l + len, t + p + 2) : rectPts(l + p, t, l + p + 2, t + len));
        if (o.numeros !== false && i % cada == 0) TT(s, (i / cada) + (i == 0 && o.unidade ? " " + o.unidade : ""), REG, 16, cor, v ? l + 38 : l + p + 1, v ? t + p + 6 : t + 50, { tr: 0, op: 70, center: !v, name: "REGUA-NUM" });
      }
      rs.push(v ? rectPts(l, t, l + 2, t + n * passo + 2) : rectPts(l, t, l + n * passo + 2, t + 2));
      var ly = newLayer(s, "MARCAS"); multiSel(rs); doc.selection.fill(C(cor)); doc.selection.deselect(); ly.opacity = 80;
      return { grupo: s };
    }
  };
})();
