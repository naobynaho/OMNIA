/*
  CRONOGRAMA: probabilidad de cumplir un plazo
  Consulta, curva normal y guía paso a paso.
*/

/* Probabilidad en porcentaje */
const pct = p => (p > 0.9995 && p < 1 - 1e-12 ? '>99.9 %' : p < 0.0005 && p > 1e-12 ? '<0.1 %' : F(p * 100, 1) + ' %');

/* Describe la consulta con palabras */
const frase = (o, t) => {
  const a = x1(t - 1 < 0 ? 0 : t - 1),
    b = x1(t);
  return o === 'antes'
    ? `terminar en ${uq(t)} o menos`
    : o === 'durante'
      ? `terminar durante ${u1()[2]} ${b}, es decir, entre ${a} y ${b}`
      : `tardar más de ${uq(t)}`;
};

/* Duración esperada y desviación: del cronograma o escritas a mano */
function base(R) {
  const c = S.c;
  if (c.fu === 'ma') {
    const m = nv(c.mu),
      v = nv(c.sd);
    return m && v != null
      ? { mu: m, s: c.sv === 'v' ? Math.sqrt(v) : v }
      : { e: 'Ingrese la duración esperada y la dispersión del proyecto.' };
  }
  if (!R.A) return { e: 'Hay datos por corregir en la pestaña Actividades.' };
  if (c.modo !== 'pert')
    return {
      e: 'El cronograma está en CPM y tiene una sola duración por actividad. Cambie a PERT o escriba los datos.',
      pert: 1,
    };
  return { mu: R.D, s: Math.sqrt(R.va) };
}

/* Resuelve la consulta */
function consulta(R) {
  const c = S.c,
    b = base(R);
  if (b.e) return b;
  const { mu, s } = b,
    f = t => (s < E ? +(t >= mu - E) : phi((t - mu) / s)),
    z = t => (s < E ? '' : `Z = (${x1(t)} − ${x1(mu)}) ÷ ${x1(s)} = ${F((t - mu) / s, 2)}`),
    k = `Duración esperada: ${uq(mu)}. Desviación estándar: ${x1(s)}.`;
  if (c.pm === 'porc') {
    const p = nv(c.pc);
    if (!(p > 0 && p < 100)) return { ...b, e: 'Ingrese un porcentaje mayor que 0 y menor que 100.' };
    const q = c.un === 'm' ? 100 : 10,
      zz = zp(p / 100),
      t = Math.max(0, mu + zz * s),
      r = Math.ceil(t * q - 1e-6) / q;
    return {
      ...b,
      p: uq(r),
      f: `Plazo necesario para tener ${F(p, 1)} % de probabilidad de terminar a tiempo:`,
      z: `${k} Para ${F(p, 1)} %, Z = ${F(zz, 2)}. Plazo = ${x1(mu)} + (${F(zz, 2)} × ${x1(s)}), redondeado hacia arriba.`,
      lo: -1 / 0,
      hi: r,
      t: r,
    };
  }
  const t = nv(c.T);
  if (t == null) return { ...b, e: 'Ingrese el plazo.' };
  const o = c.po,
    a = Math.max(0, t - 1),
    p = o === 'antes' ? f(t) : o === 'despues' ? 1 - f(t) : Math.max(0, f(t) - (t <= 0 ? 0 : f(a)));
  return {
    ...b,
    p: pct(p),
    v: p,
    f: `Probabilidad de ${frase(o, t)}:`,
    z: `${k} ${o === 'durante' ? `${z(t)}; ${z(a)}. Se restan ambas probabilidades. Este resultado ya forma parte de "Antes".` : z(t) + (o === 'despues' ? '. Se resta de 100 %.' : '.')}`,
    lo: o === 'antes' ? -1 / 0 : o === 'durante' ? a : t,
    hi: o === 'despues' ? 1 / 0 : t,
    t,
  };
}

/* Muestra el resultado, la curva y la tabla de plazos */
function drawP(R) {
  const c = S.c,
    q = consulta(R),
    b = base(R);
  qa('[data-if]').forEach(e => (e.hidden = e.dataset.if !== c.pm));
  qa('[data-fu]').forEach(e => (e.hidden = e.dataset.fu !== c.fu));
  const t = nv(c.T);
  qa('[data-tx]').forEach(e => (e.textContent = t == null ? '' : cap(frase(e.dataset.tx, t)) + '.'));
  const cr =
    R.A && c.modo === 'pert'
      ? `${uq(R.D)}, con desviación estándar de ${x1(Math.sqrt(R.va))}`
      : !R.A
        ? 'Hay actividades por corregir'
        : 'Requiere el método PERT, con tres tiempos por actividad';
  $('wCr').textContent = cr;
  $('frN').textContent = cap(cr) + '.';
  for (const [f, p, z, s] of [
    ['rF', 'rP', 'rZ', 'bell'],
    ['wF', 'wP2', 'wZ', 'bell2'],
  ]) {
    $(f).textContent = q.e || q.f;
    $(p).textContent = q.e ? '' : q.p;
    $(z).textContent = q.e ? '' : q.z;
    $(s).style.display = q.e || q.s < E ? 'none' : '';
    if (!q.e) bell($(s), q);
  }
  if (q.pert) $('rP').innerHTML = '<button class="q" data-pert="1">Cambiar a PERT</button>';
  $('plB').hidden = !!b.e || b.s < E;
  if (!b.e && b.s > E) {
    const st = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find(k => (4.4 * b.s) / k <= 10) || 1e3,
      a = Math.max(st, Math.ceil((b.mu - 2.2 * b.s) / st) * st);
    $('plz').innerHTML = Array.from({ length: Math.floor((b.mu + 2.3 * b.s - a) / st + E) + 1 }, (_, i) => {
      const v = +(a + i * st).toFixed(2),
        p = phi((v - b.mu) / b.s);
      return `<button class="pz ${c.pm === 'plazo' && t === v ? 'on' : ''}" data-t="${v}"><span>${uq(v)}</span><span><i style="width:${(p * 100).toFixed(1)}%"></i></span><span>${pct(p)}</span></button>`;
    }).join('');
  }
  return q.e ? null : q;
}

