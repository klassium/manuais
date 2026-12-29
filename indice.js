// Índice e pesquisa por procedimento (sem tokens).
// O manual é dividido em secções a partir dos marcadores do PDF e dos títulos (letra maior ou "5.2.1 Título").
import { GLOSSARIO, VAZIAS } from "./glossario.js";

export const VERSAO_INDICE = 2;
export const norm = s => " " + s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9.,]+/g, " ").replace(/[.,](?!\d)/g, " ").replace(/\s+/g, " ").trim() + " ";

/* ---------- pergunta -> conceitos ---------- */
const tipoDe = t => t.includes("tightening torque") ? "aperto" : t.includes("disassembl") ? "desmontar" : t.includes("replace") ? "desmontar" : t.includes("installation") ? "montar" : /^(front|rear|left|right)$/.test(t.find(x => /^(front|rear|left|right)$/.test(x)) || "") ? "lado" : "outra";
const GLOSSAS = GLOSSARIO.trim().split("\n").flatMap(l => {
  const acao = l[0] === "*", exata = l[0] === "=", [pt, en, es, nao, vago] = l.replace(/^[*=]/, "").split("|");
  const termos = [...new Set([...pt.split(","), ...en.split(","), ...es.split(",")].map(x => norm(x).trim()))];
  const tipo = acao ? tipoDe(termos) : "peca", extra = nao ? { fora: nao.split(","), vagos: vago ? vago.split(",") : [] } : {};
  return pt.split(",").map(k => ({ ks: norm(k).trim().split(" ").filter(w => !VAZIAS.has(w)), termos, tipo, peso: acao ? .45 : 1, extra, exata }));
}).filter(x => x.ks.length).sort((a, b) => b.ks.length - a.ks.length || b.ks.join("").length - a.ks.join("").length);
// Posições das palavras de ks em ws, por ordem e no máximo com 2 pelo meio
function acha(ws, ks, exata) {
  for (let i = 0; i < ws.length; i++) {
    const pos = [];
    for (let j = i, k = 0; j < ws.length && k < ks.length && (k === 0 ? j === i : j - pos[k - 1] <= 3); j++) if (exata ? ws[j] === ks[k] : ws[j]?.startsWith(ks[k])) { pos.push(j); k++; }
    if (pos.length === ks.length) return pos;
  }
  return null;
}

