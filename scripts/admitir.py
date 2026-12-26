#!/usr/bin/env python3
"""Admite na biblioteca só o que o juiz aprovou.
Uso: python admitir.py pasta/juiz/veredito.json --biblioteca caminho/biblioteca --tipo objeto|fundo [--tags a,b,c]
Baixa a versão grande, regrava sem metadados, recorta objetos (se houver rembg) e atualiza biblioteca/indice.json (sem origem).
A origem e a licença vão para biblioteca/_notas-locais/origens.json, que NUNCA entra em pacote, VPS ou zip."""
import sys, os, json, argparse, subprocess, shutil, datetime, urllib.request
from PIL import Image
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
REMBG_PY = os.environ.get("REMBG_PY", "")


def baixar(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "CarouselAssets/1.0"})
    open(dest, "wb").write(urllib.request.urlopen(req, timeout=60).read())


def sem_metadados(src, dst, png=False):
    im = Image.open(src)
    im = im.convert("RGBA" if png else "RGB")
    novo = Image.new(im.mode, im.size)
    novo.putdata(list(im.getdata()))
    novo.save(dst, "PNG" if png else "JPEG", **({} if png else dict(quality=92, subsampling=0)))


def recortar(src, dst):
    if not REMBG_PY:
        return False
    r = subprocess.run([REMBG_PY, "-I", "-c", "import sys;from rembg import remove;from PIL import Image;o=remove(Image.open(sys.argv[1]).convert('RGB'));b=o.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox();o.crop(b).save(sys.argv[2])", src, dst], capture_output=True, timeout=300)
    return r.returncode == 0 and os.path.exists(dst)


def cor_dominante(p):
    a = np.asarray(Image.open(p).convert("RGB").resize((32, 32)), np.float32)
    return "#%02X%02X%02X" % tuple(int(v) for v in a.reshape(-1, 3).mean(0))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("veredito")
    ap.add_argument("--biblioteca", required=True)
    ap.add_argument("--tipo", required=True, choices=["objeto", "fundo"])
    ap.add_argument("--tags", default="")
    a = ap.parse_args()
    if subprocess.run([sys.executable, os.path.join(AQUI, "juiz.py"), "validar", a.veredito]).returncode != 0:
        sys.exit("veredito inválido: nada foi admitido")
    v = json.load(open(a.veredito, encoding="utf-8"))
    pasta = os.path.dirname(os.path.dirname(os.path.abspath(a.veredito)))
    cands = {}
    cj = os.path.join(pasta, "candidatos.json")
    if os.path.exists(cj):
        cands = {c["id"]: c for c in json.load(open(cj, encoding="utf-8"))}
    arqs = {}
    rj = os.path.join(pasta, "ranking.json")
    if os.path.exists(rj):
        arqs = {i["id"]: i["arquivo"] for i in json.load(open(rj, encoding="utf-8"))}
    lib = os.path.abspath(a.biblioteca)
    dest_dir = os.path.join(lib, a.tipo + "s")
    nl = os.path.join(lib, "_notas-locais")
    os.makedirs(dest_dir, exist_ok=True); os.makedirs(nl, exist_ok=True)
    ip, op = os.path.join(lib, "indice.json"), os.path.join(nl, "origens.json")
    indice = json.load(open(ip, encoding="utf-8")) if os.path.exists(ip) else []
    origens = json.load(open(op, encoding="utf-8")) if os.path.exists(op) else []
    tmp = os.path.join(lib, "_tmp"); os.makedirs(tmp, exist_ok=True)
    feitos = 0
    for x in v["vereditos"]:
        if x["veredito"] == "REPROVADO":
            continue
        c = cands.get(x["id"], {})
        bruto = os.path.join(tmp, x["id"] + ".img")
        try:
            if c.get("grande"):
                baixar(c["grande"], bruto)
            else:
                shutil.copy(arqs.get(x["id"]) or os.path.join(pasta, "cand", x["id"] + ".jpg"), bruto)
        except Exception as e:
            print("falha ao baixar", x["id"], e); continue
        nome = f"{a.tipo}-{x['id']}"
        arq = os.path.join(dest_dir, nome + ".jpg")
        sem_metadados(bruto, arq)
        usado = arq
        if a.tipo == "objeto":
            png = os.path.join(dest_dir, nome + ".png")
            if recortar(arq, png):
                sem_metadados(png, png, png=True); os.remove(arq); usado = png
        indice.append(dict(id=nome, tipo=a.tipo, arquivo=os.path.relpath(usado, lib).replace("\\", "/"), tags=[t for t in a.tags.split(",") if t],
                           cor=cor_dominante(usado if usado.endswith(".jpg") else bruto), ajuste=x.get("ajuste", ""), notas=x["notas"], recortado=usado.endswith(".png")))
        origens.append(dict(id=nome, fonte=c.get("fonte", "local"), licenca=c.get("licenca", ""), autor=c.get("autor", ""), pagina=c.get("pagina", ""), consulta=c.get("consulta", ""),
                            data=datetime.date.today().isoformat()))
        if c.get("download_ping") and os.environ.get("UNSPLASH_ACCESS_KEY"):
            try:
                urllib.request.urlopen(urllib.request.Request(c["download_ping"], headers={"Authorization": "Client-ID " + os.environ["UNSPLASH_ACCESS_KEY"]}), timeout=20)
            except Exception:
                pass
        feitos += 1
    shutil.rmtree(tmp, ignore_errors=True)
    json.dump(indice, open(ip, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(origens, open(op, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("admitidos:", feitos, "->", lib)


if __name__ == "__main__":
    main()
