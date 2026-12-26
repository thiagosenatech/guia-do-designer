#target photoshop
// Lista os nomes PostScript das fontes instaladas que contêm o termo.
// Uso: COPIE este arquivo para a pasta da marca, troque BUSCA e rode lá (RODAR). O resultado sai em fontes.txt ao lado da cópia.
var BUSCA = "Inter";
var f = new File(new File($.fileName).parent.absoluteURI + "/fontes.txt"); f.encoding = "UTF-8"; f.open("w");
for (var i = 0; i < app.fonts.length; i++) if (app.fonts[i].postScriptName.toLowerCase().indexOf(BUSCA.toLowerCase()) >= 0 || app.fonts[i].family.toLowerCase().indexOf(BUSCA.toLowerCase()) >= 0) f.writeln(app.fonts[i].postScriptName + "  |  " + app.fonts[i].family + " " + app.fonts[i].style);
f.close();
