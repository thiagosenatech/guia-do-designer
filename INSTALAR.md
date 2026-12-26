# Instalar o Guia do Designer

## O que você precisa
- Photoshop 2022 ou mais novo (Windows ou Mac).
- Google Chrome (ou Edge).
- Python 3 com Pillow (`py -m pip install pillow numpy`).
- Um assistente de IA com acesso ao computador e ao terminal.
- As fontes da marca instaladas no sistema (ex.: Orbitron, Inter).

## Para buscar elementos e fundos (opcional)
Crie chaves gratuitas de API no Pexels, no Pixabay e no Unsplash e guarde nas variáveis de ambiente `PEXELS_API_KEY`, `PIXABAY_API_KEY` e `UNSPLASH_ACCESS_KEY`. Sem elas, a busca usa só Wikimedia Commons e o acervo aberto do Met Museum, que rendem pouco. Para recortar objetos, aponte `REMBG_PY` para um Python com a biblioteca rembg.

## Não quer pagar o Photoshop?
O Photoshop é vendido só por assinatura. O teste grátis da Adobe costuma durar cerca de 7 dias (confira prazo e preço na tela de instalação e cancele antes do fim para não ser cobrado). Alternativas:
- **Figma:** peça ao assistente para montar o carrossel lá, com um frame por slide e texto e imagens em camadas editáveis. O plano gratuito costuma bastar.
- **Photopea:** editor gratuito no navegador que abre e edita PSD. Não roda os scripts, então a montagem automática não funciona nele.

Nos dois casos o método de direção de arte deste guia continua valendo. A montagem automática com checagem exige o Photoshop.

## Passo a passo
1. Coloque a pasta `guia-do-designer` em `C:\Users\[seu usuário]\.claude\skills\`.
2. Abra o Photoshop e deixe aberto.
3. Crie uma pasta de trabalho (ex.: `Documentos\Carrosséis`) e abra o assistente nela. Marcas e carrosséis moram ali, não na skill.
4. Peça: "Usa a skill guia-do-designer e cadastra a marca [nome]". Mande, se tiver, o manual da marca (PDF), o logo e o símbolo (PNG).
5. Peça o primeiro carrossel: "Usa a skill guia-do-designer e faz um carrossel sobre [tema] para a marca [nome]".

## Como funciona
O assistente mostra 3 conceitos diferentes para o tema, você escolhe um, ele monta tudo no Photoshop por script, confere sozinho e só então mostra a prévia. Cada texto, forma e foto fica em camada editável.

## Se algo falhar
| Sintoma | O que fazer |
|---|---|
| Saiu com a marca "Marca Exemplo" | O carrossel não está dentro da pasta de uma marca cadastrada. Peça: "cadastra a marca [nome]". |
| Fonte substituída | Instale a fonte da marca e reinicie o Photoshop. |
| "execução de scripts desabilitada" | O script roda com permissão só para ele; se aparecer mesmo assim, avise o assistente. |
| Erro no `rodar.ps1` ou `render_ui.ps1` | Cole a mensagem de erro para o assistente corrigir. |
