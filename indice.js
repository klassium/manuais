// Índice e pesquisa por procedimento (sem tokens).
// O manual é dividido em secções a partir dos marcadores do PDF e dos títulos (letra maior ou "5.2.1 Título").
import { GLOSSARIO, VAZIAS } from "./glossario.js";

export const VERSAO_INDICE = 2;
export const norm = s => " " + s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9.,]+/g, " ").replace(/[.,](?!\d)/g, " ").replace(/\s+/g, " ").trim() + " ";

/* ---------- pergunta -> conceitos ---------- */
const tipoDe = t => t.includes("tightening torque") ? "aperto" : t.includes("disassembl") ? "desmontar" : t.includes("replace") ? "desmontar" : t.includes("installation") ? "montar" : /^(front|rear|left|right)$/.test(t.find(x => /^(front|rear|left|right)$/.test(x)) || "") ? "lado" : "outra";
const GLOSSAS = GLOSSARIO.trim().split("\n").flatMap(l => {
  const acao = l[0] === "*", [pt, en, es] = l.replace("*", "").split("|");
  const termos = [...new Set([...pt.split(","), ...en.split(","), ...es.split(",")].map(x => norm(x).trim()))];
  const tipo = acao ? tipoDe(termos) : "peca";
  return pt.split(",").map(k => ({ ks: norm(k).trim().split(" ").filter(w => !VAZIAS.has(w)), termos, tipo, peso: acao ? .45 : 1 }));
}).filter(x => x.ks.length).sort((a, b) => b.ks.length - a.ks.length || b.ks.join("").length - a.ks.join("").length);
// Posições das palavras de ks em ws, por ordem e no máximo com 2 pelo meio
function acha(ws, ks) {
  for (let i = 0; i < ws.length; i++) {
    const pos = [];
    for (let j = i, k = 0; j < ws.length && k < ks.length && (k === 0 ? j === i : j - pos[k - 1] <= 3); j++) if (ws[j]?.startsWith(ks[k])) { pos.push(j); k++; }
    if (pos.length === ks.length) return pos;
  }
  return null;
}

export function grupos(q) {
  const ws = norm(q).trim().split(" ").filter(w => w && !VAZIAS.has(w)), g = [];
  for (const x of GLOSSAS) {
    const pos = acha(ws, x.ks);
    if (!pos) continue;
    pos.forEach(i => ws[i] = null);
    if (!g.some(y => y.termos === x.termos)) g.push({ termos: x.termos, peso: x.peso, tipo: x.tipo });
  }
  for (const w of ws) if (w && w.length > 1) g.push({ termos: [w.length > 5 ? w.replace(/(oes|ao|s)$/, "") : w], peso: 1, tipo: "peca", solta: w });
  return g;
}
export const marcasDe = gs => {
  const f = gs.filter(g => g.peso >= 1);
  return (f.length ? f : gs).flatMap(g => g.termos);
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
const melhorConta = (txt, g) => { let m = 0; for (const t of g.termos) m = Math.max(m, conta(txt, t)); return m; };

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
export function abrirIndice(d) {
  const pags = d.pags.map(t => ({ t, n: norm(t), indice: eIndice(t) })), N = pags.length, sec = [];
  d.sec.forEach(([t, p, topo], i) => {
    const seg = d.sec[i + 1];
    const fim = !seg ? N : Math.max(p, seg[1] - (seg[2] ? 1 : 0));
    sec.push({ t, n: norm(t), p, fim });
  });
  const primeira = d.sec[0]?.[1] ?? N + 1;
  for (let p = 1; p < primeira; p++) sec.push({ t: "", n: "  ", p, fim: p });
  return { pags, sec, desv: d.desv || 0 };
}

/* ---------- procurar ---------- */
const SUB = {
  desmontar: /^[\d. ]*(removal|remove|disassembly|removing|desmontaje|removal and installation|disassembly and assembly)\b/,
  montar: /^[\d. ]*(installation|assembly|reassembly|installing|montaje|instalacion)\b/,
};
const temSub = (t, re) => t.split("\n").some(l => l.length < 60 && re.test(norm(l).trim()));
const OUTRO = /\b(diagnos|troubleshoot|dtc|circuit|wiring|schematic|connector|pin definition|exploded|trouble code|fault)/;

export function procurarSeccoes(livros, gs, quantos = 6) {   // livros: [{m, ix}]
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

/* ---------- zonas a marcar numa página ---------- */
// Junta os bocados de texto em linhas e devolve [item, início, fim] (0 a 1) só onde a expressão aparece inteira
export function zonas(itens, termos, trecho = "") {
  const out = [], tr = norm(trecho).trim(); let linha = [], txt = "";
  const fecha = () => {
    if (txt.trim()) {
      const toks = [...txt.matchAll(/[\p{L}\p{N}]+(?:[.,]\d+)*/gu)].map(m => ({ a: m.index, b: m.index + m[0].length, n: norm(m[0]).trim() })), faixas = [];
      const bate = (t, w) => w.length > 3 ? t.startsWith(w) : t === w;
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
