# Aprender o gosto da marca

Toda correção do usuário é gosto que a skill ainda não tinha. Se ninguém escrever, o próximo carrossel repete o erro e ele corrige de novo. Este passo transforma correções em regras com o motivo, na pasta da marca.

## Regras duras
1. **Só o gosto do usuário.** Toda regra nasce de algo que ele disse, editou ou confirmou. Regra que "parece boa prática" é o seu gosto, e o seu gosto era o que ele corrigia.
2. **Nunca invente o motivo.** Se ele não deu, escreva um candidato marcado como inferido e peça confirmação. Motivo errado se estende a casos onde não vale.
3. **Proponha e pare.** Mostre todas as candidatas. Grave só as que ele aprovar.
4. **Medida vale mais que frase.** Se a violação dá para achar medindo (palavra proibida, corpo mínimo, limite de caracteres, cor), ponha uma checagem junto. O `rigor.py` roda sozinho; frase em arquivo longo é esquecida.
5. **Escreva para quem não estava aqui.** Nada de "como combinamos". Nomeie a classe do elemento e o valor.

## Passo a passo
1. **Colete.** Releia a conversa e o que ele alterou à mão. Cinco sinais:

| Sinal | Exemplo | O que ensina |
|---|---|---|
| Correção direta | "o apoio some no celular" | a regra e, em geral, o motivo |
| Edição silenciosa | ele trocou o corpo de 28 para 34 no PSD | o valor dele é a regra |
| Pedido repetido | "menor" → "ainda grande" → "ok" | onde ele parou, não os passos |
| Recusa | escolheu a capa B, apagou o carimbo | o que não fazer (o motivo costuma faltar: pergunte) |
| Escolha não óbvia confirmada | "mantém o número fora do card" | só vale registrar se um agente novo faria diferente |

Fora disso: erro de execução, texto de um post só ("o título é Preços") e correção de entendimento do pedido.

2. **Filtre.** Outro carrossel da marca cometeria o mesmo erro? Se não, é caso único: descarte. Se já existe regra igual, a regra falhou: reescreva a existente mais estrita (número, "nunca"), não duplique. Se contradiz uma existente, mostre as duas e ele escolhe.
3. **Generalize pela classe.** Instância ("o card do slide 3 sem sombra") protege pouco. Universal ("nunca sombra") quebra exceções. Classe ("cartões e balões se separam do fundo por tom, nunca por sombra projetada") é o que se grava. Se a mesma correção apareceu em dois elementos diferentes, é classe.
4. **Autoteste.** Leia só a regra e o motivo e imagine o pedido original. Um agente que não sabe mais nada faria o certo? Se ainda erra, acrescente o valor ou a exceção.
5. **Monte `correcoes.json`** na pasta do carrossel (campos em `scripts/gosto.py`), rode `python scripts/gosto.py propor "<pasta da marca>" correcoes.json`, mostre ao usuário o que passou e o que foi recusado e por quê.
6. **Grave o aprovado:** marque `"aprovado": true` nas que ele aceitou e rode `gosto.py gravar`. Saem `gosto.json` (lido pelo `rigor.py`) e `gosto.md` (leia antes de propor conceito).

## Checagens que o rigor já executa
`texto_proibido` (lista de palavras), `corpo_min` (px), `max_caracteres` (regex do nome da camada e limite), `cor_proibida` (lista de #RRGGBB). Se a regra não cabe em nenhuma, fica só no `gosto.md`.

## Quando rodar
No fim de todo carrossel entregue, antes de registrar no `historico.md`, e sempre que o usuário disser "para de errar isso".
