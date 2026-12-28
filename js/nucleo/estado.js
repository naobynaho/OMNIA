/*
  ESTADO: LOS DATOS DEL PROYECTO
  S es el proyecto abierto y H es el historial de versiones. Todos los módulos leen
  de aquí. También guarda y recupera los datos del navegador (localStorage).

  Partes de S:  p = ficha   w = residuos   m = materiales   c = cronograma
                u = unidades   modo = sencillo o tecnico   sub = pestañas abiertas

  CUIDADO: si cambia KEY o KH, las personas dejarán de ver lo que ya guardaron.
*/

/* Actividades del proyecto de ejemplo: c código, n nombre, p predecesoras, a optimista, m más probable, b pesimista, x costo */
const ACT = [
  ['A', 'Trazo y limpieza', '', '1', '2', '3', '8000'],
  ['B', 'Excavación', 'A', '2', '3', '4', '18000'],
  ['C', 'Cimientos', 'B', '4', '5', '8', '95000'],
  ['D', 'Paredes de bloque', 'C', '8', '10', '14', '140000'],
  ['E', 'Estructura y techo', 'D', '5', '7', '11', '160000'],
  ['F', 'Tuberías sanitarias', 'C', '3', '4', '6', '35000'],
  ['G', 'Instalación eléctrica', 'D', '3', '4', '6', '40000'],
  ['H', 'Piso', 'E, F', '3', '4', '6', '60000'],
  ['I', 'Repello y acabados', 'E, G', '6', '8', '12', '85000'],
  ['J', 'Limpieza y entrega', 'H, I', '1', '2', '3', '9000'],
].map(r => ({ c: r[0], n: r[1], p: r[2], a: r[3], m: r[4], b: r[5], x: r[6] }));

/* Proyecto de ejemplo y valores iniciales */
const DEF = {
  v: 2,
  modo: 'sencillo',
  u: { l: 'm', a: 'm2', v: 'm3', k: 'kg' },
  p: {
    n: 'Vivienda familiar',
    r: '',
    u: 'Managua, Nicaragua',
    z: '',
    mo: 'C$',
    t: 'nueva',
    s: 'confinada',
    a: '120',
    ad: '',
    an: '',
    pl: '1',
    h: '2.6',
    f: '2027-01-11',
    e: 'plan',
    mob: '',
    otr: '',
    imp: '',
  },
  w: {
    cap: '6',
    ton: '8',
    pT: '',
    pC: '',
    uC: 'i',
    nP: '',
    dP: '',
    pB: '',
    uB: 'v',
    km: '',
    sit: '',
    fec: '',
    tasa: '',
    tasaD: '',
    ck: {},
  },
  m: {
    ac: '0.58',
    L: '78',
    H: '',
    O: '',
    pn: '8',
    pw: '0.9',
    ph: '2.1',
    vn: '8',
    vw: '1.2',
    vh: '1.2',
    B: '15',
    M: '4',
    C: '2',
    E: '1.5',
    lc: '6',
    des: '10',
    dc: '',
    db: '',
    dm: '',
    da: '',
    rc: '1',
    ba: '1',
    nl: '4',
    cl: '3',
    ce: '2',
    es: '',
    rec: '2.5',
    anc: '0.3',
    trd: '40',
    gan: '7.5',
    mza: '',
    mzg: '',
    k: { cem: '', are: '', gra: '', gc: '', ga: '', gg: '', aire: '', saco: '', acm: '' },
    els: [
      ['zapata', '1:2:2.5', ['0.6', '0.6', '0.25'], '28'],
      ['asismica', '1:2:2', ['0.2', '0.2', ''], '1'],
      ['columna', '1:2:2', ['0.15', '0.15', ''], '28'],
      ['viga', '1:2:2', ['0.15', '0.15', ''], '2'],
      ['planta', '1:2:3', ['', '1', '0.08'], '1'],
    ].map(e => ({ t: e[0], m: e[1], d: e[2], q: e[3] })),
    bars: [],
    px: { cem: '', are: '', gra: '', blo: '', ace: '' },
    ex: [],
  },
  c: {
    modo: 'cpm',
    un: 'd',
    dias: '6',
    g: 'c',
    pg: 's',
    pt: 'c',
    pm: 'plazo',
    po: 'antes',
    T: '40',
    pc: '90',
    fu: 'cr',
    mu: '',
    sd: '',
    sv: 'd',
    r: ACT,
  },
  sub: { w: 'camiones', m: 'paredes', c: 'actividades', s: 'general', r: 'materiales', a: 'glosario' },
  fit: null,
};

/* Proyecto vacío; conserva modo, unidades y moneda */
const vacio = () => {
  const o = copy(DEF);
  Object.assign(o, { modo: S.modo, u: copy(S.u) });
  Object.assign(o.p, { n: '', u: '', a: '', h: '', f: '', e: 'idea', pl: '1', mo: S.p.mo });
  Object.assign(o.m, { L: '', pn: '', vn: '', els: [] });
  o.c.r = [];
  return o;
};

/* Proyecto abierto */
let S = copy(DEF);

/* Historial de versiones guardadas */
let H = [];

/* Copia para el botón "Deshacer" */
let undo = null;

/* Nombre con el que se guarda el proyecto en el navegador */
const KEY = 'construlab-v1';

/* Nombre con el que se guarda el historial */
const KH = 'omnia-historial-v1';

