#!/usr/bin/env python3
"""O juiz: prepara o pedido de julgamento e valida o veredito.
  python juiz.py preparar pasta/            -> cria pasta/juiz/pedido.md e veredito-modelo.json (lê ranking.json, ficha.json)
  python juiz.py validar pasta/veredito.json -> confere se o veredito é coerente com os critérios e se as folhas foram vistas
O julgamento visual é feito por quem olha as folhas (de preferência um agente independente, que só recebe as imagens, a ficha e este pedido)."""
import sys, os, json

NOTAS = ["similaridade", "luz_e_angulo", "cor_na_marca", "qualidade", "recorte_ou_uso", "originalidade"]
PORTOES = ["licenca_ok", "sem_marca_texto_logo", "sem_pessoa_identificavel", "resolucao_ok", "nao_e_copia_da_referencia"]
RUBRICA = """# Pedido ao juiz

Você é o juiz. Olhe cada folha numerada (abra as imagens, não julgue só pelos metadados) e dê um veredito para CADA candidato.
Compare com a ficha de inspeção da referência. Seja exigente: na dúvida, reprove. Um candidato parecido só no nome do objeto não passa.

## Notas de 1 a 5
- similaridade: é o mesmo tipo de elemento, material, forma, ângulo e clima da referência?
- luz_e_angulo: direção e dureza da luz e perspectiva combinam com a referência e com as outras peças do carrossel?
- cor_na_marca: dá para levar à paleta da marca (preto e vermelho) com ajuste simples de cor?
- qualidade: nitidez, resolução, ruído, compressão, bordas.
- recorte_ou_uso: objeto: o fundo é limpo e o recorte fica sem halo? fundo: sobra espaço calmo para texto?
- originalidade: depois do ajuste da marca, deixa de ser cópia reconhecível da referência?

## Portões (todos precisam ser verdadeiros para APROVADO)
- licenca_ok: a licença do metadado permite uso comercial sem crédito (CC0, domínio público, Pexels, Pixabay, Unsplash).
- sem_marca_texto_logo: sem logotipo, marca registrada, texto legível ou marca d'água.
- sem_pessoa_identificavel: sem rosto de pessoa real reconhecível, a menos que seja do próprio Thiago ou com autorização.
- resolucao_ok: aguenta o tamanho de uso sem pixelar (lado maior de 1500 px ou mais para objeto grande; 2000 px para fundo de slide inteiro).
- nao_e_copia_da_referencia: não é a própria imagem da referência nem recorte dela.

## Vereditos
- APROVADO: portões ok, similaridade 4 ou 5 e nenhuma nota abaixo de 3.
- APROVADO_COM_AJUSTE: portões ok, similaridade 3 ou mais; descreva em "ajuste" o que fazer (trocar cor, recortar, desfocar, espelhar, cortar).
- REPROVADO: qualquer portão falso ou nota baixa; explique em "motivo".

## Formato da resposta
JSON como em veredito-modelo.json. Em "folhas_vistas" liste os arquivos das folhas que você abriu. Sem isso o veredito é inválido.
"""


def preparar(pasta):
    pasta = os.path.abspath(pasta)
    rk = json.load(open(os.path.join(pasta, "ranking.json"), encoding="utf-8"))
    ficha = json.load(open(os.path.join(pasta, "ficha.json"), encoding="utf-8")) if os.path.exists(os.path.join(pasta, "ficha.json")) else {}
    meta = {}
    cj = os.path.join(pasta, "candidatos.json")
    if os.path.exists(cj):
        for c in json.load(open(cj, encoding="utf-8")):
            meta[c["id"]] = c
    jd = os.path.join(pasta, "juiz")
    os.makedirs(jd, exist_ok=True)
    folhas = sorted(f for f in os.listdir(pasta) if f.startswith("folha-"))
    linhas = ["| # | id | fonte | licença | tamanho | descrição |", "|---|---|---|---|---|---|"]
    for it in rk:
        m = meta.get(it["id"], {})
        linhas.append(f"| {it['n']} | {it['id']} | {m.get('fonte', it['fonte'])} | {m.get('licenca', '?')} | {m.get('largura', '?')}x{m.get('altura', '?')} | {str(m.get('desc', ''))[:60]} |")
    txt = RUBRICA + "\n## Ficha de inspeção da referência\n```json\n" + json.dumps(ficha, ensure_ascii=False, indent=1) + "\n```\n\n## Folhas para abrir\n" + "\n".join(f"- {os.path.join(pasta, f)}" for f in folhas) + "\n\n## Candidatos\n" + "\n".join(linhas) + "\n"
    open(os.path.join(jd, "pedido.md"), "w", encoding="utf-8").write(txt)
    modelo = dict(folhas_vistas=folhas, vereditos=[dict(n=it["n"], id=it["id"], veredito="REPROVADO", notas={k: 1 for k in NOTAS}, portoes={k: False for k in PORTOES}, motivo="", ajuste="") for it in rk])
    json.dump(modelo, open(os.path.join(jd, "veredito-modelo.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("pedido:", os.path.join(jd, "pedido.md"))


def validar(arq):
    v = json.load(open(arq, encoding="utf-8"))
    pasta = os.path.dirname(os.path.dirname(os.path.abspath(arq))) if os.path.basename(os.path.dirname(os.path.abspath(arq))) == "juiz" else os.path.dirname(os.path.abspath(arq))
    erros = []
    exigidas = sorted(f for f in os.listdir(pasta) if f.startswith("folha-"))
    vistas = set(v.get("folhas_vistas", []))
    for f in exigidas:
        if f not in vistas:
            erros.append(f"folha {f} não consta como vista")
    cont = dict(APROVADO=0, APROVADO_COM_AJUSTE=0, REPROVADO=0)
    for x in v.get("vereditos", []):
        ver = x.get("veredito")
        if ver not in cont:
            erros.append(f"#{x.get('n')}: veredito inválido"); continue
        cont[ver] += 1
        n, p = x.get("notas", {}), x.get("portoes", {})
        if set(n) != set(NOTAS) or set(p) != set(PORTOES):
            erros.append(f"#{x.get('n')}: notas ou portões incompletos"); continue
        ok_p = all(p.values())
        if ver == "APROVADO" and not (ok_p and n["similaridade"] >= 4 and min(n.values()) >= 3):
            erros.append(f"#{x['n']}: APROVADO sem cumprir portões/notas")
        if ver == "APROVADO_COM_AJUSTE" and not (ok_p and n["similaridade"] >= 3 and x.get("ajuste", "").strip()):
            erros.append(f"#{x['n']}: APROVADO_COM_AJUSTE sem portões, similaridade 3+ ou texto de ajuste")
        if ver == "REPROVADO" and not x.get("motivo", "").strip():
            erros.append(f"#{x['n']}: REPROVADO sem motivo")
    print(cont)
    if erros:
        print("\n".join("ERRO " + e for e in erros))
        sys.exit(1)
    print("veredito válido")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("preparar", "validar"):
        print(__doc__); sys.exit(2)
    (preparar if sys.argv[1] == "preparar" else validar)(sys.argv[2])
