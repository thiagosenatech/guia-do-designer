#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Monta o carrossel em PSD de camadas e JPEG sem metadados, sem Photoshop.

Uso:  python montar_psd.py job.json [--pasta saida] [--exe caminho/editor-cli.exe]

O editor de linha de comando é achado, nesta ordem, em: --exe, variável EDITOR_CLI,
um arquivo *-cli* na pasta ferramentas/editor/ ao lado da skill, o comando editor-cli no PATH.

job.json:
{
  "nome": "carrossel",
  "largura": 1080, "altura": 1350,
  "qualidade": 92,
  "slides": [
    { "fundo": "#060404",
      "camadas": [
        {"tipo": "imagem", "arquivo": "fundo.jpg", "cobrir": true},
        {"tipo": "imagem", "arquivo": "obj.png", "largura": 500, "centro": [700, 800],
         "rotacao": -6, "pivo": [cx, cy] (opcional, padrão o centro da camada), "opacidade": 1,
         "sombra": {"cor": "#000000", "opacidade": 60, "distancia": 24, "tamanho": 40}},
        {"tipo": "forma", "kind": "roundedRect", "rect": [80, 1100, 420, 110], "radii": 24,
         "fill": "#FF2D22", "nome": "botao"},
        {"tipo": "texto", "texto": "Título", "x": 80, "y": 420, "size": 96,
         "color": "#FFFFFF", "font": "Inter Tight", "nome": "titulo"},
        {"tipo": "texto", "caixa": [80, 520, 900, 300], "texto": "Parágrafo", "size": 40}
      ]}
  ]
}
Cada camada vira uma camada do PSD (texto continua texto, forma continua forma).
Chaves de forma e texto não listadas aqui passam direto para o motor.

Faixa contínua (opcional): em vez de posicionar o objeto slide a slide, desenhe uma faixa larga.
  "faixa": {"camadas": [ ...mesmas camadas, com x em coordenadas da faixa (0 a n*largura)... ]}
