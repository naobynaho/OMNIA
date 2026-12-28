/*
  RESUMEN: presupuesto orientativo
  Suma materiales, retiro de residuos, mano de obra, otros gastos e imprevistos.
*/

/* f renglones, sub subtotal, im imprevistos, t total, hay si existe algún monto */
function presu(o = materiales(), W = resW()) {
  const p = S.p,
    f = [
      ['Materiales', o.any ? o.tot : null, o.fal.length ? 'Falta el precio de: ' + o.fal.join(', ') : ''],
      ['Retiro de residuos', W.c ? W.c.t : null, W.c ? '' : 'Falta el precio del transporte'],
      ['Mano de obra', nv(p.mob), ''],
      ['Otros gastos', nv(p.otr), ''],
    ],
    sub = f.reduce((s, x) => s + (x[1] || 0), 0),
    im = (sub * (nv(p.imp) || 0)) / 100;
  return { f, sub, im, t: sub + im, hay: f.some(x => x[1] != null) };
}
