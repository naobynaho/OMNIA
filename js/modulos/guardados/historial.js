/*
  GUARDADOS: historial y comparación
  Guarda versiones completas del proyecto y compara dos entre sí.
*/

/* Datos que se comparan. Calcula otro proyecto sin abrirlo */
function metricas(st) {
  return con(st, () => {
    const o = materiales(),
      W = resW(),
      R = cpm(S.c.r, S.c.modo),
      b = presu(o, W);
    return {
      p: S.p,
      mo: S.p.mo,
      f: [
        ['Área construida', areaN() || null, 'a'],
        ['Concreto', o.conT || null, 'v'],
        ['Cemento (bolsas)', o.saco || null, 'n'],
        ['Arena', o.are || null, 'v'],
        ['Grava', o.gra || null, 'v'],
        ['Bloques', o.blo || null, 'n'],
        ['Acero', o.kgk || null, 'k'],
        ['Costo de materiales', o.any ? o.tot : null, '$'],
        ['Residuos (t)', W.r ? W.r.kg / 1000 : null, 'd'],
        ['Viajes de camión', W.r ? W.r.viajes : null, 'n'],
        ['Costo del retiro', W.c ? W.c.t : null, '$'],
        ['Presupuesto orientativo', b.hay ? b.t : null, '$'],
        [`Duración (${U[S.c.un][1]})`, R.D || null, 'd'],
        ['Costo de las actividades', S.c.r.reduce((s, r) => s + (nv(r.x) || 0), 0) || null, '$'],
      ],
    };
  });
}

/* Fecha y hora en texto */
const fh = t =>
  new Date(t).toLocaleString('es', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

/* Agrega una versión. Se conservan las 40 más recientes que guardó la persona y, aparte,
   las 40 más recientes que guardó OMNIA sola (auto), para que unas no borren a las otras */
function guardar(n, auto) {
  H.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    n: n || S.p.n || 'Proyecto sin nombre',
    t: Date.now(),
    S: copy(S),
    ...(auto && { auto: 1 }),
  });
  const van = [0, 0];
  H = H.filter(h => ++van[h.auto ? 1 : 0] <= 40);
  return saveH();
}

/* Datos de una obra en texto, para saber si dos son iguales. No cuenta lo que solo cambia
   la vista (modo, unidades, moneda, pestañas y tipo de gráfico) ni las filas en blanco */
const huella = x => {
  const { p, w, m, c } = merge(copy(x));
  p.mo = c.g = c.pg = c.pt = '';
  m.els = m.els.filter(e => e.d.some(v => v));
  c.r = c.r.filter(r => r.n || r.a || r.m || r.b || r.x);
  return JSON.stringify([p, w, m, c]);
};

/* Antes de reemplazar la obra abierta, la deja en el historial. No repite una versión que
   ya está guardada, ni guarda el ejemplo sin cambios o una obra vacía.
   Devuelve el texto que se agrega al aviso */
function resguardar() {
  const h = huella(S),
    v = vacio();
  v.p.t = S.p.t;
  if (h === huella(DEF) || h === huella(v)) return '';
  const ya = H.some(x => {
    try {
      return huella(x.S) === h;
    } catch {
      return false;
    }
  });
  return (ya ? saveH() : guardar('', true))
    ? ' La obra anterior quedó en Guardados.'
    : ' La obra anterior quedó en Guardados, pero este navegador no permite guardar: se perderá al cerrar.';
}

/* Versiones elegidas para comparar; vacío es el proyecto abierto */
let cA = '';
let cB = '';

/* Muestra el historial y la comparación */
function drawH() {
  if (document.body.dataset.tab !== 'guardados') return;
  $('hNom').placeholder = S.p.n || 'Proyecto sin nombre';
  $('hist').innerHTML = H.length
    ? H.map(h => {
        let r = '';
        try {
          const f = metricas(h.S).f,
            g = k => f.find(x => x[0].startsWith(k))[1];
          r = [
            g('Área') && con(h.S, () => A_(g('Área'))),
            g('Concreto') && con(h.S, () => V_(g('Concreto')) + ' de concreto'),
            g('Bloques') && F(g('Bloques')) + ' bloques',
            g('Viajes') && pl(g('Viajes'), 'viaje', 'viajes'),
          ]
            .filter(Boolean)
            .join(' · ');
        } catch {}
        return `<div class="hs"><div><b>${esc(h.n)}</b><span class="h">${fh(h.t)}${h.auto ? ' · Guardado automático' : ''}</span><span class="h">${esc(r)}</span></div><div class="acts"><button class="q" data-abrir="${h.id}">Abrir</button><button class="q" data-comp="${h.id}">Comparar</button><button class="x" data-borrar="${h.id}" aria-label="Eliminar ${esc(h.n)}">×</button></div></div>`;
      }).join('')
    : '<p class="mut">Todavía no hay versiones guardadas.</p>';
  const op = [['', 'Proyecto abierto ahora'], ...H.map(h => [h.id, `${h.n} (${fh(h.t)})`])],
    v = x => (op.some(o => o[0] === x) ? x : '');
  cA = v(cA);
  cB = v(cB);
  if (cA === cB && H.length && !cA) cB = H[0].id;
  for (const [i, x] of [
    ['cA', cA],
    ['cB', cB],
  ]) {
    $(i).innerHTML = op.map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('');
    $(i).value = x;
  }
  if (!H.length) {
    $('cmp').innerHTML = '<p class="mut">Guarde al menos una versión para comparar.</p>';
    return;
  }
  const st = x => (x ? H.find(h => h.id === x).S : S),
    a = metricas(st(cA)),
    b = metricas(st(cB)),
    fm = (x, t, mo) =>
      x == null
        ? 'Sin dato'
        : t === 'a'
          ? A_(x)
          : t === 'v'
            ? V_(x)
            : t === 'k'
              ? K_(x)
              : t === '$'
                ? mo + '\u00a0' + F(x)
                : t === 'd'
                  ? F(x, 2)
                  : F(x);
  $('cmp').innerHTML =
    (a.mo !== b.mo
      ? '<p class="aviso">Las opciones usan monedas distintas. La diferencia de costos no se calcula.</p>'
      : '') +
    tb(
      ['Dato', 'A', 'B', 'Diferencia'],
      a.f
        .map((x, i) => {
          const y = b.f.find(z => z[0] === x[0]) || [0, null],
            d = x[1] != null && y[1] != null && !(x[2] === '$' && a.mo !== b.mo) ? y[1] - x[1] : null,
            s =
              d == null
                ? ''
                : Math.abs(d) < 0.005
                  ? 'Igual'
                  : (d > 0 ? '+' : '−') +
                    fm(Math.abs(d), x[2], a.mo) +
                    (x[1] ? ` (${d > 0 ? '+' : '−'}${F(Math.abs(d / x[1]) * 100)} %)` : '');
          return [x[0], fm(x[1], x[2], a.mo), fm(y[1], x[2], b.mo), s];
        })
        .filter(r => r[1] !== 'Sin dato' || r[2] !== 'Sin dato'),
    ).replace('class="tb"', 'class="tb cmp"') +
    '<p class="h">La diferencia es B menos A.</p>';
}
