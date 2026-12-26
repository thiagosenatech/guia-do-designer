# Montar o carrossel sem Photoshop

Para quem não tem Photoshop. O script `scripts/montar_psd.py` lê um `job.json` e gera, para cada slide, um PSD em camadas e um JPEG sem metadados.

## O que você precisa

- Python 3 com Pillow (`pip install pillow`).
- Um editor de PSD de linha de comando, de código aberto. O script o acha por `--exe`, pela variável `EDITOR_CLI`, por um arquivo `*-cli*` em `ferramentas/editor/` ao lado da skill ou pelo comando `editor-cli` no PATH.
- Baixe só a versão pronta (zip portátil). Confira o checksum publicado junto. Não instale nada no sistema.
- Fontes da marca instaladas no computador (a lista sai com o comando `type.fonts` do próprio editor).

## O job

Veja o formato completo no topo do `scripts/montar_psd.py`. Cada slide tem `fundo` e uma lista de `camadas`, na ordem de baixo para cima:

- `imagem`: `arquivo`, `cobrir: true` (preenche o slide) ou `largura` e `centro`, mais `rotacao`, `opacidade` e `sombra`.
- `forma`: `kind` (`rect`, `roundedRect`, `ellipse`, `star`, `line`...), `rect`, `fill`, `stroke`.
- `texto`: `texto`, `x` e `y` (uma linha) ou `caixa` [x, y, largura, altura] (parágrafo), `size`, `color`, `font`.

Cada camada vira uma camada do PSD. Texto continua texto, forma continua forma, então o cliente consegue editar.

## O que o teste mostrou

Testado em 2 slides de 1080 x 1350: fundo em foto, objeto recortado com sombra e rotação, título em duas linhas, parágrafo com quebra, botão arredondado. Saíram as camadas esperadas e o JPEG sem exif, xmp nem perfil.

## Limites, ditos sem rodeio

- O editor é alpha. Antes de entregar o PSD a um cliente, abra o arquivo no programa que ele usa.
- Os objetos desenhados em código da `lib_objetos.jsx` (recibo, carimbo, ticket) não existem aqui. Use os objetos da biblioteca (recortes de foto) e as formas.
- Continuidade entre slides: posicione o mesmo elemento em cada slide, com `centro` deslocado em 1080 px por slide. O recorte pela borda é feito pelo próprio slide.
- A saída do editor traz metadados do próprio programa. O script regrava o JPEG com o Pillow para tirá-los. Não publique o JPEG direto do editor.
- A checagem de `rigor.py` e o gosto da marca ainda leem o job `.jsx`. Para o job `.json`, confira à mão: corpo mínimo, contraste e margens.
