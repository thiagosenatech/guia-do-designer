# Checagem de rigor: mede a ARTE PRONTA (geometria e pixels), não o nome das camadas. Nada aqui se libera renomeando camada.
# Roda sozinha depois de cada job (previas.py). Lê textos.json e fundo.jpg (gravados pela previa()), previa.jpg, plano.md e job.jsx,
# e junta o resultado à checagem.txt. Regras: diagramacao.md, tipografia.md, layouts.md.  Uso avulso: python3 rigor.py "<pasta>"
import hashlib, io, json, os, re, sys
from PIL import Image, ImageChops, ImageFilter
W, H, M = 1080, 1350, 96
CHROME = re.compile(r"^(CABECALHO|PAG-|ROTULO-CANTO|RODAPE|ARRASTA|LOGO|SIMBOLO)")
ROTULO = re.compile(r"^(CHIP|ETIQUETA|CREDITO|APOIO|LEGENDA|URL|COTA|REGUA|ROTULO)")
MARCO = "--- rigor (mede a arte, não os nomes)"

def ler(p): return io.open(p, encoding="utf-8-sig").read() if os.path.isfile(p) else ""
def selo(pasta): return hashlib.sha1(open(os.path.join(pasta, "previa.jpg"), "rb").read()).hexdigest()[:8]
def lum(c):
    v = [x / 255.0 for x in c]; v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def razao(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True); return (a + .05) / (b + .05)
def dist(a, b): return max(abs(a[i] - b[i]) for i in range(3))

def tabela(txt):   # linhas "| 1 | ... |" de um .md
    o = {}
    for l in txt.splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if l.strip().startswith("|") and re.match(r"^\d+$", c[0]): o[int(c[0])] = c
    return o

def plano(pasta, n, erros):
    t = ler(os.path.join(pasta, "plano.md"))
    if not t: erros.append("plano: falta plano.md (passo 4). Sem plano slide a slide não se monta (modelo em marca/plano_modelo.md)"); return
    for campo in ("Conceito", "Cores", "Profundidade", "Continuidade"):
        m = re.search(r"^\W*" + campo + r"\W*:\W*(.+)$", t, re.M | re.I)
        if not m or len(m.group(1).strip()) < 12: erros.append("plano: falta preencher \"%s:\"" % campo)
    tb = tabela(t); esq, rit = [], []
    for i in range(1, n + 1):
        c = tb.get(i)
        if not c or len(c) < 5 or any(len(x) < 1 for x in c[1:5]): erros.append("plano: slide %d sem esqueleto, ênfase, ritmo (R ou L) e texto" % i); continue
        esq.append(c[1].lower()); rit.append(c[3].upper()[:1])
    for i in range(len(esq) - 1):
        if esq[i] == esq[i + 1]: erros.append("plano: slides %d e %d com o mesmo esqueleto (%s)" % (i + 1, i + 2, esq[i]))
    if n >= 5 and len(esq) == n:
        if len(set(esq)) < 3: erros.append("plano: só %d esqueletos em %d slides, mínimo 3" % (len(set(esq)), n))
        for e in set(esq):
            if esq.count(e) > n / 2.0: erros.append("plano: esqueleto %s em mais da metade dos slides" % e)
    if "LLL" in "".join(rit): erros.append("plano: três slides lentos seguidos (ritmo, diagramacao.md §10)")

