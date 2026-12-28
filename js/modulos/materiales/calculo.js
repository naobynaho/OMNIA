/*
  MATERIALES: cálculo
  Concreto, cemento, arena, grava, bloques, mortero, repello, acero y costo.
  No toca la pantalla.
*/

/* Medida que un elemento toma de la ficha o de las paredes cuando está vacía */
const heredado = (t, j) =>
  j !== EL[t].f ? null : t === 'planta' ? areaP() : t === 'columna' || t === 'circular' ? alto() : nv(S.m.L) || 0;

/* Medida de un elemento; si está vacía, la heredada */
const dv = (e, j) => nv(e.d[j]) ?? heredado(e.t, j) ?? 0;

/* Volumen absoluto: materiales para 1 m³ con s partes de arena y g de grava */
function mezcla(s, g, ac, aire) {
  const y = (P.cem / P.gc + (s * P.are) / P.ga + (g * P.gra) / P.gg + (P.cem * ac) / 1000) / (1 - aire / 100);
  return { cem: P.cem / y, are: s / y, gra: g / y, agua: (P.cem * ac) / y };
}

/* Partes de arena y grava de una mezcla */
const mz = k => (k === 'otra' ? [nv(S.m.mza) || 2, nv(S.m.mzg) || 2] : MZ[k] || [2, 2]);

/* Diámetro de la varilla en metros */
const diam = s => (s / 8) * 0.0254;

/* Largo del traslape: diámetros elegidos, mínimo 0.30 m */
const trasl = s => Math.max(0.3, (nv(S.m.trd) ?? 40) * diam(s));

/* Separación máxima de estribos (RNC-07, art. 77 j) */
const esMax = () => Math.min(20, 1.5 * S.m.B);

/* Separación de estribos en uso */
const esSep = () => nv(S.m.es) || esMax();

/* Acero de columnas y vigas según los mínimos del RNC-07 */
function aceroAuto() {
  const m = S.m,
    o = [],
    r = (nv(m.rec) ?? 2.5) / 100,
    ga = (nv(m.gan) ?? 7.5) / 100,
    an = nv(m.anc) ?? 0.3;
  if (!m.ba) return o;
  m.els.forEach(e => {
    const q = nv(e.q) || 0,
      a = dv(e, 0),
      b = dv(e, 1),
      c = dv(e, 2),
      col = e.t === 'columna' || e.t === 'circular';
    if (!(col || e.t === 'viga' || e.t === 'asismica') || !(q && a && b && c)) return;
    const le = e.t === 'circular' ? Math.PI * (a - 2 * r) + 2 * ga : 2 * (a - 2 * r) + 2 * (b - 2 * r) + 2 * ga;
    o.push({ s: m.cl, q: q * m.nl, l: c + (col ? 2 * an : 0), n: EL[e.t].n + ': a lo largo' });
    if (a > 2 * r && (e.t === 'circular' || b > 2 * r))
      o.push({ s: m.ce, q: q * (Math.ceil((c * 100) / esSep() - 1e-9) + 1), l: le, n: EL[e.t].n + ': estribos' });
  });
  return o;
}

