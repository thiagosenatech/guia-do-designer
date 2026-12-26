# Aprender o gosto da marca: transforma correções do usuário em regras com o motivo.
# Uso:  python gosto.py propor <pasta-da-marca> <correcoes.json>   (valida e mostra; não grava)
#       python gosto.py gravar <pasta-da-marca> <correcoes.json>   (grava só o que tem "aprovado": true)
# Cada correção: {"regra","motivo","motivo_de":"usuario|inferido","motivo_confirmado":bool,"nivel":"classe",
#                 "citacao","aprovado":bool,"checagem":{...opcional...}}
# Checagens que o rigor.py executa sozinho: ver CHECAGENS abaixo.
import sys as _s
if hasattr(_s.stdout, "reconfigure"): _s.stdout.reconfigure(encoding="utf-8")
import datetime, io, json, os, re, sys

CHECAGENS = {
    "texto_proibido": "valor: lista de palavras ou expressões que não podem aparecer em nenhum texto",
    "corpo_min": "valor: tamanho mínimo em px para texto que não seja rótulo",
    "max_caracteres": "nome: regex do nome da camada; valor: máximo de caracteres do texto",
    "cor_proibida": "valor: lista de cores #RRGGBB que não podem ser a cor de um texto (tolerância 12)",
}

def ler(p, d=None):
    return json.load(io.open(p, encoding="utf-8")) if os.path.isfile(p) else d

def palavras(s): return set(re.findall(r"\w{4,}", s.lower()))

def semelhanca(a, b):
    a, b = palavras(a), palavras(b)
    return len(a & b) / float(len(a | b) or 1)

def validar(c, existentes):
    e = []
    for k in ("regra", "motivo", "citacao"):
        if len(str(c.get(k, "")).strip()) < 8: e.append("falta \"%s\"" % k)
    if c.get("nivel") != "classe": e.append("nível deve ser \"classe\": instância protege só este caso, universal quebra exceções")
    if c.get("motivo_de") not in ("usuario", "inferido"): e.append("motivo_de deve ser \"usuario\" ou \"inferido\"")
    if c.get("motivo_de") == "inferido" and not c.get("motivo_confirmado"): e.append("motivo inferido: o usuário precisa confirmar antes de gravar")
    r = str(c.get("regra", ""))
    if not re.search(r"\b(sempre|nunca)\b|\d", r, re.I) and not c.get("preferencia"): e.append("regra sem \"sempre\", \"nunca\" ou valor: escreva estrita (ou marque preferencia:true se o usuário a deu como preferência)")
    if re.search(r"(como combinamos|de antes|aquele|aquela|o de cima)", r, re.I): e.append("a regra precisa fazer sentido para quem não estava aqui: nomeie a classe e o valor")
    ch = c.get("checagem")
    if ch is not None:
        if ch.get("tipo") not in CHECAGENS: e.append("checagem desconhecida: %s" % ch.get("tipo"))
        elif "valor" not in ch: e.append("checagem sem valor")
    for x in existentes:
        if semelhanca(r, x["regra"]) >= .7: e.append("parecida com a regra %s (\"%s\"): reescreva a existente mais estrita em vez de duplicar" % (x.get("id", "desta lista"), x["regra"][:60])); break
    return e

def md(regras):
    o = ["# Gosto da marca", "", "Regras que vieram de correções do usuário. Cada uma tem o motivo. Leia antes de propor conceito.", ""]
    for x in regras:
        o.append("- **%s** %s\n  - Motivo (%s): %s\n  - Origem: %s%s" % (x["id"], x["regra"], "do usuário" if x["motivo_de"] == "usuario" else "inferido e confirmado", x["motivo"], x["citacao"], ("\n  - Checagem automática: " + x["checagem"]["tipo"]) if x.get("checagem") else ""))
    return "\n".join(o) + "\n"

def main(modo, marca, arq):
    cs = ler(arq, [])
    if not isinstance(cs, list): print("correcoes.json deve ser uma lista"); return 2
    pj = os.path.join(marca, "gosto.json"); regras = ler(pj, [])
    bons, ruins = [], []
    for c in cs:
        e = validar(c, regras + bons)
        (ruins if e else bons).append((c, e) if e else c)
    for c, e in ruins: print("NÃO ENTRA: \"%s\"\n   %s" % (str(c.get("regra", ""))[:70], "\n   ".join(e)))
    aprov = [c for c in bons if c.get("aprovado")]
    for c in bons: print("%s: \"%s\" (%s)" % ("APROVADA" if c.get("aprovado") else "aguarda aprovação", c["regra"][:70], c["motivo_de"]))
    if modo != "gravar": return 0
    n = len(regras)
    for c in aprov:
        n += 1; item = {"id": "G%02d" % n, "data": datetime.date.today().isoformat()}
        item.update({k: c[k] for k in ("regra", "motivo", "motivo_de", "citacao")})
        if c.get("checagem"): item["checagem"] = c["checagem"]
        regras.append(item)
    if aprov:
        io.open(pj, "w", encoding="utf-8").write(json.dumps(regras, ensure_ascii=False, indent=1))
        io.open(os.path.join(marca, "gosto.md"), "w", encoding="utf-8").write(md(regras))
    print("gravadas: %d" % len(aprov)); return 0

if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("propor", "gravar"): print(__doc__); sys.exit(2)
    sys.exit(main(sys.argv[1], os.path.abspath(sys.argv[2]), sys.argv[3]))