// A primeira palavra diz o que ele quer ver primeiro: "localização bcm", "esquema bcm", "funcionamento bcm"
const PEDIDOS = {
  local: / (localiz\w*|locali[sz]acao|ubicacion|location|(em que |qual o )?sitio|posicao(?= d[aeo]s? )|a?onde (e que )?(se )?(fica|ficam|esta|estao|encontra|encontram|encontro|e|sao)|donde esta)(?= )/g,
  esquema: / ((esquemas?|diagramas?|circuitos?)( (eletric|electric)\w*)?( de ligac\w*)?|ligacoes (eletric|electric)\w*|pinagem|pinout|wiring diagram|circuit diagram)(?= )/g,
  func: / (como (e que )?(funciona|funcionam|trabalha)|(?<!mau )funcionamento|principio de funcionamento)(?= )/g,
};
const TERMOS_PEDIDO = { local: ["location"], esquema: ["wiring diagram", "circuit diagram", "schematic"], func: ["working principle", "operation"] };
export const pedidoDe = gs => gs.find(g => PEDIDOS[g.tipo])?.tipo;
export function grupos(q) {
  let limpa = norm(q);
  const quer = Object.keys(PEDIDOS).map(k => [k, limpa.search(PEDIDOS[k])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0];
  for (const re of Object.values(PEDIDOS)) limpa = limpa.replace(re, " ");
  const ws = limpa.trim().split(" ").filter(w => w && !VAZIAS.has(w)), g = [];
  for (const x of GLOSSAS) {
    const pos = acha(ws, x.ks, x.exata);
    if (!pos) continue;
    pos.forEach(i => ws[i] = null);
    if (!g.some(y => y.termos === x.termos)) g.push({ termos: x.termos, peso: x.peso, tipo: x.tipo, ...x.extra });
  }
  for (const w of ws) if (w && w.length > 1) g.push({ termos: [w.length > 5 ? w.replace(/(oes|ao|s)$/, "") : w], peso: 1, tipo: "peca", solta: w });
  if (quer) g.push({ termos: TERMOS_PEDIDO[quer], peso: .45, tipo: g.length || quer === "local" ? quer : "peca" });
  return g;
}
export const marcasDe = gs => {
  const f = gs.filter(g => g.peso >= 1);
  const l = f.length ? f : gs;
  return Object.assign(l.flatMap(g => [...g.termos, ...(g.vagos ?? [])]), { fora: l.flatMap(g => g.fora ?? []) });
};

/* ---------- encontrar expressões ---------- */
const palavra = (txt, w, de = 0) => {   // início de palavra; palavras curtas têm de ser exatas
  for (let i = de - 1; (i = txt.indexOf(" " + w, i + 1)) >= 0;) if (w.length > 3 || txt[i + w.length + 1] === " ") return i;
  return -1;
};
// Quantas vezes aparece a expressão. "door trim" também conta em "door inner trim panel",
// mas não quando "door" e "trim" estão em frases diferentes da página.
export function conta(txt, termo) {
  const ps = termo.split(" ");
  let n = 0;
  if (ps.length === 1) { for (let i = -1; (i = palavra(txt, termo, i + 1)) >= 0;) n++; return n; }
  const anc = ps.reduce((a, b) => b.length > a.length ? b : a), folga = 22;
  for (let i = -1; n < 40 && (i = palavra(txt, anc, i + 1)) >= 0;) {
    const a = txt.lastIndexOf(" ", Math.max(0, i - folga)), pedaco = txt.slice(Math.max(0, a), i + anc.length + folga);
    if (ps.every(p => palavra(pedaco, p) >= 0)) n++;
  }
  return n;
}
// Tapa o que não é a peça: "power battery low voltage" é a de alta tensão, não a de 12 V
const tapa = (txt, g) => g.fora ? txt.replace(g.re ??= new RegExp(`(${g.fora.join("|")})`, "g"), m => m.replace(/ /g, "_")) : txt;
const melhorConta = (txt, g) => {
  const t = tapa(txt, g); let m = 0;
  for (const x of g.termos) m = Math.max(m, conta(t, x));
  for (const x of g.vagos ?? []) m = Math.max(m, .5 * conta(t, x));
  return m;
};

/* ---------- criar o índice ---------- */
const GENERICO = /^(removal|remove|installation|install|disassembly|assembly|reassembly|inspection|check|caution|warning|note|notes|danger|overview|precautions?|specifications?|tools?|special tools?|preparation|procedure|operation|description|general|steps?|contents|index|desmontaje|montaje|instalacion|inspeccion|atencion|nota|advertencia|precaucion|removal and installation|disassembly and assembly)$/;
const limpo = t => norm(t).trim().replace(/^[\d. ]+/, "");
export const eGenerico = t => GENERICO.test(limpo(t));

// itens do PDF -> linhas {t, h}
export function linhasDe(itens) {
  const out = []; let t = "", h = 0;
  const fecha = () => { const x = t.replace(/\s+/g, " ").trim(); if (x) out.push({ t: x, h }); t = ""; h = 0; };
  for (const i of itens) {
    if (i.str == null) continue;
    t += i.str;
    if (i.str.trim()) h = Math.max(h, i.height || Math.hypot(i.transform?.[2] ?? 0, i.transform?.[3] ?? 0));
    if (i.hasEOL) fecha();
  }
  fecha();
  return out;
}
const eIndice = t => (t.match(/\.{4,}|(\. ){4,}|…{2,}/g) || []).length > 5;

export function criarIndice(paginas, marcadores = []) {   // paginas: [[{t,h}]]  marcadores: [{t,p}]
  const alturas = new Map(), repetidas = new Map();
  for (const ls of paginas) for (const l of ls) {
    const h = Math.round(l.h * 2) / 2;
    alturas.set(h, (alturas.get(h) || 0) + l.t.length);
    const k = l.t.replace(/\d+/g, "").trim().toLowerCase(); if (k.length < 90) repetidas.set(k, (repetidas.get(k) || 0) + 1);
  }
  const corpo = [...alturas].sort((a, b) => b[1] - a[1])[0]?.[0] || 10, demais = Math.max(8, paginas.length * .04);
  const tit = [];
  for (const m of marcadores) if (m.t && m.p && !eGenerico(m.t)) tit.push({ t: m.t.trim(), p: m.p, topo: true, o: -1 });
  paginas.forEach((ls, i) => {
    if (eIndice(ls.map(l => l.t).join("\n"))) return;
    ls.forEach((l, o) => {
      const s = l.t, numerado = /^\d+(\.\d+){1,5}\.?\s*[A-ZÀ-Ý]/.test(s);
      if (s.length < 4 || s.length > 95 || !(numerado || l.h >= corpo * 1.15)) return;
      if (!/[A-Za-zÀ-ÿ]{3}/.test(s) || /[.;:,]$/.test(s) || eGenerico(s) || /^\d+[.)]\s/.test(s)) return;
      if ((repetidas.get(s.replace(/\d+/g, "").trim().toLowerCase()) || 0) > demais) return;
      tit.push({ t: s, p: i + 1, topo: o < 4, o });
    });
  });
  tit.sort((a, b) => a.p - b.p || a.o - b.o);
  const sec = [];
  for (const t of tit) {
    const u = sec.at(-1), a = limpo(t.t);
    if (u && u.p === t.p && (limpo(u.t) === a || (u.o < 0 && a.includes(limpo(u.t))))) { if (u.t.length < t.t.length) u.t = t.t; continue; }
    if (u && limpo(u.t) === a && t.p - u.ult <= 1) { u.ult = t.p; continue; }   // título repetido no topo da página seguinte
    sec.push({ ...t, ult: t.p });
  }
  // Número impresso no manual: a diferença para a posição no PDF é igual em quase todas as páginas
  const dif = new Map(); let desv = 0;
  paginas.forEach((ls, i) => { for (const l of [...ls.slice(0, 3), ...ls.slice(-4)]) { const m = l.t.match(/^(\d{1,5})$|\s(\d{1,5})$|^(\d{1,5})\s/); if (m) { const d = +(m[1] ?? m[2] ?? m[3]) - i - 1; dif.set(d, (dif.get(d) || 0) + 1); } } });
  const mais = [...dif].sort((a, b) => b[1] - a[1])[0]; if (mais && mais[0] >= 0 && mais[1] >= paginas.length * .5) desv = mais[0];
  return { v: VERSAO_INDICE, desv, pags: paginas.map(ls => ls.map(l => l.t).join("\n")), sec: sec.map(s => [s.t, s.p, s.topo ? 1 : 0]) };
}
const separa = t => t.replace(/([a-z]{3})([A-Z][a-z])/g, "$1 $2").replace(/([a-z)])([A-Z]{2}\d{5,})/g, "$1 $2");   // "MethodPower" -> "Method Power"
/* ---------- siglas, conforme o manual ---------- */
const MIUDAS = new Set(["of", "and", "the", "for", "to", "in", "de", "del", "la", "y", "e", "do", "da"]);
// "BCM" + ["Body","Control","Module","BMS",...] -> "Body Control Module"; null se as iniciais não baterem certo
function nomeDe(sigla, ps) {
  const ls = sigla.toLowerCase().replace(/[^a-z]/g, ""), out = []; let j = 0, falhas = 0;
  if (ls.length < 2) return null;
  for (const p of ps) {
    if (!/^[A-Za-z][A-Za-z-]*$/.test(p)) return null;
    out.push(p);
    if (MIUDAS.has(p.toLowerCase())) { if (!j) return null; continue; }
    const bocados = p.toLowerCase().split("-").filter(Boolean), antes = j;
    for (const b of bocados) if (b[0] === ls[j]) j++;
    if (j === antes && (!j || ++falhas > 1)) return null;
    if (j === ls.length) return out.length > 1 || bocados.length > 1 ? out.join(" ") : null;
  }
  return null;
}
const SIGLA = /^[A-Z][A-Z0-9-]{1,6}$/;
// Lê a lista de abreviaturas e também o texto corrido: "Body Control Module (BCM)" ou "BCM (Body Control Module)"
function lerSiglas(pags) {
  const m = new Map(), soma = (s, nome, peso) => { if (!nome) return false; const k = s.toLowerCase(), n = norm(nome).trim(); if (!m.has(k)) m.set(k, new Map()); const v = m.get(k), x = v.get(n) ?? { nome, c: 0 }; x.c += peso; v.set(n, x); return true; };
  for (const x of pags) {
    const t = x.t.replace(/\s+/g, " ");
    for (const a of t.matchAll(/((?:[A-Za-z][A-Za-z-]* ){1,8})\(([A-Z][A-Z0-9-]{1,6})\)/g)) {
      const ps = a[1].trim().split(" ");
      for (let i = ps.length - 1; i >= 0; i--) { const n = nomeDe(a[2], ps.slice(i)); if (n && n.split(" ").length === ps.length - i) { soma(a[2], n, 1); break; } }
    }
    for (const a of t.matchAll(/\b([A-Z][A-Z0-9-]{1,6}) ?\(([A-Za-z][A-Za-z -]{4,70})\)/g)) soma(a[1], nomeDe(a[1], a[2].trim().split(" ")), 1);
    // Tabela: sigla e nome na mesma linha ou em linhas seguidas, por qualquer ordem
    const ps = t.replace(/[,:;=|]/g, " ").split(" ").filter(Boolean), pares = [];
    ps.forEach((s, i) => { if (!SIGLA.test(s)) return; const n = nomeDe(s, ps.slice(i + 1, i + 10)); if (n) pares.push([s, n]); });
    const lista = /\b(abbreviations?|acronyms?|abreviaturas?|siglas)\b/i.test(x.t.slice(0, 400));
    if (lista ? pares.length > 1 : new Set(pares.map(p => p[0])).size >= 8) { x.indice = true; for (const [s, n] of pares) soma(s, n, 20); }   // a lista manda; não é página de resultados
  }
  return new Map([...m].map(([k, v]) => [k, [...v.values()].sort((a, b) => b.c - a.c).filter((x, i, l) => !i || (i < 3 && l[0].c < 20 && x.c >= l[0].c / 3)).map(x => x.nome)]));
}
// Quem escreve o nome por extenso é como se escrevesse a sigla
export function porSigla(q, livros) {
  let n = norm(q);
  const nomes = livros.flatMap(({ ix }) => [...ix.siglas].flatMap(([k, l]) => l.map(x => [norm(x), k]))).sort((a, b) => b[0].length - a[0].length);
  for (const [nome, k] of nomes) if (n.includes(nome)) n = n.replace(nome, ` ${k} `);
  return n.trim() === norm(q).trim() ? q : n.trim();
}
// "Body Domain Control Module" tanto pode vir como BCM, BDCM ou outra sigla que o manual dê ao mesmo nome
const irmas = (nome, livros) => {
  const n = norm(nome), ini = nome.split(/[ -]/).filter(w => w && !MIUDAS.has(w.toLowerCase())).map(w => w[0]).join("").toLowerCase();
  return [...(ini.length > 2 ? [ini] : []), ...livros.flatMap(({ ix }) => [...ix.siglas].filter(([, l]) => l.some(x => norm(x) === n)).map(([k]) => k))];
};
// Junta a cada sigla o nome que ESTE manual lhe dá (vale mais do que o glossário geral)
export function comSiglas(gs, livros) {
  return gs.map(g => {
    if (g.tipo !== "peca" || g.termos[0].includes(" ")) return g;
    const k = g.solta ?? g.termos[0], nomes = [...new Set(livros.flatMap(({ ix }) => ix.siglas.get(k) ?? []))];
    return nomes.length ? { ...g, solta: undefined, termos: [...new Set([k, ...nomes.flatMap(x => irmas(x, livros)), ...nomes.map(x => norm(x).trim())])], sigla: `${k.toUpperCase()} = ${nomes.join(" ou ")}` } : g;
  });
}
/* ---------- capítulos ---------- */
// O manual repete "2.3 System Schematic Diagram" em todos os sistemas: o que distingue é o capítulo, "2 Tire Pressure Monitoring System"
function lerCapitulos(pags, sec) {
  const ls = [], out = [];
  pags.forEach((x, i) => { if (!x.indice) x.t.split("\n").forEach((t, o) => ls.push({ t: t.trim(), p: i + 1, o })); });
  ls.forEach((l, i) => {
    const m = l.t.match(/^(\d{1,2})\.1(?![.\d])\s*[A-ZÀ-Ý]/); if (!m) return;
    const re = new RegExp(`^${m[1]}(?![.\\d])\\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ].{2,90})$`); let a = null;
    for (let k = i - 1; k >= 0 && k > i - 25 && !a; k--) { const x = ls[k].t.match(re); if (x && !/[.;:,]$/.test(x[1])) a = { p: ls[k].p, o: ls[k].o, t: x[1] }; }
    if (!a) { const s = sec.findLast(s => s.t && s.p <= l.p && s.p >= l.p - 1 && !/^\d+\.\d/.test(s.t)); if (s) a = { p: s.p, o: 0, t: s.t.replace(/^\d+\s*/, "") }; }
    out.push(a ?? { p: l.p, o: l.o, t: "" });
  });
  return out.map(c => ({ ...c, t: c.t.replace(/\s*[A-Z]{2}\d{5,}$/, ""), n: norm(c.t) }));
}
export function abrirIndice(d) {
  const pags = d.pags.map(separa).map(t => ({ t, n: norm(t), indice: eIndice(t) })), N = pags.length, sec = [];
  d.sec.forEach(([t0, p, topo], i) => {
    const t = separa(t0).replace(/\s+[A-Z]{2}\d{5,}$/, "");   // sem o código da figura
    const seg = d.sec[i + 1];
    const fim = !seg ? N : Math.max(p, seg[1] - (seg[2] ? 1 : 0));
    sec.push({ t, n: norm(t), p, fim });
  });
  const primeira = d.sec[0]?.[1] ?? N + 1;
  for (let p = 1; p < primeira; p++) sec.push({ t: "", n: "  ", p, fim: p });
  const siglas = lerSiglas(pags), caps = lerCapitulos(pags, sec);
  for (const s of sec) {
    if (!s.t) { s.cap = caps.findLast(c => c.p < s.p); continue; }
    const o = pags[s.p - 1].t.split("\n").findIndex(l => l.includes(s.t.replace(/^[\d.\s]+/, "").slice(0, 40)));
    s.cap = caps.findLast(c => c.p < s.p || (c.p === s.p && c.o <= (o < 0 ? 999 : o)));
  }
  return { pags, sec, desv: d.desv || 0, siglas };
}

