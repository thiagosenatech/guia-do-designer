#!/usr/bin/env python3
"""Pré-seleção visual local: compara cada candidato com as referências e monta folhas numeradas para o juiz.
Uso: python ranquear.py saida/ref1.png [ref2.png ...] --cand saida/cand --modo objeto|fundo|cena [--top 24]
Mede paleta, distribuição de luz, composição (grade 6x6), textura e, no modo objeto, o quanto o fundo é limpo (recorte fácil).
É só um filtro barato. Quem decide é o juiz (juiz.py + referencias/juiz.md)."""
import sys, os, json, glob, argparse
import numpy as np
from PIL import Image, ImageDraw


def carregar(p, lado=160):
    im = Image.open(p).convert("RGB")
    im.thumbnail((lado, lado))
    return np.asarray(im, np.float32) / 255.0


def lab(a):
    t = np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = t @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def traços(a):
    L = lab(a)
    h, _ = np.histogramdd(L.reshape(-1, 3), bins=(6, 6, 6), range=((0, 100), (-80, 80), (-80, 80)))
    h = h.ravel() / h.sum()
    lum = L[..., 0]
    lh, _ = np.histogram(lum, bins=16, range=(0, 100))
    lh = lh / lh.sum()
    g = np.pad(lum, 1, mode="edge")
    gx, gy = g[1:-1, 2:] - g[1:-1, :-2], g[2:, 1:-1] - g[:-2, 1:-1]
    tex = float(np.mean(np.hypot(gx, gy)))
    im = Image.fromarray((lum / 100 * 255).astype(np.uint8)).resize((6, 6), Image.BILINEAR)
    grade = np.asarray(im, np.float32).ravel() / 255
    borda = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    limpo = float(1 - min(1, borda.std(0).mean() * 4))
    sat = float(np.mean(a.max(-1) - a.min(-1)))
    return dict(h=h, lh=lh, tex=tex, grade=grade, limpo=limpo, sat=sat, lummed=float(np.median(lum)))


def pontuar(r, c, modo):
    cor = float(np.minimum(r["h"], c["h"]).sum())
    luz = float(np.minimum(r["lh"], c["lh"]).sum())
    comp = float(1 - np.abs(r["grade"] - c["grade"]).mean() * 2)
    tex = float(1 - min(1, abs(r["tex"] - c["tex"]) / max(r["tex"], c["tex"], 1e-6)))
    sat = float(1 - min(1, abs(r["sat"] - c["sat"]) * 3))
    if modo == "objeto":
        return 0.30 * cor + 0.20 * luz + 0.10 * comp + 0.10 * tex + 0.10 * sat + 0.20 * c["limpo"]
    if modo == "fundo":
        return 0.35 * cor + 0.25 * luz + 0.20 * tex + 0.10 * sat + 0.10 * comp
    return 0.30 * cor + 0.20 * luz + 0.25 * comp + 0.10 * tex + 0.15 * sat


def folhas(itens, saida, por=12, cols=4, lado=300):
    arqs = []
    for k in range(0, len(itens), por):
        lote = itens[k:k + por]
        lin = (len(lote) + cols - 1) // cols
        S = Image.new("RGB", (cols * (lado + 10) + 10, lin * (lado + 38) + 10), (30, 30, 30))
        d = ImageDraw.Draw(S)
        for j, it in enumerate(lote):
            im = Image.open(it["arquivo"]).convert("RGB")
            im.thumbnail((lado, lado))
            x, y = 10 + (j % cols) * (lado + 10), 10 + (j // cols) * (lado + 38)
            S.paste(im, (x, y))
            d.text((x, y + lado + 6), f"#{it['n']}  nota {it['nota']:.2f}  {it['fonte']}", fill=(255, 255, 255))
        p = os.path.join(saida, f"folha-{k // por + 1:02d}.jpg")
        S.save(p, quality=90)
        arqs.append(p)
    return arqs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("refs", nargs="+")
    ap.add_argument("--cand", required=True)
    ap.add_argument("--modo", default="cena", choices=["objeto", "fundo", "cena"])
    ap.add_argument("--top", type=int, default=24)
    a = ap.parse_args()
    saida = os.path.dirname(os.path.abspath(a.cand))
    refs = [traços(carregar(p)) for p in a.refs]
    meta = {}
    cj = os.path.join(saida, "candidatos.json")
    if os.path.exists(cj):
        for c in json.load(open(cj, encoding="utf-8")):
            meta[os.path.basename(c["arquivo"])] = c
    itens = []
    for p in sorted(glob.glob(os.path.join(a.cand, "*.jpg")) + glob.glob(os.path.join(a.cand, "*.png"))):
        try:
            c = traços(carregar(p))
        except Exception:
            continue
        nota = max(pontuar(r, c, a.modo) for r in refs)
        m = meta.get(os.path.basename(p), {})
        itens.append(dict(arquivo=p, id=os.path.splitext(os.path.basename(p))[0], nota=round(nota, 4), fonte=m.get("fonte", "local"), consulta=m.get("consulta", "")))
    itens.sort(key=lambda x: -x["nota"])
    itens = itens[:a.top]
    for i, it in enumerate(itens, 1):
        it["n"] = i
    json.dump(itens, open(os.path.join(saida, "ranking.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for f in folhas(itens, saida):
        print("folha:", f)
    print("ranking:", len(itens), "candidatos")


if __name__ == "__main__":
    main()