/* Lee un dato por su ruta: get("m.px.cem") */
const get = k => k.split('.').reduce((o, x) => o?.[x], S);

/* Escribe un dato por su ruta */
const set = (k, v) => {
  const p = k.split('.'),
    l = p.pop();
  p.reduce((o, x) => o[x], S)[l] = v;
};

/* false si el navegador no permite guardar */
let guardaOk = true;

/* Guarda el proyecto abierto */
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    guardaOk = true;
  } catch {
    guardaOk = false;
  }
};

/* Guarda el historial */
const saveH = () => {
  try {
    localStorage.setItem(KH, JSON.stringify(H));
    return true;
  } catch {
    return false;
  }
};

/* Convierte los datos de la primera versión de OMNIA */
function viejo(x) {
  const o = copy(DEF),
    w = x.w || {},
    m = x.m || {},
    c = x.c || {},
    J = JSON.stringify;
  Object.assign(o.p, {
    n: x.p?.n || '',
    u: x.p?.u || '',
    r: x.p?.r || '',
    e: 'idea',
    h: m.H || '',
    f: c.ini ?? '2027-01-11',
  });
  if (w.tipo === 'demolicion') o.p.t = 'demolicion';
  else if (SIS.includes(w.tipo)) o.p.s = w.tipo;
  o.p.a = w.area ?? '';
  for (const k of ['cap', 'ton', 'pT', 'pC', 'uC', 'nP', 'dP', 'pB', 'uB', 'km', 'sit', 'fec'])
    if (w[k] !== undefined) o.w[k] = w[k];
  if (w.modo === 'std') {
    o.w.pT = '';
    o.w.pC = '';
  }
  if (w.uC === undefined && w.pC) o.w.uC = 'v';
  for (const k of ['ac', 'L', 'H', 'O', 'B', 'M', 'C', 'E', 'lc', 'des', 'els', 'bars'])
    if (m[k] !== undefined) o.m[k] = m[k];
  Object.assign(o.m, { px: { ...DEF.m.px, ...m.px }, pn: '', vn: '', rc: '', ba: '' });
  for (const k in o.c) if (c[k] !== undefined) o.c[k] = c[k];
  o.c.r.forEach(r => (r.x ??= ''));
  const ejM = m.L === '22' && m.H === '2.6' && m.els?.length === 4 && m.bars?.length === 3 && m.bars[2].q === '290',
    ejW = (w.area ?? '100') === '100' && (w.tipo ?? 'confinada') === 'confinada',
    ejC = J(c.r) === J(ACT);
  if (ejM && ejW && ejC && !x.p?.n && !x.p?.u) return copy(DEF);
  if (ejM) o.m = { ...copy(DEF.m), px: o.m.px, L: '', pn: '', vn: '', els: [] };
  return o;
}

/* Completa y revisa un proyecto leído, para que no le falte ningún dato */
const merge = x => {
  if (!x || typeof x !== 'object') return copy(DEF);
  if (x.v !== 2) x = viejo(x);
  const o = copy(DEF);
  for (const k of ['p', 'w', 'm', 'c', 'sub', 'u']) Object.assign(o[k], x[k]);
  o.m.px = { ...DEF.m.px, ...x.m?.px };
  o.m.k = { ...DEF.m.k, ...x.m?.k };
  o.fit = x.fit ?? null;
  o.modo = x.modo === 'tecnico' ? 'tecnico' : 'sencillo';
  if (!T[o.p.s] || o.p.s === 'demolicion') o.p.s = 'confinada';
  if (!TO[o.p.t]) o.p.t = 'nueva';
  if (!U[o.c.un]) o.c.un = 'd';
  for (const t in UN) if (!UN[t][o.u[t]]) o.u[t] = DEF.u[t];
  o.m.els = o.m.els.filter(e => EL[e.t]);
  return o;
};

/* Lee lo guardado en el navegador */
function load() {
  try {
    const h = JSON.parse(localStorage.getItem(KH));
    if (Array.isArray(h)) H = h.filter(x => x?.S);
  } catch {}
  try {
    const s = localStorage.getItem(KEY);
    if (s) return merge(JSON.parse(s));
  } catch {}
  return copy(DEF);
}

/* Ejecuta f con otro proyecto, sin tocar el abierto */
const con = (st, f) => {
  const a = S;
  S = st;
  try {
    return f();
  } finally {
    S = a;
  }
};

/* Datos que se comparan para saber si algo sigue siendo el ejemplo */
const EJ = { w: x => [x.p.t, x.p.s, x.p.a], m: x => [x.m.els, x.m.bars, x.m.L, x.m.pn, x.m.vn], c: x => x.c.r };

/* ¿Este módulo tiene todavía los datos de ejemplo? */
const esEj = k => S.p.n === DEF.p.n && JSON.stringify(EJ[k](S)) === JSON.stringify(EJ[k](DEF));

/* ¿Todo el proyecto es el ejemplo? */
const ejTodo = () => ['w', 'm', 'c'].every(esEj);

/* Últimos resultados de cada módulo. Los llenan las pantallas y los usa el resumen.
   sumW, sumM y sumC son los textos para copiar */
let sumW = '';
let sumM = '';
let sumC = '';

/* Resultado de residuos */
let RW = {};

/* Resultado de materiales */
let RM = null;

/* Resultado de probabilidad */
let RQ = null;

/* Resultado del gasto en el tiempo */
let RB = null;

/* Resultado del cronograma */
let RR = null;
