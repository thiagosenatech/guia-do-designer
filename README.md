# Guia do Designer

Skill que monta carrosséis de Instagram editáveis no Photoshop (PSD em camadas, textos e formas editáveis), com marca cadastrada, checagem automática de rigor e um banco de elementos com busca e juiz.

## Instalar

Leia [INSTALAR.md](INSTALAR.md). Resumo: coloque esta pasta, renomeada para `guia-do-designer`, em `~/.claude/skills/` e peça um carrossel.

## O que tem

- `SKILL.md`: instruções da skill.
- `scripts/`: bibliotecas do Photoshop (.jsx), checagem de rigor, previews, busca e ranqueamento de elementos, juiz e admissão no banco, aprendizado do gosto da marca e teste de estresse do texto.
- `marcas/`: perfil da marca (exemplo: Thiago Sena) e `marca/` com o modelo para cadastrar outra.
- `referencias/`: guias de composição, tipografia, cor e do banco de elementos.
- `guia/`: PDF do guia (32 páginas).

## Requisitos

Photoshop (assinatura Adobe) para rodar os scripts .jsx. Sem Photoshop, o INSTALAR.md traz alternativas (Figma e Photopea). Python 3 com Pillow e numpy para os scripts de elementos.

## Autor

Thiago Sena · thiagosena.tech
