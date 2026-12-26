#!/usr/bin/env python3
"""Busca candidatos de elementos e fundos em fontes com licença livre, por descritores visuais.
Uso: python buscar_assets.py ficha.json pasta-de-saida
A ficha (JSON) traz "consultas": lista de textos que descrevem o visual (objeto + material + luz + fundo + clima), não só o nome do objeto.
Chaves opcionais por variável de ambiente: PEXELS_API_KEY, PIXABAY_API_KEY, UNSPLASH_ACCESS_KEY.
Sem chave, só Wikimedia Commons (CC0/domínio público) e acervo aberto do Met Museum entram.
Só fontes com API oficial. Nada de raspar site que bloqueia robô."""
import sys, os, json, time, urllib.request, urllib.parse, hashlib

UA = {"User-Agent": "CarouselAssets/1.0 (design library)"}


def get(url, headers=None, tentativas=3):
    h = dict(UA)
    h.update(headers or {})
    for i in range(tentativas):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=40).read()
        except Exception:
            time.sleep(2 + i * 2)
    return None


def jget(url, headers=None):
    b = get(url, headers)
    try:
        return json.loads(b) if b else {}
    except Exception:
        return {}


def pexels(q, n):
    k = os.environ.get("PEXELS_API_KEY")
    if not k:
        return []
    d = jget("https://api.pexels.com/v1/search?" + urllib.parse.urlencode({"query": q, "per_page": n}), {"Authorization": k})
    return [dict(fonte="pexels", id="px" + str(p["id"]), licenca="Pexels License", autor=p.get("photographer", ""), pagina=p["url"],
                 thumb=p["src"]["medium"], grande=p["src"]["large2x"], largura=p["width"], altura=p["height"], desc=p.get("alt", "")) for p in d.get("photos", [])]


def pixabay(q, n):
    k = os.environ.get("PIXABAY_API_KEY")
    if not k:
        return []
    d = jget("https://pixabay.com/api/?" + urllib.parse.urlencode({"key": k, "q": q, "per_page": max(3, n), "image_type": "photo", "safesearch": "true"}))
    return [dict(fonte="pixabay", id="pb" + str(p["id"]), licenca="Pixabay Content License", autor=p.get("user", ""), pagina=p["pageURL"],
                 thumb=p["webformatURL"], grande=p.get("largeImageURL", p["webformatURL"]), largura=p["imageWidth"], altura=p["imageHeight"], desc=p.get("tags", "")) for p in d.get("hits", [])]


def unsplash(q, n):
    k = os.environ.get("UNSPLASH_ACCESS_KEY")
    if not k:
        return []
    d = jget("https://api.unsplash.com/search/photos?" + urllib.parse.urlencode({"query": q, "per_page": n}), {"Authorization": "Client-ID " + k})
    return [dict(fonte="unsplash", id="us" + p["id"], licenca="Unsplash License", autor=p["user"]["name"], pagina=p["links"]["html"],
                 thumb=p["urls"]["small"], grande=p["urls"]["regular"], largura=p["width"], altura=p["height"], desc=p.get("alt_description") or "",
                 download_ping=p["links"].get("download_location")) for p in d.get("results", [])]


def commons(q, n):
    d = jget("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "generator": "search", "gsrsearch": q + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 40, "prop": "imageinfo",
        "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 640, "format": "json"}))
    out = []
    for pg in d.get("query", {}).get("pages", {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]
        lic = ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
        if not (lic.startswith("CC0") or lic.startswith("Public domain") or lic.startswith("PD")):
            continue
        if ii.get("mime") not in ("image/jpeg", "image/png") or ii.get("width", 0) < 1000:
            continue
        out.append(dict(fonte="commons", id="wc" + str(pg["pageid"]), licenca=lic, autor="", pagina=ii.get("descriptionurl", ""), thumb=ii.get("thumburl"),
                        grande=ii["url"], largura=ii["width"], altura=ii["height"], desc=pg["title"]))
    return out[:n]


def met(q, n):
    d = jget("https://collectionapi.metmuseum.org/public/collection/v1/search?" + urllib.parse.urlencode({"q": q, "hasImages": "true", "isPublicDomain": "true"}))
    out = []
    for oid in (d.get("objectIDs") or [])[:n]:
        o = jget(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}")
        if o.get("isPublicDomain") and o.get("primaryImageSmall"):
            out.append(dict(fonte="met", id="met" + str(oid), licenca="CC0 (Met Open Access)", autor=o.get("artistDisplayName", ""), pagina=o.get("objectURL", ""),
                            thumb=o["primaryImageSmall"], grande=o.get("primaryImage") or o["primaryImageSmall"], largura=0, altura=0, desc=o.get("title", "")))
        time.sleep(0.3)
    return out


FONTES = [pexels, pixabay, unsplash, commons, met]


def main():
    ficha = json.load(open(sys.argv[1], encoding="utf-8"))
    saida = os.path.abspath(sys.argv[2])
    os.makedirs(os.path.join(saida, "cand"), exist_ok=True)
    por_n = int(ficha.get("por_consulta", 12))
    ativos = [f.__name__ for f in FONTES if f.__name__ in ("commons", "met") or os.environ.get({"pexels": "PEXELS_API_KEY", "pixabay": "PIXABAY_API_KEY", "unsplash": "UNSPLASH_ACCESS_KEY"}[f.__name__])]
    print("fontes ativas:", ", ".join(ativos))
    vistos, cands = set(), []
    for q in ficha["consultas"]:
        for f in FONTES:
            if f.__name__ not in ativos:
                continue
            for c in f(q, por_n):
                if c["id"] in vistos or not c.get("thumb"):
                    continue
                vistos.add(c["id"])
                c["consulta"] = q
                b = get(c["thumb"])
                if not b:
                    continue
                arq = os.path.join(saida, "cand", c["id"] + ".jpg")
                open(arq, "wb").write(b)
                c["arquivo"] = arq
                cands.append(c)
            time.sleep(0.4)
        print(f"  {q[:60]}: {len(cands)} candidatos até agora")
    json.dump(cands, open(os.path.join(saida, "candidatos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("total:", len(cands), "->", os.path.join(saida, "candidatos.json"))


if __name__ == "__main__":
    main()
