# Teste de estresse do texto

O cliente vai trocar os textos. Uma arte que só fica boa com o texto que você escolheu é frágil. Antes de entregar um carrossel que será editado, rode a arte com texto pior.

## Como
1. Com o job aprovado, rode `python scripts/estresse.py <pasta>/job.jsx`. Saem quatro cópias do job:
   - `job_estresse_longo.jsx`: textos com cerca de 1,8 vez o tamanho.
   - `job_estresse_curto.jsx`: só a primeira palavra de cada texto.
   - `job_estresse_acento.jsx`: uma palavra em caixa alta com til e cedilha no meio.
   - `job_estresse_numero.jsx`: números grandes com moeda (`R$ 12.345,67`).
2. Rode cada uma com o RODAR, **cada uma em pasta própria** (copie o `plano.md` e a marca). A `checagem.txt` de cada pasta mostra o que quebra.
3. Leia as prévias. O que mais costuma quebrar: título em quatro linhas passando do bloco, número que estoura o card, palavra solta numa linha, texto que invade o objeto ao lado.
4. Corrija o que quebrar de modo que o texto normal também fique bom: caixa que cresce para um lado seguro, limite de caracteres informado na legenda do job, escala com folga. Não resolva encolhendo a fonte abaixo do mínimo.
5. Informe ao usuário o limite de cada campo editável, por exemplo "título: até 38 caracteres".

## O que não é estresse
Mudar a marca, o formato ou o número de slides. Isso é outro pedido.

## Limite
O estresse só troca textos escritos como `TIPO.t(...)` e `TIPO.bloco(...)` no job. Textos montados por código próprio ficam de fora: confira à mão.