/* Resultado completo del módulo */
function materiales() {
  const m = S.m;
  P = { ...P0 };
  for (const k in P0) {
    const x = nv(m.k?.[k]);
    if (x > 0 || (k === 'aire' && x === 0)) P[k] = x;
  }
  const des = x => 1 + (nv(x) ?? nv(m.des) ?? 0) / 100,
    kc = des(m.dc),
    kb = des(m.db),
    km = des(m.dm),
    ka = des(m.da),
    ac = nv(m.ac) || 0.58,
    o = { cem: 0, are: 0, gra: 0, agua: 0, con: 0, els: [], mix: {}, bars: [], kg: 0, by: {}, kc, kb, km, ka, ac };
  const add = (x, v) => {
    o.cem += x.cem * v;
    o.are += x.are * v;
    o.gra += x.gra * v;
    o.agua += x.agua * v;
  };
  let cv = 0;
  const L = nv(m.L) || 0,
    Ht = alto();
  m.els.forEach(e => {
    const q = nv(e.q) || 0,
      a = dv(e, 0),
      b = dv(e, 1),
      c = dv(e, 2),
      v = e.t === 'circular' ? ((Math.PI * a * a) / 4) * c * q : a * b * c * q;
    o.els.push(v);
    o.con += v;
    if (v) {
      o.mix[e.m] = (o.mix[e.m] || 0) + v;
      add(mezcla(...mz(e.m), ac, P.aire), v * kc);
    }
    if (e.t === 'columna' || e.t === 'circular') cv += a * Math.min(c, Ht) * q;
    if (e.t === 'viga') cv += b * c * q;
  });
  o.conT = o.con * kc;
  o.L = L;
  o.H = Ht;
  o.bruto = L * Ht;
  o.pv = (nv(m.pn) || 0) * (nv(m.pw) || 0) * (nv(m.ph) || 0) + (nv(m.vn) || 0) * (nv(m.vw) || 0) * (nv(m.vh) || 0);
  o.hue = o.pv + (nv(m.O) || 0);
  o.anH = (nv(m.pn) || 0) * (nv(m.pw) || 0) + (nv(m.vn) || 0) * (nv(m.vw) || 0);
  o.neto = Math.max(0, o.bruto - o.hue);
  o.cv = m.rc ? Math.min(cv, o.neto) : 0;
  o.mam = o.neto - o.cv;
  o.blo0 = o.mam * 12.5;
  o.blo = Math.ceil(o.blo0 * kb - 1e-9);
  o.junta = (o.mam * (1 - 12.5 * 0.39 * 0.19) * m.B) / 100;
  o.rep = (o.neto * m.C * (nv(m.E) || 0)) / 100;
  o.mor = o.junta + o.rep;
  o.morT = o.mor * km;
  o.mo = mezcla(+m.M, 0, P.acm, 0);
  add(o.mo, o.morT);
  const lc = +m.lc;
  o.auto = aceroAuto();
  [...o.auto, ...m.bars].forEach(b => {
    const q = nv(b.q) || 0,
      l = nv(b.l) || 0,
      tr = trasl(b.s),
      n = l > lc ? Math.ceil((l - tr) / (lc - tr) - 1e-9) : 1,
      lt = l + (n - 1) * tr,
      kg = q * lt * VR[b.s][1];
    o.bars.push(kg);
    o.kg += kg;
    if (q && l) {
      const y = (o.by[b.s] ??= { n: 0, kg: 0, tr: false });
      y.kg += kg;
      y.n += l <= lc ? Math.ceil(q / Math.floor(lc / l + 1e-9) - 1e-9) : Math.ceil((q * lt) / lc - 1e-9);
      if (l > lc) y.tr = true;
    }
  });
  o.kgk = o.kg * ka;
  o.saco = Math.ceil(o.cem / P.saco - 1e-9);
  o.qq = o.kgk / 45.36;
  o.Q = { cem: o.saco, are: o.are, gra: o.gra, blo: o.blo, ace: o.qq };
  o.tot = 0;
  o.fal = [];
  o.any = false;
  for (const [k, n] of [
    ['cem', 'cemento'],
    ['are', 'arena'],
    ['gra', 'grava'],
    ['blo', 'bloques'],
    ['ace', 'acero'],
  ]) {
    const p = nv(m.px[k]);
    if (p != null) {
      o.any = true;
      o.tot += p * o.Q[k];
    } else if (o.Q[k] > 0) o.fal.push(n);
  }
  o.exs = m.ex.map(x => {
    const q = nv(x.q) || 0,
      p = nv(x.p);
    if (p != null && q) {
      o.any = true;
      o.tot += q * p;
    } else if (q) o.fal.push(x.n || 'otro material');
    return p == null ? null : p * q;
  });
  o.hay = Object.values(o.Q).some(v => v > 0) || m.ex.some(x => nv(x.q));
  return o;
}
