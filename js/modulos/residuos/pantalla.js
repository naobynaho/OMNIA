/*
  RESIDUOS: pantalla
  Muestra viajes, toneladas, volumen, camiones, costos, composición y requisitos.
*/

/* Camión lleno hasta "fill", con los materiales en capas de color */
function truck(fill, r, id) {
  const h = 40;
  let y = 54,
    o = '';
  r.mat.forEach(m => {
    const q = (m.v / r.vol) * h * fill;
    y -= q;
    o += `<rect x="6" y="${y}" width="92" height="${q + 0.4}" fill="${m.c}"/>`;
  });
  return truckSvg(o, id);
}

/* Calcula y muestra todo el módulo */
function drawW() {
  const w = S.w,
    p = S.p,
    W = (RW = resW()),
    av = [];
  $('avW').innerHTML = '';
  $('bC').hidden = w.uC === 'i';
  $('peo').hidden = w.uC !== 'p';
  $('lC').textContent = w.uC === 'p' ? 'Pago por peón y día' : 'Carga, por viaje';
  $('rMl').textContent = cap({ m3: 'metros cúbicos', yd3: 'yardas cúbicas', pie3: 'pies cúbicos' }[S.u.v]);
  if (W.e) {
    for (const i of ['rV', 'rT', 'rM', 'cT']) $(i).textContent = '…';
    for (const i of ['rVr', 'rTr', 'rMr', 'flota', 'key', 'cL', 'mix', 'cN', 'mixN']) $(i).innerHTML = '';
    $('nota').textContent = W.e + ' Complételo para ver el resultado.';
    $('cT').classList.add('no');
    sumW = '';
    como('wp');
    como('wv');
    return;
  }
  const { r, lo, hi, cap: cp, ton } = W,
    rg = (f, g) => (lo && f(g(lo)) !== f(g(hi)) ? `entre ${f(g(lo))} y ${f(g(hi))}` : ''),
    nm = W.PT.filter(x => x.a);
  $('rV').textContent = F(r.viajes);
  $('rT').textContent = N(r.kg / 1000);
  $('rM').textContent = N(r.vol / uf('v'));
  $('rVr').textContent = rg(F, x => x.viajes);
  $('rTr').textContent =
    rg(N, x => x.kg / 1000) || (nm.some(x => !x.own && !x.t.lo) ? 'sin rango: un solo proyecto' : '');
  $('rMr').textContent = rg(N, x => x.vol / uf('v'));
  const max = 20,
    show = Math.min(r.viajes, max),
    q = Math.max(r.vv, r.vw),
    per = r.peso ? r.vv / r.vw : 1;
  $('flota').style.setProperty('--w', show === 1 ? '240px' : show <= 4 ? '180px' : show <= 9 ? '120px' : '90px');
  $('flota').innerHTML = Array.from({ length: show }, (_, i) => truck(Math.min(1, q - i) * per, r, 'c' + i)).join('');
  $('flota').setAttribute('aria-label', pl(r.viajes, 'camión', 'camiones'));
  $('key').innerHTML = r.mat.map(m => `<span><i style="background:${m.c}"></i>${m.n}</span>`).join('');
  const no = [];
  if (r.viajes > max) no.push(`Se dibujan ${max} de los ${F(r.viajes)} camiones.`);
  if (r.peso) no.push('El límite es el peso: el camión alcanza su carga máxima antes de llenarse.');
  no.push(`Base de la estimación: ${lista(nm.map(x => (x.own ? 'tasa propia' : x.t.base)))}.`);
  $('nota').textContent = no.join(' ');
  nm.forEach(x => {
    if (!x.own && x.t.a && (x.a < x.t.a[0] * 0.7 || x.a > x.t.a[1] * 1.5))
      av.push(
        `Las casas medidas tenían ${x.t.a[0] === x.t.a[1] ? F(x.t.a[0], 1) : 'entre ' + x.t.a[0] + ' y ' + x.t.a[1]} m². Con ${A_(x.a, 1)}, el resultado es menos confiable.`,
      );
  });
  if (p.t === 'remodelacion')
    av.push(
      'La parte que se bota usa la tasa de una demolición completa. Si solo quita acabados, el resultado real será menor.',
    );
  if (p.t === 'nueva' && p.s === 'confinada' && W.area > 250)
    av.push(
      'Para casas de más de 200 m² con concreto colado en sitio, compare con la opción "Casa grande o de lujo": se midió mucho más residuo.',
    );
  $('avW').innerHTML = av.map(x => `<li>${esc(x)}</li>`).join('');
  const ct = W.c ? M(W.c.t) : '';
  $('cT').textContent = ct || 'Falta el precio';
  $('cT').classList.toggle('no', !ct);
  $('cL').innerHTML = ct
    ? ['Transporte', 'Carga', 'Disposición']
        .map((n, i) => (W.c.q[i] > 0 ? `<li><span>${n}</span><span>${M(W.c.q[i])}</span></li>` : ''))
        .join('')
    : '';
  $('cN').textContent = !ct
    ? 'Escriba lo que le cobran por viaje para ver el total.'
    : W.cl != null && M(W.cl) !== M(W.ch)
      ? `Puede variar entre ${M(W.cl)} y ${M(W.ch)}, según la cantidad de residuos.`
      : '';
  const mk = W.ord[0].kg;
  $('mix').innerHTML =
    `<div class="row hd"><span class="lb">Material</span><span></span><span>${us('k')}</span><span>${us('v')}</span></div>` +
    W.ord
      .map(
        m =>
          `<div class="row"><span>${m.n}</span><span><span class="bar" style="width:${Math.max(1.5, (m.kg / mk) * 100)}%;background:${m.c}"></span></span><span>${N(m.kg / uf('k'))}</span><span>${N(m.v / uf('v'))}</span></div>`,
      )
      .join('');
  $('mixN').textContent = 'La barra representa el peso.';
  const src = nm.map(x => `${x.t.src}${x.t.u ? ` <a href="${x.t.u}">Ver documento</a>` : ''}`).join('<br>'),
    dem = nm.some(x => x.t.dens);
  como('wp', {
    p: [
      ...nm.map(x => [`${x.t.n}: ${F(x.a, 2)} m² × ${F(x.r, 2)} kg/m²`, F(x.a * x.r) + ' kg']),
      ['Volumen: peso de cada material entre su densidad suelta', F(r.vol, 2) + ' m³'],
      ['Resultado', `${F(r.kg / 1000, 2)} t y ${V_(r.vol)}`],
    ],
    f: ['Peso = área × tasa de residuos', 'Volumen = Σ (peso de cada material ÷ densidad suelta)'],
    d: nm.map(x => `Área: ${A_(x.a)} (${x.t.n.toLowerCase()})`),
    s: [
      'La obra genera por m² lo mismo que las obras medidas.',
      dem && 'El escombro de demolición usa una sola densidad: 830.6 kg/m³.',
      'No incluye tierra de excavación. En vivienda nueva puede no incluir los acabados.',
    ],
    u: 'Área en m², tasa en kg/m², densidad en kg/m³.',
    r: src,
    a: 'Es un promedio de otros países. Compárelo con lo que observe en su obra.',
  });
  como('wv', {
    p: [
      [`Por volumen: ${F(r.vol, 2)} m³ ÷ ${F(cp, 2)} m³`, F(r.vv, 2)],
      [`Por peso: ${F(r.kg / 1000, 2)} t ÷ ${F(ton, 2)} t`, F(r.vw, 2)],
      ['Se toma el mayor y se redondea hacia arriba', pl(r.viajes, 'viaje', 'viajes')],
      ct && [
        `Costo: ${['transporte', 'carga', 'disposición'].filter((_, i) => W.c.q[i] > 0).join(' + ') || 'sin cobro'}`,
        ct,
      ],
    ],
    f: [
      'Viajes = redondear hacia arriba [ máx ( volumen ÷ capacidad, peso ÷ carga máxima ) ]',
      'Costo = viajes × transporte + carga + disposición',
    ],
    d: [`Camión de ${F(cp, 2)} m³ y ${F(ton, 2)} t`, nv(w.pT) != null && `Transporte: ${M(nv(w.pT))} por viaje`],
    s: ['Los camiones viajan llenos, salvo el último.', 'El escombro va suelto, sin compactar.'],
    u: `Capacidad en m³, carga en toneladas, precios en ${esc(p.mo)}.`,
    r: 'Los precios son los que usted ingresó.',
    a: 'Confirme la capacidad y el precio con el transportista.',
  });
  const cot = [
    w.sit && 'Sitio: ' + w.sit,
    nv(w.km) != null && 'Distancia: ' + F(nv(w.km), 1) + ' km',
    w.fec && 'Cotización: ' + w.fec.split('-').reverse().join('/'),
  ]
    .filter(Boolean)
    .join('\n');
  sumW = `Residuos de construcción\n${nm.map(x => `${x.t.n}: ${A_(x.a)}, tasa de ${F(x.r, 2)} kg/m²`).join('\n')}\nPeso: ${N(r.kg / 1000)} t\nVolumen: ${V_(r.vol)}\nViajes: ${F(r.viajes)} (camión de ${F(cp, 1)} m³ y ${F(ton, 1)} t)${ct ? `\nCosto: ${ct}` : ''}${cot ? '\n' + cot : ''}\nNo incluye tierra de excavación.`;
}

/* Lista de sistemas constructivos */
$('rs').innerHTML = SIS.map(k => `<option value="${k}">${T[k].n}</option>`).join('');

/* Lista de requisitos */
$('cks').innerHTML = CK.map(
  ([k, t, x]) =>
    `<label class="ck"><input type="checkbox" id="ck-${k}" data-k="w.ck.${k}"><span>${t}<small>${x}</small></span></label>`,
).join('');