def linhas(lin, dif, k, erros, medidas):
    # entrelinha (tipografia.md §3 e §4), medida entre linhas vizinhas da mesma coluna. y = linha de base
    pares = {}
    for i, ts in enumerate(lin):
        tag = "slide %d: " % (i + 1); ts = sorted(ts, key=lambda t: t["y"]); dentro, entre = [], []
        for a in range(len(ts)):
            A = ts[a]
            prox = [B for B in ts[a + 1:] if B["y"] - A["y"] > .3 * min(A["sz"], B["sz"]) and min(A["r"], B["r"]) - max(A["l"], B["l"]) > 0]
            if not prox: continue
            B = prox[0]; d = B["y"] - A["y"]; mx = max(A["sz"], B["sz"]); igual = abs(A["sz"] - B["sz"]) <= .03 * mx; junto = A["bl"] and A["bl"] == B["bl"]
            if d > 1.7 * mx: continue
            if not junto and not igual and A.get("med") and B.get("med") and dist(A["med"], B["med"]) > 60: continue   # outro fundo (balão, card): região própria, não é apoio
            if igual and not junto: erros.append(tag + "linhas %s e %s empilhadas à mão: duas linhas ou mais só pelo TIPO.bloco" % (A["curto"], B["curto"])); continue
            vis = d - B.get("xh", .5 * B["sz"])   # espaço que o olho vê: da base de cima ao topo das minúsculas de baixo
            (dentro if junto else entre).append((vis, A, B)); chave = (int(round(A["sz"])), int(round(B["sz"])), bool(junto)); pares.setdefault(chave, []).append((vis, i + 1, mx))
            if junto:
                f = d / float(B["sz"]); lo, hi = (1.15, 1.6) if B["sz"] >= 36 else (1.3, 1.8)
                if mx >= 56:   # título: vale o vão que se vê, não tamanho × número
                    f = vis / ((2 * mx + min(A["sz"], B["sz"])) / 3.0); lo, hi = (.2, .36) if B["txt"].isupper() else (.32, .52 if min(A["sz"], B["sz"]) < mx * .97 else .46)   # tamanhos mistos podem abrir um pouco para a perna do g não bater no f
                    if not lo <= f <= hi: erros.append(tag + "linhas %s entre %s e %s: o vão que se vê é %d %% do tamanho, aceito de %d a %d %%" % ("frouxas" if f > hi else "coladas", A["curto"], B["curto"], f * 100, lo * 100, hi * 100))
                elif not lo - .005 <= f <= hi + .005: erros.append(tag + "entrelinha %d %% entre %s e %s, aceito de %d a %d %%" % (f * 100, A["curto"], B["curto"], lo * 100, hi * 100))
                if (A["aspa"] or B["aspa"]) and abs(A["l"] - B["l"]) < 5: erros.append(tag + "aspa de abertura alinhada como letra: deixe a aspa para fora da margem (TIPO.bloco faz)")
            # menor vão vertical real entre as letras das duas linhas, coluna por coluna
            x0, x1 = int((i * W + max(A["l"], B["l"])) * k), int((i * W + min(A["r"], B["r"])) * k); y0, y1 = int((A["y"] - .1 * A["sz"]) * k), int((B["y"] - .25 * B["sz"]) * k)
            if x1 - x0 > 4 and y1 - y0 > 4:
                m = dif.crop((x0, y0, x1, y1)); px = m.load(); menor = 9999
                for q in range(m.width):
                    run = best = 0
                    for e in range(m.height):
                        run = 0 if px[q, e] else run + 1; best = max(best, run)
                    menor = min(menor, best)
                if menor / k < .06 * mx: erros.append(tag + "letras quase se tocam entre %s e %s (%d px, mínimo %d)" % (A["curto"], B["curto"], menor / k, .06 * mx))
                medidas.append("s%d %d→%d: %d px, vão %d" % (i + 1, A["sz"], B["sz"], d, menor / k))
        for v, A, B in entre:
            viz = [q[0] for q in dentro if q[1]["bl"] in (A["bl"], B["bl"]) and q[1]["bl"]]
            if viz and v > 2 * max(viz): erros.append(tag + "%s está solto de %s (vê-se %d px, máximo %d)" % (B["curto"], A["curto"], v, 2 * max(viz)))
            if viz and v < 1.2 * max(viz): erros.append(tag + "%s está mais perto de %s do que as linhas do próprio bloco (vê-se %d px, mínimo %d)" % (B["curto"], A["curto"], v, 1.2 * max(viz)))
    for c in pares:
        ds = [q[0] for q in pares[c]]
        if max(ds) - min(ds) > .07 * pares[c][0][2]: erros.append("vão entre linhas sem padrão de %d para %d px: %s" % (c[0], c[1], ", ".join("slide %d = %d px" % (q[1], q[0]) for q in pares[c])))

