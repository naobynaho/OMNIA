/*
  MI PROYECTO: pantalla
  Muestra la ficha, el encabezado con los datos de la obra en cada paso, los
  pasos completados y la barra inferior del celular.
*/

/* Actualiza todo lo que depende de la ficha */
function drawP0() {
  const p = S.p,
    z = zonaU(),
    ej = ejTodo(),
    re = p.t === 'remodelacion';
  qa('.rem').forEach(e => (e.hidden = !re));
  $('pa').parentNode.hidden = re;
  qa('.norem').forEach(e => (e.hidden = re));
  $('cSis').hidden = $('rSis').hidden = p.t === 'demolicion';
  $('puz').textContent = z
    ? `Zona sísmica ${z} según el RNC-07.`
    : p.u
      ? 'No se reconoció la ciudad. Para la revisión de norma se usa la zona más exigente.'
      : '';
  const l = [
    esc(p.n) || 'Proyecto sin nombre',
    TO[p.t],
    areaN() || p.ad ? (re ? `${A_(nv(p.ad) || 0)} por botar y ${A_(areaN())} nuevos` : A_(areaN())) : 'sin área',
    esc(p.u),
  ].filter(Boolean);
  qa('[data-ficha]').forEach(e => (e.innerHTML = `<b>${l[0]}</b> · ${l.slice(1).join(' · ')}`));
  qa('[data-est]').forEach(
    e =>
      (e.textContent =
        (guardaOk ? 'Guardado en este navegador' : 'Este navegador no permite guardar') +
        (ej ? ' · Proyecto de ejemplo' : '')),
  );
  $('hN').textContent = p.n || 'Proyecto sin nombre';
  $('hU').textContent = [ej && 'Proyecto de ejemplo', p.u].filter(Boolean).join(' · ') || 'Sin ubicación';
  $('hD').innerHTML = [
    ['Área construida', areaN() ? A_(areaN()) : 'Sin dato'],
    ['Tipo de obra', TO[p.t].replace('Obra nueva', 'Nueva')],
    ['Inicio estimado', ini() ? fd(ini(), 1) : 'Sin fecha'],
    ['Estado', ES[p.e]],
  ]
    .map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`)
    .join('');
  const hay = {
    proyecto: !!(p.n || areaN()),
    materiales: RM?.hay,
    residuos: !!RW?.r,
    cronograma: !!RR?.A,
    resumen: false,
  };
  qa('.tabs a').forEach(a => a.classList.toggle('hay', !!hay[a.hash.slice(1)]));
  qa('[data-mon]').forEach(e => (e.textContent = p.mo));
  qa('[data-ul]').forEach(e => (e.textContent = us('l')));
  qa('[data-ua]').forEach(e => (e.textContent = us('a')));
  const t = document.body.dataset.tab,
    mi = {
      materiales:
        RM?.hay && (RM.blo || RM.conT)
          ? RM.conT && S.sub.m !== 'paredes'
            ? ['Concreto', V_(RM.conT)]
            : RM.blo
              ? ['Bloques', F(RM.blo)]
              : ['Concreto', V_(RM.conT)]
          : null,
      residuos: RW?.r ? ['Viajes de camión', F(RW.r.viajes)] : null,
    }[t];
  $('mini').hidden = !mi;
  if (mi) {
    $('miT').textContent = mi[0] + ':';
    $('miV').textContent = mi[1];
  }
}

/* Sugerencias de ciudades */
$('ciu').innerHTML = CIU.map(c => `<option value="${c}">`).join('');
