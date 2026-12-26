# Recorta o PNG pelo canal alfa e salva em RGBA (evita PNG indexado no Photoshop).
import sys
from PIL import Image
p = sys.argv[1]
im = Image.open(p).convert("RGBA")
box = im.getchannel("A").getbbox()
if box: im = im.crop(box)
im.save(p)