def gosto(pasta, d, erros):
    # regras do gosto da marca (gosto.json, gravado por gosto.py) que podem ser medidas; procura na pasta do job e nas de cima
    cam = os.path.abspath(pasta); regras = None
    for _ in range(5):
        f = os.path.join(cam, "gosto.json")
        if os.path.isfile(f): regras = json.loads(ler(f)); break
        cam = os.path.dirname(cam)
    for r in regras or []:
        ch = r.get("checagem")
        if not ch: continue
        t, v, tag = ch.get("tipo"), ch.get("valor"), "gosto %s: " % r.get("id", "")
        for x in d["textos"]:
            nome = "\"%s\"" % re.sub(r"\s+", " ", x["txt"])[:30]
            if x["op"] <= 25: continue
            if t == "texto_proibido":
                for w in v:
                    if w.lower() in x["txt"].lower(): erros.append(tag + "texto proibido \"%s\" em %s (%s)" % (w, nome, r["regra"][:50]))
            elif t == "corpo_min" and not CHROME.match(x["nome"]) and not ROTULO.match(x["nome"]) and not x["obj"] and x["sz"] < v:
                erros.append(tag + "texto de %d px, mínimo %s da marca: %s" % (x["sz"], v, nome))
            elif t == "max_caracteres" and re.search(ch.get("nome", "."), x["nome"]) and len(x["txt"]) > v:
                erros.append(tag + "%d caracteres em %s, máximo %s da marca" % (len(x["txt"]), nome, v))
            elif t == "cor_proibida":
                hx = "#%02X%02X%02X" % tuple(x["cor"])
                for c in v:
                    c = c.lstrip("#"); alvo = [int(c[i:i + 2], 16) for i in (0, 2, 4)]
                    if dist(x["cor"], alvo) <= 12: erros.append(tag + "cor %s proibida no texto %s" % (hx, nome))