/* Dibuja la curva normal */
function bell(v, q) {
  const { mu, s, lo, hi, t } = q,
    W = v.clientWidth,
    H = v.clientHeight;
  if (!W || s < E) return;
  const a = mu - 3.6 * s,
    b = mu + 3.6 * s,
    cl = x => Math.min(b, Math.max(a, x)),
    X = d => 14 + ((d - a) / (b - a)) * (W - 28),
    B = H - 42,
    Y = d => B - Math.exp(-(((d - mu) / s) ** 2) / 2) * (B - 38),
    pts = (p, r) =>
      Array.from({ length: 81 }, (_, i) => {
        const d = p + ((r - p) * i) / 80;
        return X(d).toFixed(1) + ' ' + Y(d).toFixed(1);
      }).join('L'),
    l = cl(lo),
    h = cl(hi),
    tx = Math.min(W - 60, Math.max(60, X(cl(isFinite(lo) && isFinite(hi) ? (lo + hi) / 2 : t)))),
    ln = x =>
      isFinite(x) ? `<path d="M${X(cl(x))} ${B}V28" stroke="#a0522f" stroke-width="2" stroke-dasharray="5 4"/>` : '';
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  v.setAttribute('aria-label', `Curva normal con media ${uq(mu)}. ${q.f} ${q.p}`);
  v.innerHTML = `<path d="M${X(a)} ${B}L${pts(a, b)}L${X(b)} ${B}Z" fill="#e1ecfc"/>${h > l ? `<path d="M${X(l)} ${B}L${pts(l, h)}L${X(h)} ${B}Z" fill="#f4cbb8"/>` : ''}<path d="M${pts(a, b)}" fill="none" stroke="#6f8fb5" stroke-width="2.4"/><path d="M14 ${B}H${W - 14}" stroke="#625e70"/>${ln(lo)}${ln(hi)}<text x="${tx}" y="19" text-anchor="middle" font-size="16" font-weight="700" fill="#a0522f">${cap(uq(t))}</text>${[-2, 0, 2].map(k => `<text x="${X(mu + k * s)}" y="${B + 18}" text-anchor="middle" font-size="16" fill="#33303d">${F(mu + k * s, s < 1 ? 2 : 1)}</text>`).join('')}<text x="${W / 2}" y="${H - 5}" text-anchor="middle" font-size="16" fill="#625e70">${cap(u1()[1])}${lab()}</text>`;
}

/* Paso actual de la guía */
let wp = 1;

/* Ventana de la guía */
const wz = $('wz');

/* Muestra el paso n */
function guia(n) {
  wp = n;
  qa('[data-w]', wz).forEach(e => (e.hidden = +e.dataset.w !== n));
  $('wzP').textContent = n < 4 ? `Paso ${n} de 3` : 'Resultado';
  $('wzB').style.width = Math.min(100, (n / 3) * 100 - (n < 4 ? 16 : 0)) + '%';
  $('wA').textContent = n === 1 ? 'Cancelar' : n === 4 ? 'Nueva consulta' : 'Atrás';
  $('wS').textContent = n === 3 ? 'Ver resultado' : n === 4 ? 'Listo' : 'Siguiente';
  $('wE').textContent = '';
  if (n === 4) drawP(RR);
}

/* Botones de la guía */
function guiaClic(a) {
  if (a === 'x') return wz.close();
  if (a === '0') {
    if (!wz.open) wz.showModal();
    return guia(1);
  }
  if (a === '-') return wp === 1 ? wz.close() : guia(wp === 4 ? 1 : wp - 1);
  const c = S.c,
    p = nv(c.pc);
  if (wp === 2 && (c.pm === 'plazo' ? nv(c.T) == null : !(p > 0 && p < 100))) {
    $('wE').textContent =
      c.pm === 'plazo' ? 'Ingrese el plazo para continuar.' : 'Ingrese un porcentaje mayor que 0 y menor que 100.';
    return;
  }
  if (wp === 3) {
    const b = base(RR);
    if (b.e) {
      $('wE').textContent = b.e;
      return;
    }
  }
  if (wp === 4) {
    wz.close();
    S.sub.c = 'probabilidad';
    subs();
    drawC();
    save();
    return;
  }
  guia(wp + 1);
}
