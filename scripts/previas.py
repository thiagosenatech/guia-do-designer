# Gera as prévias de conferência a partir da previa.jpg (todos os slides lado a lado, meia resolução).
# Uso: python3 previas.py "<pasta do carrossel>/previa.jpg"
# Saída na pasta do carrossel:
#   previa/slide_01.jpg ...   cada slide separado (para criticar um por um)
#   capa_miniatura.jpg        a capa recortada em 3:4 como aparece no grade do perfil, em 3 tamanhos
#   feed.jpg                  o grade do perfil: esta capa + as capas dos carrosséis anteriores da mesma marca
import os, sys
from PIL import Image, ImageDraw

def slides(im):
    w, h = im.size
    sw = round(h * 4 / 5)            # cada slide é 4:5
    n = max(1, round(w / sw))
    sw = w / n
    return [im.crop((round(i * sw), 0, round((i + 1) * sw), h)) for i in range(n)]

def recorte_grade(s):                # o grade do perfil mostra 3:4 do centro de um post 4:5
    w, h = s.size
    nw = round(h * 3 / 4)
    if nw <= w:
        l = (w - nw) // 2
        return s.crop((l, 0, l + nw, h))
    nh = round(w * 4 / 3); t = (h - nh) // 2
    return s.crop((0, t, w, t + nh))

def main(p):
    pasta = os.path.dirname(os.path.abspath(p))
    im = Image.open(p).convert("RGB")
    ss = slides(im)
    od = os.path.join(pasta, "previa"); os.makedirs(od, exist_ok=True)
    for f in os.listdir(od):
        if f.startswith("slide_"): os.remove(os.path.join(od, f))
    for i, s in enumerate(ss):
        s.save(os.path.join(od, "slide_%02d.jpg" % (i + 1)), quality=90)

    capa = recorte_grade(ss[0])
    # miniatura: tamanho real no grade do celular (~120 px), médio e grande, lado a lado
    tam = [120, 240, 405]
    can = Image.new("RGB", (sum(round(t * 3 / 4) for t in tam) + 40 * (len(tam) + 1), max(tam) + 80), "#E9E9E9")
    x = 40
    for t in tam:
        th = capa.resize((round(t * 3 / 4), t), Image.LANCZOS)
        can.paste(th, (x, can.height - 40 - t)); x += th.width + 40
    can.save(os.path.join(pasta, "capa_miniatura.jpg"), quality=92)

    # feed: esta capa primeiro, depois as capas anteriores da marca (pastas irmãs com previa.jpg), mais recentes antes
    marca = os.path.dirname(pasta); atual = os.path.basename(pasta)
    outras = sorted([d for d in os.listdir(marca) if d != atual and os.path.isfile(os.path.join(marca, d, "previa.jpg"))], reverse=True)
    capas = [capa]
    for d in outras[:11]:
        try: capas.append(recorte_grade(slides(Image.open(os.path.join(marca, d, "previa.jpg")).convert("RGB"))[0]))
        except Exception: pass
    tw, gap, cols = 270, 4, 3
    th = round(tw * 4 / 3); rows = max(2, (len(capas) + cols - 1) // cols)
    feed = Image.new("RGB", (cols * tw + (cols - 1) * gap, rows * th + (rows - 1) * gap), "#FFFFFF")
    dr = ImageDraw.Draw(feed)
    for k in range(rows * cols):
        x, y = (k % cols) * (tw + gap), (k // cols) * (th + gap)
        if k < len(capas): feed.paste(capas[k].resize((tw, th), Image.LANCZOS), (x, y))
        else: dr.rectangle((x, y, x + tw - 1, y + th - 1), fill="#EFEFEF")
    dr.rectangle((0, 0, tw - 1, th - 1), outline="#FF3B30", width=3)   # marca a capa nova
    feed.save(os.path.join(pasta, "feed.jpg"), quality=90)
    print("prévias: %d slides, capa_miniatura.jpg, feed.jpg (%d capas)" % (len(ss), len(capas)))

if __name__ == "__main__":
    main(sys.argv[1])
    import shutil, rigor
    p = os.path.dirname(os.path.abspath(sys.argv[1]))
    shutil.rmtree(os.path.join(p, "entrega"), ignore_errors=True)   # arte nova derruba a liberação antiga
    rigor.main(p)