/* ---------- procurar ---------- */
const SUB = {
  desmontar: /^[\d. ]*(removal|remove|disassembly|removing|desmontaje|removal and installation|disassembly and assembly)\b/,
  montar: /^[\d. ]*(installation|assembly|reassembly|installing|montaje|instalacion)\b/,
};
const temSub = (t, re) => t.split("\n").some(l => l.length < 60 && re.test(norm(l).trim()));
const OUTRO = /\b(diagnos|troubleshoot|dtc|circuit|wiring|schematic|connector|pin definition|exploded|trouble code|fault)/;

/* ---------- onde fica a peça ---------- */
const TIT_LOCAL = /\b(locations?|positions?|layout|arrangement|distribution|(components?|structure|structural|system|assembly) (diagram|drawing|view)|ubicacion|localizacion|disposicion)\b/;
const FALSO_LOCAL = /\b(position sensor|gear position|pedal position|position switch|position lamp|position signal|power distribution)\b/;
const LUGAR = "in|on|at|under|below|beneath|behind|above|inside|near|between|beside|next|to|en|debajo|detras|dentro";
const VERBO = new RegExp(`^(?: (?:assembly|assy|unit|module|itself))?(?: (?:is|are|esta|estan))? ?(?:mainly |generally |usually )?(?:located|situated|installed|mounted|fitted|arranged|placed|positioned|ubicad[ao]s?|situad[ao]s?|instalad[ao]s?) (?:${LUGAR}) `);
const RETIRAR = /^[\d. ]*(removal|remove|disassembly|replacement|installation|desmontaje)\b|\b(removal|disassembly|replacement|desmontaje)\b/;
// Frase do manual em que a peça é o sujeito: "The battery is located in ..."
const NAO_DIZ = /^ (check|make sure|ensure|confirm|verify|if|when|after|before|whether|note) | in (place|position|the correct|correct) /;   // "make sure the battery is installed in place"
function fraseLocal(t, g) {
  const corta = x => x.replace(/\s*\n\s*/g, " ").split(/(?<=[.;:])\s+(?=[A-ZÀ-Ý(•\-\d])/);
  // Linha nova com maiúscula costuma ser frase nova (assim o título não se cola à frase)
  for (const f of [...t.split(/\n(?=[A-ZÀ-Ý•(\-\d])/).flatMap(corta), ...corta(t)]) {
    if (f.length > 400 || NAO_DIZ.test(norm(f))) continue;
    const n = tapa(norm(f), g);
    for (const termo of [...g.termos, ...(g.vagos ?? [])]) for (let i = -1; (i = n.indexOf(" " + termo, i + 1)) >= 0;) {
      const resto = n.slice(i + 1 + termo.length).replace(/^\S*/, "");   // plural e terminações
      if (VERBO.test(resto)) return f.trim();
    }
  }
  return "";
}
const FALHA = /\b(dtc|troubleshoot|diagnos|fault|malfunction|open circuit|short circuit|short to|[pbcu][0-3][0-9a-f]{3}\b)/;
const DESENHO = /\b((wiring|circuit|electrical|electric|control|connection) (schematic )?(diagram|schematic|drawing)|schematic( diagram)?|esquema electrico|diagrama electrico|wiring)\b/;
const ELETRICO = /\b(wiring|circuit|electric|control schematic)/;
const FICHA = /\b(pin definition|pin assignment|pin function|pinout|terminal definition|connector|terminals?)\b/;
const REDE = /\b(topology|network (structure|diagram|architecture|topology)|topologia)\b/, CAP_REDE = /\b(network|communication|can bus|can system|gateway)\b/;
const LIVRO_ESQ = /wiring|circuit|schematic|esquema|el[eé]c?tric|\bewd\b/i;
// Manual só de esquemas: o que ele disse na app, ou o nome do ficheiro, ou quase todas as folhas a dizer "circuit diagram"
export const eLivroEsq = (m, ix) => m.esq ?? (LIVRO_ESQ.test(m.nome || "") || (ix.esq ??= ix.pags.filter(p => / (wiring|circuit) diagrams? /.test(p.n)).length >= ix.pags.length * .5));
// Sem um esquema com o nome da peça no manual de esquemas: onde começar a folhear
export function indiceEsq(livros, gs) {
  const base = gs.filter(g => g.tipo === "peca");
  return livros.filter(({ m, ix }) => eLivroEsq(m, ix)).map(({ m, ix }) => {
    const letras = ix.pags.reduce((a, p) => a + p.t.length, 0) / (ix.pags.length || 1), i = ix.pags.findIndex(p => p.indice && base.every(g => melhorConta(p.n, g))), j = ix.pags.findIndex(p => p.indice);
    return { m, p: Math.max(i, i < 0 ? j : 0, 0) + 1, semTexto: letras < 40 };
  });
}
const FUNCIONA = /^[\d. ]*(\w+ ){0,5}(operation|working principle|operating principle|operation principle|principle|functions?|function description|functional description|description|overview|introduction|funcionamiento|descripcion)$/;
const curta = l => l.length < 70;
// Dos esquemas de outros sistemas basta um por capítulo
const umPorSistema = l => { const v = new Set(); return l.filter(r => { if (r.nivel !== 2 || !r.cap) return true; const k = r.m.carro + r.cap; return !v.has(k) && v.add(k); }); };
// Uma só passagem pelos manuais, para cada peça: onde fica, como funciona e o esquema elétrico
export function aspetos(livros, gs) {
  const pecas = gs.filter(g => g.tipo === "peca"), base = pecas.filter(g => livros.some(({ ix }) => ix.pags.some(p => melhorConta(p.n, g))));
  const local = [], func = [], esquema = [];
  if (!base.length) return { local, func, esquema };
  for (const { m, ix } of livros) {
    const secDe = ix.pags.map(() => []), livroEsq = eLivroEsq(m, ix);
    for (const s of ix.sec) for (let p = s.p; p <= Math.min(s.fim, s.p + 11); p++) secDe[p - 1].push(s);
    ix.pags.forEach((x, i) => {
      if (x.indice) return;
      const c = base.map(g => melhorConta(x.n, g)), tem = c.every(Boolean), doCap = s => !!s.cap?.t && base.every(g => melhorConta(s.cap.n, g));
      if (!tem && !secDe[i].some(doCap)) return;
      const linhas = x.t.split("\n").map(l => ({ l, n: norm(l) })), vezes = Math.min(...c);
      const legenda = linhas.some(({ l, n }) => l.length < 60 && /^\s*[(\[]?\d{1,2}[)\].\s-]/.test(l) && base.every(g => melhorConta(n, g)));
      const frase = base.length === 1 ? fraseLocal(x.t, base[0]) : base.map(g => fraseLocal(x.t, g)).find(f => f && base.every(g => melhorConta(norm(f), g))) || "";
      // Capítulo escrito no topo ou no fundo de cada folha: "12 - WIRING DIAGRAM"
      const capEsq = livroEsq || [...linhas.slice(0, 2), ...linhas.slice(-2)].some(k => curta(k.l) && DESENHO.test(k.n) && !FALHA.test(k.n));
      const temDesenho = linhas.some(k => curta(k.l) && DESENHO.test(k.n)), temFunc = linhas.some(k => curta(k.l) && FUNCIONA.test(k.n.trim()));
      // Numa folha de esquema, as letras do desenho parecem títulos: só conta o primeiro
      const secs = livroEsq ? [secDe[i].find(s => s.p === i + 1) ?? secDe[i][0]].filter(Boolean) : secDe[i];
      for (const s of secs.length ? secs : [{ t: "", n: "  ", p: i + 1, fim: i + 1 }]) {
        const daCap = doCap(s), daPeca = !!s.t && base.every(g => melhorConta(s.n, g)), mau = OUTRO.test(s.n), falha = FALHA.test(s.n), titEsq = DESENHO.test(s.n) && !falha, cap = livroEsq || (capEsq && !falha);
        const poe = (lista, nivel, v, p, fim, extra) => lista.push({ m, p, fim, titulo: s.t.replace(/^[\d.]+\s*(?=\D)/, ""), cap: s.cap?.t || "", certo: true, nivel, s: v, x: ix.pags[p - 1], ...extra });
        // Onde fica: 1.º frase que diz o sítio, 2.º figura de localização, 3.º desmontagem (vê-se nas imagens)
        const titLocal = TIT_LOCAL.test(s.n) && !FALSO_LOCAL.test(s.n) && !DESENHO.test(s.n);
        let n = 0, v = 0;
        if (frase) { v = 30; n = 3; }
        else if (titLocal && !mau && tem) { v = daCap ? 26 : 18; n = 2; }
        else if (daPeca && !mau && RETIRAR.test(s.n)) { v = 10; n = 1; }
        else if (daPeca && !mau && linhas.some(k => k.l.length < 60 && RETIRAR.test(k.n.trim()))) { v = 8; n = 1; }
        if (n) poe(local, n, v + (daPeca ? 5 : 0) + (legenda ? 4 : 0) + Math.min(3, vezes) - (mau ? 4 : 0), n === 1 ? s.p : i + 1, n === 1 ? Math.min(s.fim, s.p + 3) : i + 1, { frase, trecho: frase });
        // Esquema: 4 = o da própria peça, 3 = a rede onde comunica, 1 = a ficha e os pinos, 2 = esquemas de outros sistemas onde aparece
        const dela = daPeca || daCap; n = 0; v = Math.min(5, vezes) + (ELETRICO.test(s.n) || cap ? 3 : 0) + (livroEsq ? 25 : 0);   // o manual de esquemas vem primeiro
        if ((titEsq || cap) && dela) { v += 40; n = 4; }
        else if (tem && !falha && (REDE.test(s.n) || (titEsq && s.cap && CAP_REDE.test(s.cap.n)))) { v += 30; n = 3; }
        else if (FICHA.test(s.n) && !falha && dela) { v += 20; n = 1; }
        else if (tem && livroEsq) { v += 8; n = 5; }
        else if (tem && (titEsq || cap)) { v += 8; n = 2; }
        else if (tem && temDesenho) { v += (daPeca ? 6 : 3) - (falha ? 3 : 0); n = 2; }
        if (n) poe(esquema, n, v, n === 4 || n === 1 ? s.p : i + 1, n === 4 || n === 1 ? Math.min(s.fim, s.p + 4) : i + 1);
        // Como funciona
        const titFunc = FUNCIONA.test(s.n.trim());
        if (!falha && !titEsq && !cap && (dela || (titFunc && tem)) && (titFunc || temFunc))
          poe(func, dela ? 2 : 1, (daPeca ? 20 : daCap ? 16 : 6) + (titFunc && daPeca ? 6 : 0) + Math.min(5, vezes), i + 1, Math.min(s.fim, i + 2));
      }
    });
  }
  return { local: semRepetir(local, 4), func: semRepetir(func, 3), esquema: umPorSistema(semRepetir(esquema, 60)).slice(0, 9) };
}
// Ordem em que as coisas aparecem, conforme a palavra que ele escreveu
const ORDEM = { local: ["local", "func", "esquema"], esquema: ["esquema", "local", "func"], func: ["func", "local", "esquema"] };

export function procurarSeccoes(livros, gs, quantos = 6) {   // livros: [{m, ix}]
  const quer = pedidoDe(gs);
  if (quer) {
    const resto = procurarSeccoes(livros, gs.filter(g => g.tipo !== quer), quantos), a = aspetos(livros, gs), ja = new Set(), out = [];
    const junta = (r, tipo) => { const k = r?.m.id + ":" + r?.p; if (r && !ja.has(k)) { ja.add(k); out.push({ ...r, tipo }); } };
    if (!a[quer].length) junta(resto[0], "outra");     // não há o que ele pediu: abre com o mais próximo
    // Nos outros aspetos não vale repetir a página que já abriu
    for (const t of ORDEM[quer]) junta(a[t].find(r => !ja.has(r.m.id + ":" + r.p)), t);
    for (const r of a[quer].slice(1)) junta(r, quer);
    if (quer === "esquema") out.sort((x, y) => (y.tipo === "esquema") - (x.tipo === "esquema"));   // primeiro os esquemas todos
    for (const r of resto) junta(r, "outra");
    return out.slice(0, quer === "esquema" ? 12 : quantos + 2);
  }
  if (!gs.length) return [];
  const pecas = gs.filter(g => g.tipo === "peca"), acoes = gs.filter(g => g.tipo !== "peca"); let base = pecas.length ? pecas : gs;
  const intento = acoes.find(a => SUB[a.tipo])?.tipo, aperto = acoes.some(a => a.tipo === "aperto");
  const existe = g => livros.some(({ ix }) => ix.pags.some(p => melhorConta(p.n, g)));
  const vistas = base.filter(existe); base.forEach(g => g.vistas = 0);
  if (!vistas.length) return [];
  base = vistas;
  const mala = pecas.some(g => g.termos.some(t => /back door|tailgate/.test(t)));
  const cands = [];
  for (const { m, ix } of livros) {
    const cp = ix.pags.map(p => base.map(g => p.indice ? 0 : melhorConta(p.n, g)));
    for (const s of ix.sec) {
      const noTitulo = base.map(g => Math.min(1, melhorConta(s.n, g)));
      let a = s.p, b = s.fim;
      const soma = p => cp[p - 1].reduce((x, y) => x + Math.min(4, y), 0);
      if (b - a > 11) {   // secção enorme (o PDF tem poucos títulos): fica só a zona com mais ocorrências
        let mp = a; for (let p = a; p <= b; p++) if (soma(p) > soma(mp)) mp = p;
        a = mp; b = Math.min(b, mp + 3);
      }
      const noCorpo = base.map((_, g) => { let c = 0; for (let p = a; p <= b; p++) c += cp[p - 1][g]; return c; });
      if (!noTitulo.some(Boolean) && !noCorpo.some(Boolean)) continue;
      cands.push({ m, ix, s, a, b, noTitulo, noCorpo });
    }
  }
  if (!cands.length) { base.forEach(g => g.vistas = 0); return []; }
  const raro = base.map((g, i) => { const df = cands.reduce((x, c) => x + (c.noTitulo[i] || c.noCorpo[i] ? 1 : 0), 0); g.vistas = df; return df ? Math.log(1 + cands.length / df) + .6 : 0; });
  acoes.forEach(g => g.vistas = 1);
  const out = [];
  for (const c of cands) {
    const palavras = c.s.n.trim().replace(/^[\d. ]+/, "").split(" ").length;
    let v = 0, tem = 0;
    base.forEach((g, i) => {
      v += g.peso * raro[i] * (c.noTitulo[i] * 7 * (.55 + .45 * Math.min(1, 4 / palavras)) + 2.2 * c.noCorpo[i] / (c.noCorpo[i] + 3));
      tem += (c.noTitulo[i] || c.noCorpo[i]) ? 1 : 0;
    });
    v *= (tem / base.length) ** 2;
    if (!mala && /back door|tailgate/.test(c.s.n)) v *= .45;   // "door" também aparece em "back door", que é a porta da mala
    let ini = c.a;
    if (intento) {
      let p = 0; for (let k = c.a; k <= c.b && !p; k++) if (temSub(c.ix.pags[k - 1].t, SUB[intento])) p = k;
      if (p) { v *= 1.6; ini = p; } else if (melhorConta(c.s.n, acoes.find(a => a.tipo === intento))) v *= 1.6;
      if (OUTRO.test(c.s.n)) v *= .4;
    }
    if (aperto) { let k = 0; for (let p = c.a; p <= c.b; p++) k += conta(c.ix.pags[p - 1].n, "torque") + conta(c.ix.pags[p - 1].n, "n m") + conta(c.ix.pags[p - 1].n, "nm"); v *= k ? 1.5 : .7; }
    for (const g of acoes) if (!SUB[g.tipo] && g.tipo !== "aperto") {
      if (melhorConta(c.s.n, g)) v *= 1.35; else for (let p = c.a; p <= c.b; p++) if (melhorConta(c.ix.pags[p - 1].n, g)) { v *= 1.1; break; }
    }
    out.push({ m: c.m, p: ini, fim: Math.min(c.b, ini + 11), titulo: c.s.t.replace(/^[\d.]+\s*(?=\D)/, ""), certo: c.noTitulo.some(Boolean), s: v, x: c.ix.pags[ini - 1] });
  }
  out.sort((a, b) => b.s - a.s);
  const usados = new Set(), fim = [];
  for (const r of out) {
    if (r.s < out[0].s * .3 || fim.length >= quantos) break;
    const k = r.m.id + ":" + r.p + r.titulo; if (usados.has(k)) continue;
    usados.add(k); fim.push(r);
  }
  return fim;
}

/* ---------- diagnóstico ---------- */
export const MODULOS = {
  BMS: "gestão da bateria de alta tensão", BCM: "carroçaria", BDM: "carroçaria", BDC: "carroçaria", VCU: "controlo do veículo", HCU: "controlo híbrido", PDCU: "controlo do sistema de potência", ECU: "motor", ECM: "motor", EMS: "motor", TCU: "caixa", DHT: "caixa híbrida", MCU: "motor elétrico", IPU: "inversor", GCU: "gerador", OBC: "carregador de bordo", DCDC: "conversor 12 V", PDU: "distribuição de alta tensão", CCU: "ar condicionado", DCM: "porta", PLG: "porta da mala elétrica", PTG: "porta da mala elétrica",
  ABS: "travões", ESP: "travões e estabilidade", ESC: "travões e estabilidade", IBS: "travagem eletrónica ou sensor da bateria", EPB: "travão de mão", EPS: "direção", SRS: "airbag", ACU: "airbag", CGW: "gateway, liga as redes CAN", GW: "gateway, liga as redes CAN", ICM: "quadro de instrumentos", IPK: "quadro de instrumentos", HUM: "ecrã central", IHU: "ecrã central", HUT: "ecrã central", TBOX: "telemática", AVM: "câmaras 360", MRR: "radar", FCM: "câmara da frente", ADAS: "assistência à condução", TPMS: "pressão dos pneus", PEPS: "chave e arranque", IMMO: "imobilizador", PTC: "aquecedor", SAS: "ângulo do volante", DSM: "banco", SCM: "coluna de direção", RLS: "chuva e luz",
};
export function codigosEm(txt) {
  const m = new Map();
  for (const x of txt.toUpperCase().matchAll(/\b([PCBU][0-3][0-9A-F]{3})-?([0-9A-F]{2})?\b/g)) if (/\d.*\d/.test(x[1].slice(1))) m.set(x[1] + (x[2] || ""), { base: x[1], sub: x[2] || "" });
  return [...m].map(([k, v]) => ({ ...v, nome: v.sub ? `${v.base}-${v.sub}` : v.base }));
}
// Códigos ditos em voz alta: "pê zero á oitenta" ou "P 0 A 80" -> P0A80
const DITO = { p: "P", pe: "P", b: "B", be: "B", c: "C", ce: "C", u: "U", a: "A", ah: "A", d: "D", de: "D", e: "E", f: "F", efe: "F", zero: "0", um: "1", dois: "2", tres: "3", quatro: "4", cinco: "5", seis: "6", sete: "7", oito: "8", nove: "9", dez: "10", onze: "11", doze: "12", treze: "13", catorze: "14", quinze: "15", dezasseis: "16", dezassete: "17", dezoito: "18", dezanove: "19", vinte: "20", trinta: "30", quarenta: "40", cinquenta: "50", sessenta: "60", setenta: "70", oitenta: "80", noventa: "90", cem: "100" };
export function codigosDitos(txt) {
  const t = [...txt.matchAll(/[\p{L}\p{N}]+/gu)].map(m => ({ a: m.index, b: m.index + m[0].length, w: norm(m[0]).trim() }));
  const vale = w => DITO[w] ?? (/^[0-9][0-9a-f]{0,3}$/.test(w) || /^[pbcu][0-3][0-9a-f]{0,2}$/.test(w) ? w.toUpperCase() : null);
  let out = "", fim = 0;
  for (let i = 0; i < t.length; i++) {
    if (!/^([pbcu]e?|[pbcu][0-3][0-9a-f]{0,2})$/.test(t[i].w)) continue;
    let s = "", j = i;
    const dezena = k => /^[2-9]0$/.test(DITO[t[k]?.w] ?? "");   // "vinte e um" = 21
    for (; j < t.length && (s.length < 5 || (t[j].w === "e" && dezena(j - 1))); j++) {
      const v = vale(t[j].w); if (v == null) break;
      if (t[j].w === "e" && dezena(j - 1) && /^[1-9]$/.test(vale(t[j + 1]?.w ?? "") ?? "")) { s = s.slice(0, -1) + vale(t[j + 1].w); j++; continue; }
      if (s.length >= 5) break;
      s += v;
    }
    if (j > i + 1 && /^[PCBU][0-3][0-9A-F]{3}$/.test(s) && /\d.*\d/.test(s.slice(1))) { out += txt.slice(fim, t[i].a) + s; fim = t[j - 1].b; i = j - 1; }
  }
  return out + txt.slice(fim);
}
const PASSOS = /possible cause|probable cause|diagnostic procedure|diagnosis procedure|confirmation procedure|trigger condition|setting condition|detection condition|inspection|check |step |causa/g;
const ESQUEMA = /\b(wiring|circuit|schematic|electrical diagram|electrical schematic|pin definition|pin assignment|terminal|connector|topology|network|esquema)/;
const TABELA = /\b(symptom|troubleshoot|diagnos|fault|trouble code|malfunction|dtc)/;
const tira = (m, ix, p, fim, titulo, s, extra) => ({ m, p, fim: Math.min(fim, p + 5), titulo: titulo.replace(/^[\d.]+\s*(?=\D)/, ""), s, x: ix.pags[p - 1], ...extra });
const semRepetir = (l, n) => { const v = new Set(); return l.sort((a, b) => b.s - a.s).filter(r => { const k = r.m.id + ":" + r.p; return !v.has(k) && v.add(k); }).slice(0, n); };

export function diagnosticar(livros, { codigos, gs }) {
  // 1. Páginas de cada código: primeiro as que explicam causas e passos, depois as listas
  const cods = codigos.map(c => {
    const l = [], cheio = (c.base + c.sub).toLowerCase(), partido = `${c.base} ${c.sub}`.toLowerCase();
    for (const { m, ix } of livros) ix.pags.forEach((x, i) => {
      if (x.n.indexOf(" " + c.base.toLowerCase()) < 0) return;
      const exato = !c.sub || x.n.includes(" " + cheio) || x.n.includes(" " + partido), outros = new Set(x.n.match(/ [pcbu][0-3][0-9a-f]{3}/g)).size;
      const sec = ix.sec.findLast(s => s.p <= i + 1 && s.fim >= i + 1), noTit = sec && sec.n.includes(c.base.toLowerCase()), passos = Math.min(6, (x.n.match(PASSOS) || []).length);
      const ini = noTit ? sec.p : i + 1;
      l.push(tira(m, ix, ini, noTit ? sec.fim : Math.min(ix.pags.length, i + 1 + (outros < 4 ? 2 : 0)), noTit ? sec.t : `${c.nome}${sec?.t ? ", " + sec.t.replace(/^[\d.]+\s*(?=\D)/, "") : ""}`, (exato ? 6 : 1) + (noTit ? 10 : 0) + passos - Math.min(6, outros * .5), { marca: [c.base.toLowerCase()] }));
    });
    return { ...c, res: semRepetir(l, 3) };
  });
  // 2. Por cada peça ou sintoma: esquema elétrico e tabela de sintomas
  const esq = [], tab = [], pec = [];
  for (const g of gs.filter(g => g.tipo === "peca").slice(0, 8)) {
    for (const { m, ix } of livros) for (const s of ix.sec) {
      const tE = ESQUEMA.test(s.n), tT = TABELA.test(s.n); if (!tE && !tT) continue;
      const t = Math.min(1, melhorConta(s.n, g)); let c = 0, mp = s.p, mc = 0;
      for (let p = s.p; p <= s.fim; p++) { const k = ix.pags[p - 1].indice ? 0 : melhorConta(ix.pags[p - 1].n, g); c += k; if (k > mc) { mc = k; mp = p; } }
      if (!t && !c) continue;   // os esquemas têm pouco texto: uma menção chega
      const v = t * 8 + 4 * c / (c + 4), r = tira(m, ix, t || s.fim - s.p < 4 ? s.p : mp, s.fim, s.t, v, { marca: g.termos });
      if (tE) esq.push(r); else tab.push({ ...r });
    }
    const l = procurarSeccoes(livros, [g], 2), certos = l.filter(r => r.certo);
    pec.push(...(certos.length ? certos : l.slice(0, 1)).map(r => ({ ...r, fim: Math.min(r.fim, r.p + 5), marca: g.termos })));
  }
  const esquemas = semRepetir(esq, 5), tabelas = semRepetir(tab, 4), ja = new Set([...esquemas, ...tabelas].map(r => r.m.id + ":" + r.p));
  const pecas = semRepetir(pec, 6).filter(r => !ja.has(r.m.id + ":" + r.p)).slice(0, 3);
  // 3. Módulos que aparecem nessas páginas
  const cont = new Map(), lidas = new Set(), porId = new Map(livros.map(l => [l.m.id, l.ix]));
  for (const r of [...cods.flatMap(c => c.res), ...esquemas, ...tabelas, ...pecas]) for (let p = r.p; p <= r.fim; p++) {
    const k = r.m.id + ":" + p; if (lidas.has(k)) continue; lidas.add(k);
    const aqui = new Set(porId.get(r.m.id).pags[p - 1].t.replace(/DC[-/ ]DC/g, "DCDC").replace(/T-BOX/gi, "TBOX").match(/\b[A-Z]{2,5}\b/g));
    for (const w of aqui) if (MODULOS[w]) cont.set(w, (cont.get(w) || 0) + 1);
  }
  return { codigos: cods, esquemas, tabelas, pecas, modulos: [...cont].sort((a, b) => b[1] - a[1]).slice(0, 8) };
}

/* ---------- zonas a marcar numa página ---------- */
// Junta os bocados de texto em linhas e devolve [item, início, fim] (0 a 1) só onde a expressão aparece inteira
export function zonas(itens, termos, trecho = "") {
  const out = [], tr = norm(trecho).trim(); let linha = [], txt = "";
  const fecha = () => {
    if (txt.trim()) {
      const toks = [...txt.matchAll(/[\p{L}\p{N}]+(?:[.,]\d+)*/gu)].map(m => ({ a: m.index, b: m.index + m[0].length, n: norm(m[0]).trim() })), faixas = [];
      const bate = (t, w) => w.length > 3 ? t.startsWith(w) : t === w;
      for (const f of termos.fora ?? []) { const ps = f.split(" "); for (let i = 0; i + ps.length <= toks.length; i++) if (ps.every((w, k) => k ? toks[i + k].n.startsWith(w) : toks[i].n.endsWith(w))) for (let k = 0; k < ps.length; k++) toks[i + k] = { ...toks[i + k], n: "_" }; }
      if (tr.length > 5 && toks.length > 1) { const l = norm(txt); if (l.includes(tr) || (l.trim().length > 8 && tr.includes(l.trim()))) faixas.push([0, txt.length]); }
      for (const termo of termos) {
        const ps = termo.split(" ");
        toks.forEach((t, i) => {
          if (!ps.some(w => bate(t.n, w))) return;
          for (let j = i; j < Math.min(toks.length, i + ps.length + 2); j++)
            if (ps.every(w => toks.slice(i, j + 1).some(x => bate(x.n, w)))) { faixas.push([t.a, toks[j].b]); break; }
        });
      }
      faixas.sort((x, y) => x[0] - y[0]);
      let fim = -1;
      for (const [a0, b] of faixas) {
        const a = Math.max(a0, fim); if (b <= a) continue; fim = b;
        for (const l of linha) { const i = Math.max(a, l.a), f = Math.min(b, l.b), c = l.b - l.a; if (f > i) out.push([l.it, (i - l.a) / c, (f - l.a) / c]); }
      }
    }
    linha = []; txt = "";
  };
  for (const it of itens) {
    if (it.str == null) continue;
    if (it.str) { linha.push({ it, a: txt.length, b: txt.length + it.str.length }); txt += it.str; }
    if (it.hasEOL) fecha();
  }
  fecha();
  return out;
}
