/*
  MATERIALES: revisión con la norma
  Compara las medidas con mínimos del RNC-07 y de la MP-001. No verifica cargas
  ni resistencia.
*/

/* Devuelve una lista de [cumple, mensaje, artículo]. "cumple" es true, false o null (sin dato) */
function revisar(o) {
  const m = S.m,
    t = m.B / 100,
    z = zona(),
    R = [],
    ad = (e, x, f) => R.push([e, x, f]),
    de = (...k) => m.els.filter(e => k.includes(e.t) && nv(e.q)),
    col = de('columna', 'circular'),
    vig = de('viga', 'asismica');
  if (!o.bruto) return R;
  const la = x => (x.t === 'circular' ? [dv(x, 0)] : [dv(x, 0), dv(x, 1)]),
    r = o.H / t;
  ad(
    r < 20,
    `Altura entre grosor de la pared: ${F(r, 1)}. Debe ser menor que 20.${r < 20 ? '' : ' Use un bloque más grueso, baje la altura o consulte por elementos rigidizantes.'}`,
    'RNC-07, art. 77 b. La MP-001, 2.1, permite hasta 25. OMNIA usa el límite más exigente.',
  );
  if (plantas() > 2)
    ad(
      false,
      `La obra tiene ${plantas()} plantas. La MP-001 cubre hasta 2 plantas y 7.5 m de altura; para más, exige requisitos adicionales.`,
      'MP-001, 2.1.',
    );
  if (!col.length)
    ad(
      null,
      'No ingresó columnas. La pared confinada las necesita en los extremos, en los cruces y cada 3 m como máximo.',
      'RNC-07, art. 77 f. MP-001, 8.6 y 8.7.',
    );
  else {
    const n = col.reduce((s, e) => s + nv(e.q), 0),
      mi = Math.ceil(o.L / 3 - 1e-9);
    ad(
      n >= mi,
      `Columnas: ingresó ${F(n)}. Para ${L_(o.L)} de pared hacen falta al menos ${mi}, a 3 m como máximo entre ejes. Los cruces y esquinas pueden pedir más.`,
      'RNC-07, art. 77 f. MP-001, 8.7.',
    );
    const mn = Math.min(...col.flatMap(la));
    ad(
      mn >= t - 1e-9,
      `Columna más delgada: ${F(mn * 100, 1)} cm. No puede medir menos que el grosor de la pared, ${m.B} cm.`,
      'RNC-07, art. 77 a. MP-001, 8.7.',
    );
  }
  if (!vig.length)
    ad(
      null,
      'No ingresó vigas. La pared confinada las necesita abajo, arriba y cada 2.5 m de altura como máximo.',
      'RNC-07, art. 77 e. MP-001, 8.7.',
    );
  else {
    const nv_ = Math.ceil(o.H / 2.5 - 1e-9) + 1,
      tl = vig.reduce((s, e) => s + dv(e, 2) * nv(e.q), 0),
      ne = nv_ * o.L;
    ad(
      tl >= ne * 0.9,
      `Vigas: ingresó ${L_(tl)} en total. Con ${L_(o.H)} de altura se esperan ${nv_} niveles, cerca de ${L_(ne)}.`,
      'RNC-07, art. 77 e: separación de 2.5 m o menos entre ejes. Es una comparación aproximada.',
    );
    const mn = Math.min(...vig.flatMap(la));
    ad(
      mn >= t - 1e-9,
      `Viga más delgada: ${F(mn * 100, 1)} cm. No puede medir menos que el grosor de la pared, ${m.B} cm.`,
      'RNC-07, art. 77 a. MP-001, 8.7.',
    );
    const as = de('asismica');
    if (as.length) {
      const a = Math.min(...as.flatMap(la));
      ad(
        a >= 0.2 - 1e-9,
        `Viga asísmica: el lado menor mide ${F(a * 100, 1)} cm. El mínimo es de 20 × 20 cm.`,
        'RNC-07, art. 77 j.',
      );
    } else ad(null, 'No ingresó viga asísmica. El mínimo es de 20 × 20 cm.', 'RNC-07, art. 77 j.');
  }
  if (col.length || vig.length) {
    if (m.ba) {
      const mi = z === 'A' || z === 'B' ? 2 : 4;
      ad(
        +m.nl >= mi,
        `Varillas a lo largo: ${m.nl} de #${m.cl}. El mínimo es de ${mi} de 3/8"${z ? ` en la zona ${z}` : ', porque no se conoce la zona sísmica'}.`,
        'RNC-07, art. 77 g. La viga asísmica siempre lleva 4 (art. 77 j).',
      );
      if (+m.nl < 4 && de('asismica').length)
        ad(false, 'La viga asísmica necesita 4 varillas de 3/8" en todas las zonas.', 'RNC-07, art. 77 j.');
      ad(
        esSep() <= esMax() + 1e-9,
        `Estribos de #${m.ce} cada ${F(esSep(), 1)} cm. El máximo es de ${F(esMax(), 1)} cm con esta pared.`,
        'RNC-07, art. 77 j: 20 cm o 1.5 veces el grosor de la pared, el que sea menor.',
      );
    } else ad(null, 'El acero está escrito a mano y no se revisa.', 'RNC-07, art. 77 g y j.');
    const po = [...col, ...vig].filter(e => {
      const [s, g] = mz(e.m);
      return s + g > 4;
    });
    ad(
      !po.length && o.ac <= 0.58,
      po.length
        ? 'Hay columnas o vigas con una mezcla más pobre que 1:2:2. Puede no alcanzar los 210 kg/cm².'
        : o.ac > 0.58
          ? `La relación agua/cemento es ${F(o.ac, 2)}. Con más de 0.58, el concreto puede no alcanzar los 210 kg/cm².`
          : 'La mezcla de columnas y vigas apunta a 210 kg/cm². Solo un ensayo de cilindros lo confirma.',
      'MP-001, 4.5: mínimo de 210 kg/cm².',
    );
  }
  if (o.anH && o.L)
    ad(
      o.anH <= o.L / 3,
      `Ancho de puertas y ventanas: ${F((o.anH / o.L) * 100)} % del largo total. Se recomienda un tercio como máximo en cada pared.`,
      'RNC-07, art. 77 l. Es una recomendación. Revise cada pared por separado.',
    );
  return R;
}
