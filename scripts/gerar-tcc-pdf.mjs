import { readFileSync, writeFileSync } from "node:fs";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const txt = readFileSync(".cloud-attachments/2acca900a9dde1293440bca3f20ba85205e1812e9dad7ecf1dc3c6ae1d328240.txt", "utf8");

function limpar(s) {
  return s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "-")
    .replace(/\s+/g, " ")
    .split("")
    .filter((c) => {
      const n = c.charCodeAt(0);
      return (n >= 32 && n <= 126) || (n >= 160 && n <= 255);
    })
    .join("");
}

function quebrar(texto, fonte, tamanho, larguraMax) {
  const linhas = [];
  const palavras = texto.split(" ");
  let linha = "";
  for (const p of palavras) {
    const teste = linha ? linha + " " + p : p;
    if (fonte.widthOfTextAtSize(teste, tamanho) <= larguraMax || !linha) {
      linha = teste;
    } else {
      linhas.push(linha);
      linha = p;
    }
  }
  if (linha) linhas.push(linha);
  return linhas;
}

const doc = await PDFDocument.create();
doc.setTitle("TCC OdontoFarma");
doc.setAuthor("Rodrigo Dantas dos Santos Junior");
const normal = await doc.embedFont(StandardFonts.Helvetica);
const negrito = await doc.embedFont(StandardFonts.HelveticaBold);

const LARG = 595;
const ALT = 842;
const MARGEM = 56;
const LARG_UTIL = LARG - MARGEM * 2;
let pagina = doc.addPage([LARG, ALT]);
let y = ALT - MARGEM;

function novaPaginaSePrecisar(precisa) {
  if (y - precisa < MARGEM) {
    pagina = doc.addPage([LARG, ALT]);
    y = ALT - MARGEM;
  }
}
function titulo(texto, tamanho) {
  novaPaginaSePrecisar(tamanho + 24);
  const linhas = quebrar(texto, negrito, tamanho, LARG_UTIL);
  for (const l of linhas) {
    pagina.drawText(l, { x: MARGEM, y, size: tamanho, font: negrito, color: rgb(0.05,0.05,0.08) });
    y -= tamanho + 6;
  }
  y -= 8;
}
function paragrafo(texto) {
  const linhas = quebrar(texto, normal, 11, LARG_UTIL);
  for (const l of linhas) {
    novaPaginaSePrecisar(16);
    pagina.drawText(l, { x: MARGEM, y, size: 11, font: normal, color: rgb(0.12,0.12,0.14) });
    y -= 16;
  }
  y -= 10;
}

titulo("RODRIGO DANTAS DOS SANTOS JUNIOR", 16);
titulo("SEGURANCA MEDICAMENTOSA EM ODONTOPEDIATRIA: DESAFIOS DO CALCULO FARMACOLOGICO, RISCOS DE ERROS DE DOSAGEM E DESENVOLVIMENTO DE UMA FERRAMENTA DIGITAL DE APOIO A FORMACAO ACADEMICA", 14);
paragrafo("Trabalho de Conclusao de Curso - OdontoFarma (2026).");
paragrafo("Nota: este PDF foi gerado a partir do texto do TCC anexado ao chat. Se voce salvar o PDF original como public/tcc-odonto.pdf, ele substitui este arquivo.");
y -= 6;

const texto = limpar(txt);
const paragrafos = texto.split(/(?<=[.!?])\s+(?=[A-Z0-9\[\(])|\s{2,}/).map(s=>s.trim()).filter(Boolean);
for (const p of paragrafos) {
  const primeira = p.slice(0, 80).toUpperCase();
  const ehTitulo = p.length < 140 && (primeira === p.slice(0,80).toUpperCase()) && !p.endsWith(".") ;
  if (ehTitulo && /RESUMO|ABSTRACT|INTRODU|OBJET|METOD|RESULT|DISCUS|CONCLU|REFER|ANEXO|SUMARIO|CAPITULO|\d+\s*[.-]\s*[A-Z]/.test(primeira)) {
    titulo(p, 12);
  } else {
    paragrafo(p);
  }
}

const bytes = await doc.save();
writeFileSync("public/tcc-odonto.pdf", bytes);
console.log("paginas:", doc.getPageCount(), "bytes:", bytes.length);
