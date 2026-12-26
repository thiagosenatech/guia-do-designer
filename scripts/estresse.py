# Teste de estresse do texto: o cliente vai trocar os textos, então a arte tem de aguentar texto pior que o seu.
# Uso: python estresse.py <job.jsx>   -> grava job_estresse_longo.jsx, _curto.jsx, _acento.jsx, _numero.jsx ao lado do job.
# Depois rode cada um com RODAR (pasta própria) e leia a checagem. O que quebrar só com texto diferente é frágil.
import sys as _s
if hasattr(_s.stdout, "reconfigure"): _s.stdout.reconfigure(encoding="utf-8")
import io, os, re, sys

CHAMADA = re.compile(r'(TIPO\.(?:t|bloco)\(\s*\w+\s*,\s*"[^"]*"\s*,\s*)"((?:[^"\\]|\\.)*)"')
ACENTO = ["AÇÃO", "ÉPOCA", "ÚNICO", "SÃO JOÃO", "ÂNGULO", "CORAÇÃO"]

def longo(s):
    p = s.split(); extra = (p * 3)[:max(3, int(len(p) * 0.8))]
    return " ".join(p + extra)

def curto(s):
    p = s.split(); return p[0] if p else s

def acento(s):
    p = s.split(); i = len(p) // 2; p.insert(i, ACENTO[len(s) % len(ACENTO)]); return " ".join(p)

def numero(s):
    return "R$ 12.345,67" if len(s) < 14 else s + " R$ 12.345,67"

MODOS = {"longo": longo, "curto": curto, "acento": acento, "numero": numero}

def gerar(job):
    t = io.open(job, encoding="utf-8-sig").read(); pasta = os.path.dirname(os.path.abspath(job)); saidas = []
    for nome, f in MODOS.items():
        def troca(m):
            v = m.group(2)
            novo = f(v.replace("\\n", " ")) if "\\n" in v else f(v)
            return m.group(1) + '"' + novo.replace('"', '\\"') + '"'
        s, n = CHAMADA.subn(troca, t)
        s = re.sub(r"\bCHECAR\s*=\s*(false|0)", "CHECAR = true", s)
        dest = os.path.join(pasta, "job_estresse_%s.jsx" % nome)
        io.open(dest, "w", encoding="utf-8-sig").write(s); saidas.append((nome, n, dest))
    return saidas

if __name__ == "__main__":
    if len(sys.argv) != 2: print(__doc__); sys.exit(2)
    for nome, n, dest in gerar(sys.argv[1]): print("%-7s %3d textos trocados -> %s" % (nome, n, dest))
