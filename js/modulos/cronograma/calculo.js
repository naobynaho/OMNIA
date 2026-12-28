/*
  CRONOGRAMA: cálculo CPM y PERT
  No toca la pantalla.
*/

/* Ruta crítica. De cada actividad obtiene: IC inicio cercano, TC terminación cercana,
   IL inicio lejano, TL terminación lejana, H holgura total, HL holgura libre, k crítica.
   Devuelve D (duración), paths (rutas críticas), va (varianza) o err (errores por actividad) */
function cpm(rows, modo) {
  const err = {},
    by = {};
  rows.forEach(r => (by[r.c] = r));
  const A = {};
  rows.forEach(r => {
    const pr = [
        ...new Set(
          String(r.p)
            .toUpperCase()
            .split(/[\s,;]+/)
            .filter(Boolean),
        ),
      ],
      bad = pr.filter(x => !by[x]);
    let d,
      v = 0;
    const a = nv(r.a),
      m = nv(r.m),
      b = nv(r.b);
    if (pr.includes(r.c)) err[r.c] = 'Una actividad no puede ser su propia predecesora.';
    else if (bad.length) err[r.c] = `No existe la predecesora ${bad.join(', ')}.`;
    else if (modo === 'pert') {
      if (a == null || m == null || b == null) err[r.c] = 'Ingrese los tres tiempos.';
      else if (!(a <= m && m <= b)) err[r.c] = 'Debe cumplirse: optimista ≤ más probable ≤ pesimista.';
      d = (a + 4 * m + b) / 6;
      v = ((b - a) / 6) ** 2;
    } else {
      if (m == null) err[r.c] = 'Ingrese la duración.';
      d = m;
    }
    A[r.c] = { c: r.c, n: r.n, pr, su: [], d, v };
  });
  if (Object.keys(err).length) return { err };
  if (!rows.length) return { err: {}, vacio: true };
  const L = rows.map(r => A[r.c]);
  L.forEach(x => x.pr.forEach(p => A[p].su.push(x.c)));
  const deg = {},
    ord = [];
  L.forEach(x => (deg[x.c] = x.pr.length));
  const q = L.filter(x => !deg[x.c]);
  while (q.length) {
    const x = q.shift();
    ord.push(x);
    x.su.forEach(s => --deg[s] || q.push(A[s]));
  }
  if (ord.length < L.length) {
    L.filter(x => deg[x.c] > 0).forEach(
      x => (err[x.c] = 'Forma parte de un ciclo o depende de uno. Revise las predecesoras.'),
    );
    return { err };
  }
  ord.forEach(x => {
    x.IC = Math.max(0, ...x.pr.map(p => A[p].TC));
    x.TC = x.IC + x.d;
    x.lv = 1 + Math.max(0, ...x.pr.map(p => A[p].lv));
  });
  const D = Math.max(...L.map(x => x.TC));
  [...ord].reverse().forEach(x => {
    x.TL = x.su.length ? Math.min(...x.su.map(s => A[s].IL)) : D;
    x.IL = x.TL - x.d;
    x.H = Math.max(0, x.IL - x.IC);
    x.HL = Math.max(0, (x.su.length ? Math.min(...x.su.map(s => A[s].IC)) : D) - x.TC);
    x.k = x.H < E;
  });
  const paths = [],
    go = (x, p) => {
      if (paths.length >= 50) return;
      p = [...p, x.c];
      if (Math.abs(x.TC - D) < E && !x.su.some(s => A[s].k && Math.abs(A[s].IC - x.TC) < E)) return void paths.push(p);
      x.su.forEach(s => A[s].k && Math.abs(A[s].IC - x.TC) < E && go(A[s], p));
    };
  L.filter(x => x.k && x.IC < E && !x.pr.length).forEach(x => go(x, []));
  return { err, A, L, D, paths, va: Math.max(...paths.map(p => p.reduce((s, c) => s + A[c].v, 0))) };
}

/* Probabilidad acumulada de la distribución normal */
const phi = z => {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2),
    e =
      1 -
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp((-z * z) / 2);
  return z < 0 ? (1 - e) / 2 : (1 + e) / 2;
};

/* Valor de Z para una probabilidad (inversa de phi) */
const zp = p => {
  let a = -6,
    b = 6;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    phi(m) < p ? (a = m) : (b = m);
  }
  return (a + b) / 2;
};