def medir(pasta):
    erros, avisos, medidas = [], [], []
    d = json.loads(ler(os.path.join(pasta, "textos.json"))); n = d["n"]; niveis = d["niveis"]
    pv = Image.open(os.path.join(pasta, "previa.jpg")).convert("RGB"); fd = Image.open(os.path.join(pasta, "fundo.jpg")).convert("RGB")
    k = pv.height / float(H); plano(pasta, n, erros); gosto(pasta, d, erros)
    job = re.sub(r"//.*", "", ler(os.path.join(pasta, "job.jsx")))
    if re.search(r"\bCHECAR\s*=\s*(false|0)", job): erros.append("job: CHECAR desligado. A checagem não se desliga")
    r, g, b = ImageChops.difference(pv, fd).split(); dif = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > 26 else 0)
    suave = fd.filter(ImageFilter.GaussianBlur(1.2))
    por = [[] for _ in range(n)]; lin = [[] for _ in range(n)]; tams = {}; fora = {}
    for t in d["textos"]:
        i = min(n - 1, max(0, int(((t["l"] + t["r"]) / 2) // W))); x = i * W; l, r2, tp, bs = t["l"] - x, t["r"] - x, t["t"], t["b"]
        w, h, sz = max(1, r2 - l), max(1, bs - tp), t["sz"]; nome = "\"%s\"" % re.sub(r"\s+", " ", t["txt"])[:30]; tag = "slide %d: " % (i + 1)
        chrome = bool(CHROME.match(t["nome"])) and sz <= 30
        sai = max(-l, r2 - W, -tp, bs - H, 0)
        deco = t["op"] <= 25 or sai >= .15 * (w if (l < 0 or r2 > W) else h)   # só é decoração o que a arte mostra como decoração
        if deco: continue
        tol = 8
        aspa = t["txt"][:1] in u"“\"‘«"; folga_esq = .45 * sz if aspa else 0   # aspa pendurada sai da margem de propósito
        lados = [a for a, v in (("esquerda %d" % l, M - l - folga_esq), ("direita %d" % (W - r2), r2 - (W - M)), ("topo %d" % tp, M - tp), ("base %d" % (H - bs), bs - (H - M))) if v > tol]
        if lados: erros.append(tag + "texto a menos de %d px da borda (%s): %s" % (M, ", ".join(lados), nome))
        rot = chrome or (ROTULO.match(t["nome"]) and sz <= 30) or (t["obj"] and sz < niveis.get("sub", 60))
        if sz < 20 and not chrome and not t["obj"]: erros.append(tag + "texto de %d px, ilegível no celular: %s" % (sz, nome))
        if not rot:
            por[i].append((sz, l, tp, r2, bs)); a = [q for q in tams if abs(q - sz) <= max(2, sz * .03)]; tams.setdefault(a[0] if a else sz, []).append(nome)
            if not any(abs(sz - v) <= max(2, v * .03) for v in niveis.values()): fora.setdefault(a[0] if a else sz, []).append(nome)
        if not chrome and not t["obj"]: lin[i].append(dict(t, l=l, r=r2, aspa=aspa, curto=nome))
        # contraste e folga, medidos nos pixels da letra
        cx = (max(0, int((x + l) * k) - 12), max(0, int(tp * k) - 12), min(pv.width, int((x + r2) * k) + 13), min(pv.height, int(bs * k) + 13))
        if cx[2] - cx[0] < 3 or cx[3] - cx[1] < 3: continue
        mk = dif.crop(cx); dentro = Image.new("L", mk.size, 0); dentro.paste(255, (10, 10, mk.width - 10, mk.height - 10)); mk = ImageChops.multiply(mk, dentro)
        m = list(mk.getdata()); f = list(suave.crop(cx).getdata()); fb = [f[q] for q in range(len(m)) if m[q]]
        if len(fb) < 12:
            erros.append(tag + "texto quase invisível sobre o fundo: " + nome) if not chrome else None; continue
        cor, op = t["cor"], t["op"] / 100.0
        cs = sorted(razao([cor[q] * op + p[q] * (1 - op) for q in range(3)], p) for p in fb[::max(1, len(fb) // 4000)])
        c, minimo = cs[len(cs) // 10], (3.0 if sz >= 56 else 4.5)
        if chrome: minimo = 3.0
        if c < minimo: erros.append(tag + "contraste %.2f, mínimo %.1f: %s" % (c, minimo, nome))
        med = tuple(sorted(p[q] for p in fb)[len(fb) // 2] for q in range(3)); misto = sum(dist(p, med) > 90 for p in fb) / float(len(fb))
        if not chrome and not t["obj"]: lin[i][-1]["med"] = med
        if misto < .12 and not chrome:
            an = list(mk.filter(ImageFilter.MaxFilter(15)).getdata()); x0, x1 = x * k - cx[0] + 2, (x + W) * k - cx[0] - 2
            anel = [f[q] for q in range(len(m)) if an[q] and not m[q] and x0 < q % mk.width < x1]
            toca = sum(dist(p, med) > 70 for p in anel)
            if toca > 40 and toca > .006 * len(anel): erros.append(tag + "texto encosta em outro elemento (folga menor que 14 px): " + nome)
    if len(tams) > 7: erros.append("escala: %d tamanhos de letra no carrossel (%s), máximo 7" % (len(tams), ", ".join(str(q) for q in sorted(tams, reverse=True))))
    if len(fora) > 1: erros.append("escala: %d tamanhos fora dos níveis (%s). Só um tamanho especial é permitido" % (len(fora), "; ".join("%d em %s" % (q, fora[q][0]) for q in sorted(fora, reverse=True))))
    linhas(lin, dif, k, erros, medidas)
    # composição: zona do texto principal, mapa do que está ocupado e respiro
    zona, mapa, livre = [], [], []
    for i in range(n):
        s = fd.crop((int(i * W * k), 0, int((i + 1) * W * k), fd.height)).resize((432, 540)).filter(ImageFilter.GaussianBlur(2)); oc = set()
        for a in range(12):
            for e in range(15):
                if max(hi - lo for lo, hi in s.crop((a * 36, e * 36, a * 36 + 36, e * 36 + 36)).getextrema()) > 44: oc.add((a, e))
        for z in por[i]:
            for a in range(12):
                for e in range(15):
                    if z[1] < (a + 1) * 90 and z[3] > a * 90 and z[2] < (e + 1) * 90 and z[4] > e * 90: oc.add((a, e))
        mapa.append(oc); livre.append(1 - len(oc) / 180.0)
        if por[i]:
            mx = max(z[0] for z in por[i]); g2 = [z for z in por[i] if z[0] >= mx * .97]
            zona.append("topo meio base".split()[min(2, int((min(z[2] for z in g2) + max(z[4] for z in g2)) / 2 // 450))])
        else: zona.append("sem texto")
        if len(por[i]) >= 3:
            q = sorted(z[0] for z in por[i])
            if q[-1] < 1.6 * q[0]: erros.append("slide %d: sem hierarquia, o maior texto tem menos de 1,6× o menor" % (i + 1))
    for i in range(n - 1):
        u = len(mapa[i] | mapa[i + 1]) or 1; sem = len(mapa[i] & mapa[i + 1]) / float(u)
        if zona[i] == zona[i + 1] and sem >= .6: erros.append("slides %d e %d com a mesma composição (título no %s, %d %% da área igual)" % (i + 1, i + 2, zona[i], sem * 100))
    if n >= 5:
        for z in set(zona):
            if z != "sem texto" and zona.count(z) > n / 2.0: erros.append("composição: título no %s em %d de %d slides, máximo metade" % (z, zona.count(z), n))
        if max(livre) <= .5: erros.append("respiro: nenhum slide com mais da metade livre (o mais vazio tem %d %%)" % (max(livre) * 100))
    resumo = "título: %s · livre: %s" % (" ".join(zona), " ".join("%d%%" % (v * 100) for v in livre)) + ("\nentrelinha: " + " · ".join(medidas) if medidas else "")
    return erros, avisos, resumo

def main(pasta):
    ck = os.path.join(pasta, "checagem.txt"); antes = ler(ck).split(MARCO)[0].splitlines()
    base = [l for l in antes[1:] if l.strip()] if antes else []
    try: e, a, resumo = medir(pasta)
    except Exception as ex: e, a, resumo = ["rigor não rodou (%s): a arte NÃO está aprovada" % ex], [], ""
    ne = sum(l.startswith("ERRO") for l in base) + len(e); na = sum(l.startswith("aviso") for l in base) + len(a)
    out = ["Checagem automática: %d erro(s), %d aviso(s)" % (ne, na)] + base + [MARCO, resumo] + ["ERRO  " + x for x in e] + ["aviso " + x for x in a]
    out.append("Selo da prévia: " + (selo(pasta) if os.path.isfile(os.path.join(pasta, "previa.jpg")) else "-"))
    out.append("BLOQUEADO: corrija a arte, não a checagem." if ne else "Falta a crítica: olhe cada previa/slide_NN.jpg, escreva critica.md e rode liberar.py. Antes disso, não mostre.")
    io.open(ck, "w", encoding="utf-8").write("\n".join(out) + "\n"); return ne

if __name__ == "__main__": main(os.path.abspath(sys.argv[1])); print(ler(os.path.join(os.path.abspath(sys.argv[1]), "checagem.txt")))
