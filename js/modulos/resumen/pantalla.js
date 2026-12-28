/*
  RESUMEN: pantalla
  Reúne los resultados de todos los módulos. No calcula cantidades: usa RM, RW,
  RR, RQ y RB, que llenaron las otras pantallas.
*/

/* Título de cada parte, con el botón "Editar datos" */
const cab = (k, t, h) =>
  `<div class="cab"><h2>${t}</h2>${esEj(k) ? '<span class="ej">Datos de ejemplo</span>' : ''}<a class="btn q" href="#${h}">Editar datos</a></div>`;

/* Muestra el resumen completo */
function drawS() {
  if (document.body.dataset.tab !== 'resumen') return;
  const { p, w, m, c } = S,
    R = RR,
    W = RW,
    o = RM,
    B = RB,
    Q = RQ,
    ok = !!R.A,
    pe = c.modo === 'pert',
    fin = ok && fecha(R.D, 1),
    d0 = ini(),
    fu = c.fu === 'ma' ? ', con la duración escrita a mano' : '',
    b = presu(o, W);
  const rg = (f, g) => (W.lo && f(g(W.lo)) !== f(g(W.hi)) ? chi(`entre ${f(g(W.lo))} y ${f(g(W.hi))}`) : ''),
    T0 = c.r.reduce((s, q) => s + (nv(q.x) || 0), 0),
    fp = x => (x == null ? 'Sin dato' : M(x));
  $('z-t').textContent = p.n || 'Resumen del proyecto';
  $('z-f').innerHTML = fi([
    p.u && ['Ubicación', esc(p.u)],
    p.r && ['Responsable', esc(p.r)],
    ['Fecha del informe', fd(new Date(), 1)],
  ]);
  const ej = [
    ['w', 'Residuos'],
    ['m', 'Materiales'],
    ['c', 'Cronograma'],
  ]
    .filter(x => esEj(x[0]))
    .map(x => x[1]);
  const q1 =
    c.pm === 'porc'
      ? ['Plazo necesario', Q ? Q.p : '…', Q ? `Para tener ${med(c.pc, '%', 1)} de probabilidad${fu}` : 'Sin calcular']
      : ['Probabilidad', Q ? Q.p.replace('<', '&lt;') : '…', Q ? cap(frase(c.po, nv(c.T))) + fu : 'Sin calcular'];
  const bl =
    '<p class="aviso"><b>Estimación orientativa.</b> No sustituye planos, especificaciones ni la validación de un profesional. Los elementos estructurales requieren diseño y firma de un ingeniero.</p>';
  $('z-g').innerHTML =
    (ej.length
      ? `<p class="aviso">${lista(ej)} todavía ${ej.length > 1 ? 'tienen' : 'tiene'} los datos de ejemplo.</p>`
      : '') +
    `<div class="kp tres">${[['var(--terracota-claro)', 'Concreto', V_(o.conT), `${pl(o.saco, 'bolsa', 'bolsas')} de cemento en toda la obra`], ['var(--terracota-claro)', 'Bloques', F(o.blo), `Para ${A_(o.mam, 1)} de pared de bloque`], ['var(--verde-claro)', 'Residuos', W.r ? N(W.r.kg / 1000) + ' t' : '…', W.r ? pl(W.r.viajes, 'viaje de camión', 'viajes de camión') : W.e], ['var(--azul-claro)', 'Duración', ok ? uq(R.D) : '…', ok ? (tec() ? 'Ruta crítica: ' + R.paths[0].join(' → ') : pl(R.L.length, 'actividad', 'actividades')) : R.vacio ? 'Sin actividades' : 'Hay actividades por corregir'], ['var(--azul-claro)', 'Finalización', fin ? fd(fin, 1) : '…', d0 ? 'Inicio: ' + fd(d0, 1) : 'Sin fecha de inicio'], tec() ? ['var(--azul-claro)', ...q1] : ['var(--amarillo-claro)', 'Presupuesto', b.hay ? M(b.t) : '…', b.hay ? 'Orientativo' : 'Faltan los precios']].map(k => `<div style="background:${k[0]}"><span class="lb">${k[1]}</span><div class="num">${k[2]}</div><span class="sm">${k[3]}</span></div>`).join('')}</div>
<div class="du"><div><h3>Ficha del proyecto</h3>${fi([['Tipo de obra', TO[p.t]], p.t !== 'demolicion' && ['Sistema', T[p.s].n], p.t === 'remodelacion' ? ['Área por botar', nv(p.ad) == null ? 'Sin dato' : A_(nv(p.ad))] : null, [p.t === 'remodelacion' ? 'Área nueva' : 'Área construida', areaN() ? A_(areaN()) : 'Sin dato'], ['Plantas', plantas()], ['Altura de paredes', alto() ? L_(alto()) : 'Sin dato'], ['Estado', ES[p.e]], zona() && ['Zona sísmica', zona()]])}</div>
<div><h3>Presupuesto orientativo</h3>${fi([...b.f.map(x => [x[0], fp(x[1]) + (x[2] ? chi(esc(x[2])) : '')]), nv(p.imp) && [`Imprevistos (${med(p.imp, '%', 1)})`, M(b.im)], ['Total', b.hay ? `<span style="font-size:20px">${M(b.t)}</span>` : 'Faltan los precios']])}${b.hay && areaN() ? `<p class="sm mut" style="margin:8px 0 0">Equivale a ${M(b.t / (areaN() / uf('a')))} por ${us('a')}. Solo incluye los datos ingresados.</p>` : ''}${T0 ? `<p class="sm mut" style="margin:8px 0 0">Las actividades del cronograma suman ${M(T0)}. Ese monto no se agrega al total, porque puede incluir los materiales.</p>` : ''}</div></div>${bl}`;
  $('z-w').innerHTML =
    cab('w', 'Residuos de construcción', 'residuos') +
    (W.r
      ? `<div class="du"><div><h3>Datos ingresados</h3>${fi([...W.PT.filter(x => x.a).map(x => [x.t.n, A_(x.a)]), ['Camión', `${F(W.cap, 1)} m³ y ${F(W.ton, 1)} t`], ['Transporte por viaje', nv(w.pT) == null ? 'Sin dato' : M(nv(w.pT))], w.uC === 'p' && nv(w.nP) && nv(w.dP) && ['Carga', `${pl(nv(w.nP), 'peón', 'peones')} durante ${pl(nv(w.dP), 'día', 'días')}`], w.sit && ['Sitio', esc(w.sit)], nv(w.km) != null && ['Distancia', med(w.km, 'km', 1)], w.fec && ['Fecha de cotización', w.fec.split('-').reverse().join('/')]])}</div><div><h3>Resultados</h3>${fi(
          [
            ['Peso', N(W.r.kg / 1000) + ' t' + rg(N, x => x.kg / 1000)],
            [
              'Volumen',
              V_(W.r.vol) +
                rg(
                  x => V_(x),
                  x => x.vol,
                ),
            ],
            ['Viajes de camión', F(W.r.viajes) + rg(F, x => x.viajes)],
            ['Costo estimado', W.c ? M(W.c.t) : 'Falta el precio'],
          ],
        )}</div></div><div><h3>Composición de los residuos</h3>${tb(
          ['Material', `Peso (${us('k')})`, `Volumen (${us('v')})`],
          W.ord.map(x => [x.n, N(x.kg / uf('k')), N(x.v / uf('v'))]),
          1,
          ['Total', N(W.r.kg / uf('k')), N(W.r.vol / uf('v'))],
        )}</div><p class="sm mut" style="margin:12px 0 0">No incluye la tierra de excavación.</p>`
      : `<p>${W.e}</p>`);
  const pu = {
      cem: ['Cemento', pl(o.saco, 'bolsa', 'bolsas')],
      are: ['Arena', F(o.are, 2) + ' m³'],
      gra: ['Grava', F(o.gra, 2) + ' m³'],
      blo: ['Bloques', F(o.blo)],
      ace: ['Acero', F(o.qq, 2) + ' quintales'],
    },
    bars = [...o.auto, ...m.bars];
  $('z-m').innerHTML =
    cab('m', 'Materiales', 'materiales') +
    `<div><h3>Lista de compra</h3>${tb(
      ['Material', 'Cantidad', 'Precio unitario', 'Costo'],
      [
        ...Object.entries(pu).map(([k, [n, q]]) => {
          const v = nv(m.px[k]);
          return [n, q, v == null ? 'Sin precio' : M(v), v == null ? '' : M(v * o.Q[k])];
        }),
        ...m.ex.map((x, i) => [
          esc(x.n) || 'Otro material',
          med(x.q, ''),
          nv(x.p) == null ? 'Sin precio' : M(nv(x.p)),
          o.exs[i] == null ? '' : M(o.exs[i]),
        ]),
        ['Agua', F(o.agua) + ' L', '', ''],
      ],
      1,
      o.any ? ['Total', '', '', M(o.tot)] : null,
    )}<p class="sm mut" style="margin:8px 0 0">Incluye ${med(m.des, '%', 1)} de desperdicio${['dc', 'db', 'dm', 'da'].some(k => nv(m[k]) != null) ? ', con ajustes por material' : ''}. No considera mano de obra.${o.any && o.fal.length ? ` Falta el precio de: ${esc(o.fal.join(', '))}.` : ''}</p></div>
<div class="blo"><h3>Elementos de concreto</h3>${
      m.els.length
        ? tb(
            ['Elemento', 'Dimensiones', 'Mezcla', 'Cantidad', 'Volumen'],
            m.els.map((e, i) => [
              EL[e.t].n,
              dim(e),
              e.m === 'otra' ? '1:' + mz('otra').join(':') : e.m,
              med(e.q, ''),
              V_(o.els[i], 3),
            ]),
            2,
            ['Total sin desperdicio', '', '', '', V_(o.con)],
          )
        : '<p>No se ingresaron elementos.</p>'
    }</div>
<div class="du blo"><div><h3>Paredes</h3>${
      o.bruto
        ? fi([
            ['Largo y altura', `${L_(o.L)} × ${L_(o.H)}`],
            ['Puertas, ventanas y huecos', A_(o.hue)],
            ['Área con bloque', A_(o.mam)],
            ['Bloque', m.B + ' × 20 × 40 cm'],
            ['Mortero', `1:${m.M}, ${V_(o.morT)}`],
            ['Repello', +m.C ? `${m.C === '1' ? 'Una cara' : 'Dos caras'}, ${med(m.E, 'cm')}` : 'Sin repello'],
          ])
        : '<p>No se ingresaron paredes.</p>'
    }</div>
<div><h3>Acero</h3>${
      bars.length
        ? tb(
            ['Varilla', 'Piezas', 'Largo', 'Peso'],
            bars.map((b, i) => [
              `#${b.s} (${esc(VR[b.s][0])})${b.n ? chi(b.n) : ''}`,
              med(b.q, ''),
              nv(b.l) == null ? 'Sin dato' : L_(nv(b.l)),
              K_(o.bars[i]),
            ]),
          ) +
          (Object.keys(o.by).length
            ? `<p class="sm" style="margin:10px 0 0">Varillas de ${m.lc} m por comprar: ${Object.entries(o.by)
                .map(([k, b]) => `${F(b.n)} de #${k}`)
                .join(', ')}.</p>`
            : '')
        : '<p>No se ingresó acero.</p>'
    }</div></div>${bl}`;
  const mal = R.vacio ? 'No hay actividades en el cronograma.' : 'Hay actividades por corregir en el cronograma.',
    pa =
      B && B.mx
        ? B.pk.length === 1
          ? B.tt(B.pk[0])
          : pl(B.pk.length, 'período', 'períodos') + ` desde ${B.tt(B.pk[0]).toLowerCase()}`
        : '';
  $('z-c').innerHTML =
    cab('c', 'Cronograma ' + (pe ? 'PERT' : 'CPM'), 'cronograma') +
    (ok
      ? `<div class="du"><div><h3>Datos ingresados</h3>${fi([['Método', pe ? 'PERT, tres tiempos' : 'CPM, una duración'], ['Actividades', F(R.L.length)], ['Unidad de tiempo', cap(u1()[1])], ['Fecha de inicio', d0 ? fd(d0, 1) : 'Sin fecha'], c.un === 'd' && ['Días laborables', { 5: 'Lunes a viernes', 6: 'Lunes a sábado', 7: 'Todos los días' }[c.dias]]])}</div><div><h3>Resultados</h3>${fi(
          [
            ['Duración', uq(R.D) + lab()],
            pe && ['Desviación estándar', x1(Math.sqrt(R.va))],
            [
              'Ruta crítica',
              R.paths
                .slice(0, 5)
                .map(x => x.join(' → '))
                .join('<br>'),
            ],
            fin && ['Finalización', fd(fin, 1)],
            ['Costo de las actividades', T0 ? M(T0) : 'Faltan los costos'],
            B && B.mx && ['Mayor gasto por ' + B.nm, M(B.mx) + chi(pa)],
          ],
        )}</div></div>${Q && tec() ? `<p class="aviso dato">${Q.f} <b>${Q.p.replace('<', '&lt;')}</b><br><span class="sm">${Q.z}</span></p>` : ''}
<div class="blo"><h3>Actividades</h3>${tb(
          [
            'Código',
            'Actividad',
            'Predecesoras',
            ...(pe ? ['Optimista', 'Probable', 'Pesimista'] : ['Duración']),
            'Costo',
          ],
          c.r.map((q, i) => [
            `<b>${q.c}</b>`,
            esc(q.n) || 'Sin nombre',
            R.L[i].pr.join(', ') || 'Ninguna',
            ...(pe ? [q.a, q.m, q.b] : [q.m]).map(v => med(v, '')),
            nv(q.x) == null ? 'Sin costo' : M(nv(q.x)),
          ]),
          3,
          T0 ? ['', 'Total', '', ...(pe ? ['', '', ''] : ['']), M(T0)] : null,
        )}</div>
${
  tec()
    ? `<div class="blo"><h3>Tiempos y holguras (${u1()[1]})</h3>${tb(
        [
          'Código',
          pe ? 'Tiempo esperado' : 'Duración',
          'Inicio cercano',
          'Terminación cercana',
          'Inicio lejano',
          'Terminación lejana',
          'Holgura',
        ],
        R.L.map(x => [`<b>${x.c}</b>`, ...[x.d, x.IC, x.TC, x.IL, x.TL].map(x1), x.k ? '<b>Crítica</b>' : x1(x.H)]),
      )}</div>
${
  B && T0
    ? `<div class="blo"><h3>Presupuesto por ${B.nm}, tiempos ${c.pt === 'l' ? 'lejanos' : 'cercanos'}</h3>${tb(
        [cap(B.nm), 'Gasto', 'Acumulado'],
        B.L.map((x, i) => [B.tt(i) + (x.s && B.nm !== 'mes' ? `, ${x.s}` : ''), M(B.v.t[i]), M(B.v.a[i])]),
      )}</div>`
    : ''
}`
    : ''
}`
      : `<p>${mal}</p>`);
  $('z-gr').hidden = !ok;
  $('z-e').hidden = ok;
  $('z-e').textContent = mal;
  if (ok) {
    $('z-red').innerHTML = $('net')
      .innerHTML.replaceAll('"mk"', '"zk"')
      .replaceAll('"mn"', '"zn"')
      .replaceAll('#mk)', '#zk)')
      .replaceAll('#mn)', '#zn)');
    gantt(R, 'z-gan', 'z-gk');
    qa('.blo:nth-child(n+3)', $('z-gr')).forEach(e => (e.hidden = !B || !T0));
    if (B && T0) {
      $('z-bt').textContent = 'Gasto por ' + B.nm;
      barras(B.L, B.v.t, B.pk, 'z-bar');
      curva(B.L, B.a, B.l, T0, 'z-cur');
    }
  }
  $('z-p').innerHTML = `<h2>Procedimiento y supuestos</h2>${[
    ['con', 'Volumen de concreto'],
    ['cem', 'Cemento, arena y grava'],
    ['blo', 'Bloques'],
    ['mor', 'Mortero y repello'],
    ['ace', 'Acero'],
    ['wp', 'Peso y volumen de residuos'],
    ['wv', 'Viajes y costo del retiro'],
    ['cd', 'Duración de la obra'],
  ]
    .map(([k, t]) => `<div class="blo"><h3>${t}</h3>${$('k-' + k).innerHTML}</div>`)
    .join(
      '',
    )}<div class="blo"><h3>Revisión con la norma</h3><p>${$('revI').textContent}</p><ul class="rev">${$('rev').innerHTML}</ul></div>`;
}

/* Texto de "Copiar todo" */
const sumS = () => {
  const { p } = S,
    a = [sumM, sumW, sumC].filter(Boolean);
  return a.length
    ? [
        [
          'Resumen del proyecto' + (p.n ? ': ' + p.n : ''),
          p.u && 'Ubicación: ' + p.u,
          p.r && 'Responsable: ' + p.r,
          'Estimación orientativa. No sustituye el diseño ni la validación de un profesional.',
        ]
          .filter(Boolean)
          .join('\n'),
        ...a,
      ].join('\n\n')
    : '';
};
