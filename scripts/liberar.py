# Portão de entrega. Só cria a pasta entrega/ (o que se mostra ao usuário) se a checagem está em 0 erros e a crítica desta prévia tem 19/24 ou mais.
# Uso: python3 liberar.py "<pasta do carrossel>"
import os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rigor
def main(p):
    ent = os.path.join(p, "entrega"); falta = []
    if os.path.isdir(ent): shutil.rmtree(ent)
    ne = rigor.main(p)   # mede de novo: não confia no arquivo
    if ne: falta.append("%d erro(s) na checagem.txt" % ne)
    t = rigor.ler(os.path.join(p, "critica.md")); s = rigor.selo(p)
    if not t: falta.append("falta critica.md (modelo em marca/critica_modelo.md)")
    else:
        if s not in t: falta.append("critica.md é de outra versão da arte: olhe os slides de novo e escreva o selo " + s)
        tb = rigor.tabela(t); soma = 0
        for i in range(1, 13):
            c = tb.get(i)
            if not c or len(c) < 4 or not re.match(r"^[012]$", c[2]): falta.append("critério %d sem nota 0, 1 ou 2" % i); continue
            soma += int(c[2])
            if c[2] == "0": falta.append("critério %d com nota 0 (%s)" % (i, c[1]))
            if len(c[3]) < 25: falta.append("critério %d sem evidência do que se vê na arte" % i)
        if 11 in tb and len(tb[11]) > 3 and not (re.search("entrelinha", tb[11][3], re.I) and re.search(r"\d+ ?px", tb[11][3])): falta.append("critério 11 sem a entrelinha medida em px (linha \"entrelinha\" da checagem.txt)")
        if soma < 19: falta.append("nota %d/24, mínimo 19" % soma)
    if falta: print("BLOQUEADO, não mostre ao usuário:\n- " + "\n- ".join(falta)); return 1
    os.makedirs(ent); shutil.copy2(os.path.join(p, "previa.jpg"), ent)
    for f in sorted(os.listdir(os.path.join(p, "previa"))): shutil.copy2(os.path.join(p, "previa", f), ent)
    print("LIBERADO: nota %d/24, 0 erros. Mostre o que está em entrega/" % soma); return 0
if __name__ == "__main__": sys.exit(main(os.path.abspath(sys.argv[1])))
