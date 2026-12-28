/*
  RESIDUOS: cálculo
  Peso, volumen, viajes de camión y costo. No toca la pantalla.
*/

/* Reparte la tasa entre los materiales de un sistema: peso y volumen de cada uno */
function parte(t, area, rate) {
  const s = t.mat.reduce((a, m) => a + m[1], 0);
  return t.mat.map(m => {
    const kg = (m[1] / s) * rate * area;
    return { k: m[2], n: m[0], c: C[m[2]], kg, v: kg / (t.dens || D[m[2]]) };
  });
}

/* Resultado completo. Usa la tasa promedio (r), la mínima (lo) y la máxima (hi) */
function resW() {
  const w = S.w,
    p = S.p,
    cap = nv(w.cap),
    ton = nv(w.ton),
    PT = [];
  if (p.t !== 'nueva')
    PT.push({
      t: T.demolicion,
      a: nv(p.t === 'demolicion' ? p.a : p.ad) || 0,
      r: nv(w.tasaD) || T.demolicion.r,
      own: nv(w.tasaD) > 0,
    });
  if (p.t !== 'demolicion') PT.push({ t: T[p.s], a: areaN(), r: nv(w.tasa) || T[p.s].r, own: nv(w.tasa) > 0 });
  const area = PT.reduce((s, x) => s + x.a, 0);
  if (!(area > 0 && area <= 1e5)) return { e: 'Falta el área de la obra.' };
  if (!(cap > 0 && ton > 0)) return { e: 'Falta la capacidad o la carga máxima del camión.' };
  const cal = q => {
    const mp = {};
    PT.forEach(x =>
      parte(x.t, x.a, x.own ? x.r : x.t[q] || x.r).forEach(m => {
        const k = PT.length > 1 ? m.k : m.k + m.n;
        mp[k] ? ((mp[k].kg += m.kg), (mp[k].v += m.v)) : (mp[k] = m);
      }),
    );
    const mat = Object.values(mp),
      kg = mat.reduce((s, m) => s + m.kg, 0),
      vol = mat.reduce((s, m) => s + m.v, 0),
      vv = vol / cap,
      vw = kg / 1000 / ton;
    return { mat, kg, vol, vv, vw, viajes: Math.max(1, Math.ceil(Math.max(vv, vw) - 1e-9)), peso: vw > vv };
  };
  const r = cal('r'),
    rango = PT.some(x => x.a && !x.own && x.t.lo),
    lo = rango ? cal('lo') : null,
    hi = rango ? cal('hi') : null;
  const cost = x => {
    const q = [
      x.viajes * nv(w.pT),
      w.uC === 'p'
        ? (nv(w.nP) || 0) * (nv(w.dP) || 0) * (nv(w.pC) || 0)
        : w.uC === 'v'
          ? x.viajes * (nv(w.pC) || 0)
          : 0,
      (nv(w.pB) || 0) * (w.uB === 'v' ? x.viajes : w.uB === 'm' ? x.vol : x.kg / 1000),
    ];
    return { q, t: q[0] + q[1] + q[2] };
  };
  const c = nv(w.pT) == null ? null : cost(r);
  return {
    PT,
    area,
    cap,
    ton,
    r,
    lo,
    hi,
    c,
    cl: c && lo && cost(lo).t,
    ch: c && hi && cost(hi).t,
    ord: [...r.mat].sort((a, b) => b.kg - a.kg),
  };
}