O script corta a faixa em slides: cada camada vai para todo slide que ela toca, deslocada
para a posição certa, e a tela recorta o excedente. As camadas de cada slide em "camadas"
entram depois (barra de progresso, @, botão). Uma camada da faixa aceita "slides": [3, 4]
para forçar em quais slides entra. Com "cobrir": true, a imagem cobre a faixa inteira.
"""
import json, os, glob, shutil, subprocess, sys, argparse

sys.stdout.reconfigure(encoding="utf-8")
try:
    from PIL import Image
except ImportError:
    Image = None

AQUI = os.path.dirname(os.path.abspath(__file__))


def achar_exe(arg):
    pasta = os.path.join(AQUI, "..", "ferramentas", "editor")
    cand = [arg, os.environ.get("EDITOR_CLI")]
    cand += sorted(glob.glob(os.path.join(pasta, "*-cli*")))
    cand.append(shutil.which("editor-cli"))
    for c in cand:
        if c and os.path.isfile(c):
            return os.path.abspath(c)
    sys.exit("Editor de linha de comando não encontrado. Veja referencias/sem-photoshop.md.")


def abs_(p, base):
    return p if os.path.isabs(p) else os.path.abspath(os.path.join(base, p))


def comandos_camada(c, W, H, base):
    """Lista de (comando, params) para uma camada do job."""
    t = c.get("tipo")
    nome = c.get("nome")
    cmds = []
    if t == "imagem":
        arq = abs_(c["arquivo"], base)
        if not os.path.isfile(arq):
            raise SystemExit("imagem não existe: " + arq)
        w0, h0 = Image.open(arq).size
        if c.get("cobrir"):
            esc = max(W / w0, H / h0) * 100
            centro = [W / 2, H / 2]
        else:
            esc = (c["largura"] / w0 * 100) if "largura" in c else c.get("escala", 100)
            centro = c.get("centro", [W / 2, H / 2])
        cmds.append(("file.placeEmbedded", {"path": arq, "scale": round(esc, 3),
                                             "smartObject": False, "center": centro}))
        props = {}
        if "opacidade" in c:
            props["opacity"] = c["opacidade"]
        if nome:
            props["name"] = nome
        if props:
            cmds.append(("layer.setProps", props))
        if c.get("sombra"):
            s = dict(c["sombra"])
            cmds.append(("layer.layerStyle.dropShadow", {
                "enabled": True, "color": s.get("cor", "#000000"),
                "opacity": s.get("opacidade", 60), "angle": s.get("angulo", 120),
                "distance": s.get("distancia", 20), "size": s.get("tamanho", 30),
                "blend": "multiply"}))
    elif t == "forma":
        p = {k: v for k, v in c.items() if k not in ("tipo", "nome", "rotacao", "pivo", "opacidade")}
        if nome:
            p["name"] = nome
        cmds.append(("shape.create", p))
        if "opacidade" in c:
            cmds.append(("layer.setProps", {"opacity": c["opacidade"]}))
    elif t == "texto":
        p = {k: v for k, v in c.items() if k not in ("tipo", "nome", "texto", "caixa", "rotacao", "pivo")}
        p["text"] = c["texto"]
        if "caixa" in c:
            p["box"] = c["caixa"]
        if nome:
            p["name"] = nome
        cmds.append(("type.create", p))
    else:
        raise SystemExit("tipo de camada desconhecido: %r" % t)
    if c.get("rotacao"):
        r = {"rotate": c["rotacao"]}
        if c.get("pivo"):
            r["reference"] = c["pivo"]
        # imagem: gira antes das propriedades e da sombra; as demais, logo após criar
        cmds.insert(1, ("edit.transform", r))
    return cmds


def _larg_texto(c):
    if "caixa" in c:
        return c["caixa"][2]
    linhas = str(c["texto"]).split("\n")
    return max(len(l) for l in linhas) * c.get("size", 40) * 0.62


def _intervalo_x(c, W, H, base, total):
    """Intervalo horizontal (conservador) que a camada ocupa na faixa."""
    t = c.get("tipo")
    if t == "imagem":
        w0, h0 = Image.open(abs_(c["arquivo"], base)).size
        if c.get("cobrir"):
            return 0, total
        w = c["largura"] if "largura" in c else w0 * c.get("escala", 100) / 100
        h = w * h0 / w0
        cx, cy = c.get("centro", [total / 2, H / 2])
        r = (w * w + h * h) ** 0.5 / 2 if c.get("rotacao") else w / 2
        if c.get("rotacao") and c.get("pivo"):
            d = ((cx - c["pivo"][0]) ** 2 + (cy - c["pivo"][1]) ** 2) ** 0.5
            return c["pivo"][0] - d - r, c["pivo"][0] + d + r
        return cx - r, cx + r
    if t == "forma":
        if "rect" in c:
            x, _, w, h = c["rect"]
            r = (w * w + h * h) ** 0.5 / 2 if c.get("rotacao") else w / 2
            return x + w / 2 - r, x + w / 2 + r
        xs = [c["from"][0], c["to"][0]]
        m = c.get("weight", 2) / 2
        return min(xs) - m, max(xs) + m
    if t == "texto":
        w = _larg_texto(c)
        x = c["caixa"][0] if "caixa" in c else c.get("x", 0)
        al = c.get("align", "left")
        if "caixa" in c or al == "left":
            a, b = x, x + w
        elif al == "center":
            a, b = x - w / 2, x + w / 2
        else:
            a, b = x - w, x
        if c.get("rotacao"):
            m = w / 2
            a, b = (a + b) / 2 - m - c.get("size", 40), (a + b) / 2 + m + c.get("size", 40)
        return a, b
    raise SystemExit("tipo de camada desconhecido: %r" % t)


def _deslocar(c, dx, W, H, total):
    """Cópia da camada com x deslocado em dx (coordenadas da faixa para as do slide)."""
    n = json.loads(json.dumps(c))
    for k in ("centro", "pivo", "x", "caixa", "rect"):
        if k in n:
            if k == "x":
                n[k] = n[k] + dx
            else:
                n[k][0] = n[k][0] + dx
    for k in ("from", "to"):
        if k in n:
            n[k][0] = n[k][0] + dx
    if n.get("tipo") == "imagem" and n.get("cobrir"):
        # cobrir a faixa inteira: escala pela faixa, centro da faixa deslocado
        w0, h0 = Image.open(c["_abs"]).size
        n["escala"] = max(total / w0, H / h0) * 100
        n["centro"] = [total / 2 + dx, H / 2]
        del n["cobrir"]
    n.pop("slides", None)
    return n


def expandir_faixa(job, W, H, base):
    """Para cada slide, a lista de camadas da faixa que o tocam, já deslocadas."""
    n = len(job["slides"])
    total = W * n
    saida = [[] for _ in range(n)]
    for c in job.get("faixa", {}).get("camadas", []):
        c = dict(c)
        if c.get("tipo") == "imagem":
            c["_abs"] = abs_(c["arquivo"], base)
        forcados = c.get("slides")
        a, b = _intervalo_x(c, W, H, base, total)
        for i in range(n):
            ini, fim = i * W, (i + 1) * W
            if (i + 1) in forcados if forcados else (a < fim and b > ini):
                saida[i].append(_deslocar(c, -ini, W, H, total))
    for lista in saida:
        for c in lista:
            c.pop("_abs", None)
    return saida


def sem_metadados(origem, destino, qualidade):
    im = Image.open(origem).convert("RGB")
    im.save(destino, "JPEG", quality=qualidade, optimize=True, subsampling=0)  # sem exif, xmp ou perfil


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--pasta")
    ap.add_argument("--exe")
    a = ap.parse_args()
    if Image is None:
        sys.exit("Falta o Pillow: pip install pillow")
    exe = achar_exe(a.exe)
    job = json.load(open(a.job, encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(a.job))
    saida = os.path.abspath(a.pasta or os.path.join(base, "saida"))
    os.makedirs(os.path.join(saida, "psd"), exist_ok=True)
    os.makedirs(os.path.join(saida, "jpg"), exist_ok=True)
    W, H = job.get("largura", 1080), job.get("altura", 1350)
    q = job.get("qualidade", 92)
    erros = 0
    da_faixa = expandir_faixa(job, W, H, base)
    for i, s in enumerate(job["slides"], 1):
        nome = "slide-%02d" % i
        psd = os.path.join(saida, "psd", nome + ".psd")
        jpg = os.path.join(saida, "jpg", nome + ".jpg")
        novo = {"width": W, "height": H, "name": nome, "background": s.get("fundo", "#FFFFFF")}
        args = [exe, "run", "--new", json.dumps(novo)]
        for c in da_faixa[i - 1] + s.get("camadas", []):
            for cmd, p in comandos_camada(c, W, H, base):
                args += ["--cmd", cmd, "--params", json.dumps(p, ensure_ascii=False)]
        args += ["--out", psd]
        r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
        if r.returncode != 0:
            erros += 1
            print("ERRO", nome, (r.stderr or r.stdout)[-400:].strip())
            continue
        tmp = os.path.join(saida, "psd", nome + ".tmp.jpg")
        r2 = subprocess.run([exe, "convert", psd, tmp], capture_output=True, text=True, encoding="utf-8")
        if r2.returncode != 0 or not os.path.isfile(tmp):
            erros += 1
            print("ERRO exportar", nome, (r2.stderr or "")[-300:].strip())
            continue
        sem_metadados(tmp, jpg, q)
        os.remove(tmp)
        print("OK", nome, jpg)
    print("Slides: %d, erros: %d, pasta: %s" % (len(job["slides"]), erros, saida))
    sys.exit(1 if erros else 0)


if __name__ == "__main__":
    main()
