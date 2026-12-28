/*
  CRONOGRAMA: unidades de tiempo y fechas
  Convierte los tiempos del cálculo (días, semanas o meses) en fechas.
*/

/* Unidades de tiempo: [singular, plural, con artículo] */
const U = { d: ['día', 'días', 'el día'], s: ['semana', 'semanas', 'la semana'], m: ['mes', 'meses', 'el mes'] };

/* Unidad de tiempo elegida */
const u1 = () => U[S.c.un];

/* Número con hasta 2 decimales */
const x1 = n => F(n, 2);

/* Tiempo con su unidad: "40 días" */
const uq = n => `${x1(n)} ${Math.abs(n - 1) < E ? u1()[0] : u1()[1]}`;

/* " laborables" cuando la unidad es días */
const lab = () => (S.c.un === 'd' ? ' laborables' : '');

/* Fecha en texto; con y=true incluye el año */
const fd = (d, y) => d.toLocaleDateString('es', { day: 'numeric', month: 'short', ...(y && { year: 'numeric' }) });

/* Fecha de inicio de la obra, o null */
const ini = () => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(S.p.f);
  return m ? new Date(+m[1], m[2] - 1, +m[3]) : null;
};

/* Suma n días a una fecha */
const mas = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/* Suma k meses a una fecha */
const mesMas = (d, k) => {
  const u = new Date(d.getFullYear(), d.getMonth() + k + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + k, Math.min(d.getDate(), u));
};

/* Días entre dos fechas */
const nDias = (a, b) =>
  Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      864e5,
  );

/* Primeros n días laborables desde el inicio */
function habiles(n) {
  const d0 = ini();
  if (!d0 || n > 3000) return null;
  const w = +S.c.dias,
    o = [];
  for (let i = 0; o.length < n; i++) {
    const d = mas(d0, i),
      g = d.getDay();
    if (w === 7 || (g && (w === 6 || g < 6))) o.push(d);
  }
  return o;
}

/* Fecha del instante t; fin=true da el último día ocupado */
function fecha(t, fin) {
  const d = ini();
  if (!d || t > 3000) return null;
  const u = S.c.un;
  if (u === 'd') return habiles(fin ? Math.max(1, Math.ceil(t - E)) : Math.floor(t + E) + 1).at(-1);
  if (u === 's') return mas(d, fin ? Math.max(0, Math.ceil(t * 7 - E) - 1) : Math.floor(t * 7 + E));
  const k = Math.floor(t + E),
    a = mesMas(d, k),
    n = nDias(a, mesMas(d, k + 1)),
    f = Math.max(0, t - k) * n,
    r = mas(a, fin ? Math.ceil(f - E) - 1 : Math.floor(f + E));
  return r < d ? d : r;
}

/* Período de una actividad en texto */
const span = x => {
  const p = fecha(x.IC);
  let q = fecha(x.TC, 1);
  if (p && q) {
    if (q < p) q = p;
    return +p === +q ? fd(p) : `${fd(p)} a ${fd(q)}`;
  }
  const a = Math.floor(x.IC + E) + 1,
    b = Math.max(a, Math.ceil(x.TC - E));
  return a === b ? `${cap(u1()[0])} ${a}` : `${cap(u1()[1])} ${a} a ${b}`;
};
