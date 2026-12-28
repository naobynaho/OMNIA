/*
  MATERIALES: pantalla
  Formularios de concreto, acero y precios, lista de compra, procedimiento y
  dibujo de la pared.
*/

/* Dibujo pequeño de cada elemento de concreto */
const iso = b => {
  if (!b)
    return '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M18 12v36c0 9 28 9 28 0V12Z" fill="#b9c8d4"/><path d="M34 6v48c7-1 12-3 12-6V12Z" fill="#9fb2c1"/><ellipse cx="32" cy="12" rx="14" ry="6.5" fill="#e4edf3"/></svg>';
  const [w, d, h] = b,
    p = (x, y, z) => [(x - y) * 0.866, (x + y) * 0.5 - z],
    q = [p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h), p(w, 0, 0), p(w, d, 0), p(0, d, 0)],
    X = q.map(a => a[0]),
    Y = q.map(a => a[1]),
    x0 = (Math.min(...X) + Math.max(...X)) / 2,
    y0 = (Math.min(...Y) + Math.max(...Y)) / 2,
    g = (...i) => i.map(j => (q[j][0] - x0 + 32).toFixed(1) + ',' + (q[j][1] - y0 + 30).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 64 60" aria-hidden="true"><polygon points="${g(0, 1, 2, 3)}" fill="#e4edf3"/><polygon points="${g(3, 2, 5, 6)}" fill="#b9c8d4"/><polygon points="${g(2, 1, 4, 5)}" fill="#9fb2c1"/></svg>`;
};

/* Medidas de un elemento en texto */
const dim = e => {
  const d = [0, 1, 2].map(j => dv(e, j));
  return e.t === 'circular'
    ? d[0] && d[2]
      ? `Diámetro ${L_(d[0], 3)}, altura ${L_(d[2], 3)}`
      : 'Sin completar'
    : e.t === 'planta'
      ? d[0] && d[2]
        ? `${A_(d[0])} × ${L_(d[2], 3)}`
        : 'Sin completar'
      : d.every(x => x)
        ? d.map(x => L_(x, 3)).join(' × ')
        : 'Sin completar';
};

/* Crea las casillas de elementos, varillas, precios y otros materiales */
function formM() {
  const m = S.m;
  $('els').innerHTML =
    m.els
      .map((e, i) => {
        const t = EL[e.t],
          k = `m.els.${i}`;
        return `<div class="el">${iso(t.b)}<div class="h"><div><label for="e${i}t">Elemento</label><select id="e${i}t" data-k="${k}.t" data-r="el">${Object.entries(
          EL,
        )
          .map(([v, x]) => `<option value="${v}">${x.n}</option>`)
          .join(
            '',
          )}</select></div><div class="tec"><label for="e${i}m">Mezcla</label><select id="e${i}m" data-k="${k}.m">${Object.keys(
          MZ,
        )
          .map(v => `<option>${v}</option>`)
          .join(
            '',
          )}<option value="otra">Propia</option></select></div></div><button class="x" data-del="m.els.${i}" aria-label="Eliminar ${t.n.toLowerCase()}">×</button><div class="tx">${t.x}</div><div class="f">${t.d.map((d, j) => (d ? fld(d, `${k}.d.${j}`, `e${i}d${j}`, '', e.t === 'planta' && !j ? 'a' : 'l') : '')).join('')}${fld('Cantidad', k + '.q', `e${i}q`)}</div><div class="v" id="e${i}v"></div></div>`;
      })
      .join('') || '<p>No hay elementos de concreto. Agregue el primero.</p>';
  $('bars').innerHTML = m.bars
    .map(
      (b, i) =>
        `<div class="el s3"><div class="f"><div><label for="b${i}s">Varilla</label><select id="b${i}s" data-k="m.bars.${i}.s">${Object.entries(
          VR,
        )
          .map(([v, x]) => `<option value="${v}">#${v} (${esc(x[0])})</option>`)
          .join(
            '',
          )}</select></div>${fld('Piezas', `m.bars.${i}.q`, `b${i}q`)}${fld('Largo', `m.bars.${i}.l`, `b${i}l`, '', 'l')}<button class="x" data-del="m.bars.${i}" aria-label="Eliminar varilla">×</button></div><div class="v" id="b${i}v"></div></div>`,
    )
    .join('');
  $('buy').innerHTML =
    [
      ['cem', 'Cemento', 'bolsa'],
      ['are', 'Arena', 'm³'],
      ['gra', 'Grava', 'm³'],
      ['blo', 'Bloques', 'unidad'],
      ['ace', 'Acero', 'quintal'],
    ]
      .map(
        ([k, n, u]) =>
          `<div class="buy" id="r-${k}"><b>${n}</b><span class="q2" id="q-${k}"></span><span class="pr"><label for="x-${k}" style="font-weight:400;margin:0"><span data-mon></span> por ${u}</label><input id="x-${k}" data-k="m.px.${k}" type="number" inputmode="decimal" min="0" step="any"></span><span class="sb" id="s-${k}"></span></div>`,
      )
      .join('') + '<div class="buy"><b>Agua</b><span class="q2" id="q-agua"></span></div>';
  $('exs').innerHTML = m.ex
    .map(
      (x, i) =>
        `<div class="ex"><div><label for="x${i}n">Material</label><input type="text" id="x${i}n" data-k="m.ex.${i}.n" maxlength="60"></div>${fld('Cantidad', `m.ex.${i}.q`, `x${i}q`)}${fld('Precio', `m.ex.${i}.p`, `x${i}p`)}<button class="x" data-del="m.ex.${i}" aria-label="Eliminar material">×</button></div>`,
    )
    .join('');
}

/* Calcula y muestra todo el módulo */
function drawM() {
  const m = S.m,
    o = (RM = materiales()),
    qf = x => F(x, 2) + ' m³',
    av = [];
  m.els.forEach((e, i) => {
    const j = EL[e.t].f,
      v = o.els[i],
      h = j != null ? heredado(e.t, j) : null,
      q =
        e.t === 'planta'
          ? 'su ficha'
          : e.t === 'columna' || e.t === 'circular'
            ? 'la altura de las paredes'
            : 'el largo de las paredes',
      s = e.d[j] === '' && h;
    if (j != null) $(`e${i}d${j}`).placeholder = h ? deBase(String(+h.toFixed(3)), e.t === 'planta' ? 'a' : 'l') : '';
    $(`e${i}v`).innerHTML =
      (v ? `Volumen: ${V_(v, 3)}` : 'Complete las medidas y la cantidad.') +
      (s ? ` <span class="mut" style="font-weight:400">Usa ${q}.</span>` : '');
  });
  const na = o.auto.length;
  m.bars.forEach(
    (b, i) =>
      ($(`b${i}v`).textContent = o.bars[na + i] ? `Peso: ${K_(o.bars[na + i])}` : 'Complete las piezas y el largo.'),
  );
  $('autoB').hidden = !m.ba;
  $('barH').textContent = m.ba ? 'Otras varillas' : 'Varillas';
  $('auto').innerHTML = na
    ? tb(
        ['Elemento', 'Varilla', 'Piezas', 'Largo'],
        o.auto.map(b => [b.n, '#' + b.s, F(b.q), L_(b.l)]),
      ) +
      `<p class="h">Estribos cada ${F(esSep(), 1)} cm. No incluye parrillas de zapatas ni malla de piso: agréguelas abajo.</p>`
    : '<p>Agregue columnas o vigas en la pestaña Concreto para calcular su acero.</p>';
  $('mes').placeholder = F(esMax(), 1);
  const bs = Object.entries(o.by);
  $('barN').innerHTML = bs.length
    ? `<h3>Varillas de ${m.lc} m por comprar</h3>` +
      bs
        .map(
          ([s, b]) =>
            `<div class="buy"><span>#${s} (${esc(VR[s][0])})</span><b>${pl(b.n, 'varilla', 'varillas')}</b></div>`,
        )
        .join('') +
      `<p class="h">El conteo no incluye el desperdicio.${bs.some(b => b[1].tr) ? ' Las piezas más largas que la varilla incluyen los traslapes.' : ''}</p>`
    : '';
  $('q-cem').textContent = pl(o.saco, 'bolsa', 'bolsas');
  $('q-are').textContent = qf(o.are);
  $('q-gra').textContent = qf(o.gra);
  $('q-blo').textContent = F(o.blo);
  $('q-ace').textContent = F(o.qq, 2) + ' quintales';
  $('q-agua').textContent = F(o.agua) + ' L';
  for (const k in o.Q) {
    const p = nv(m.px[k]);
    $('s-' + k).textContent = p == null ? '' : M(p * o.Q[k]);
    $('r-' + k).hidden = !(o.Q[k] > 0) && p == null && o.hay;
  }
  $('mT').classList.toggle('no', !o.any);
  $('mT').textContent = o.any ? M(o.tot) : 'Faltan los precios';
  $('mN').textContent = o.any
    ? (o.fal.length ? `No incluye: ${o.fal.join(', ')}.` : 'Incluye todos los materiales de la lista.') +
      ' No considera mano de obra.'
    : 'Ingrese el precio de cada material para obtener el total.';
  const top = [
    o.conT && ['Concreto', V_(o.conT), `con ${F((o.kc - 1) * 100, 1)} % de desperdicio`],
    o.blo && ['Bloques', F(o.blo), `de ${m.B} × 20 × 40 cm`],
    o.saco && ['Cemento', F(o.saco), `${o.saco === 1 ? 'bolsa' : 'bolsas'} de ${F(P.saco, 1)} kg`],
    o.kgk && ['Acero', K_(o.kgk), F(o.qq, 2) + ' quintales'],
    !o.kgk && o.are && ['Arena', V_(o.are), ''],
  ].filter(Boolean);
  if (!o.conT && o.blo) top.sort((a, b) => (b[0] === 'Bloques') - (a[0] === 'Bloques'));
  $('topM').innerHTML = top.length
    ? top
        .slice(0, 4)
        .map(
          x =>
            `<div><span class="lb">${x[0]}</span><div class="num">${x[1]}</div><span class="sm">${x[2]}</span></div>`,
        )
        .join('')
    : '<div><p style="margin:0">Escriba el largo y la altura de las paredes, o agregue un elemento de concreto.</p></div>';
  if (S.p.t === 'demolicion')
    av.push('Su ficha dice que la obra es una demolición. Este paso solo hace falta si también va a construir.');
  if (o.bruto && o.hue >= o.bruto)
    av.push('Las puertas, ventanas y huecos ocupan toda la pared. Revise las cantidades.');
  if (m.rc && o.neto && o.cv > o.neto * 0.5)
    av.push('Las columnas y vigas ocupan más de la mitad de la pared. Revise si pertenecen a estas paredes.');
  if (o.L && !o.H) av.push('Falta la altura de las paredes.');
  $('avM').innerHTML = av.map(x => `<li>${x}</li>`).join('');
  $('wH').placeholder = nv(S.p.h) ? deBase(S.p.h, 'l') : '';
  $('wHh').textContent = m.H === '' && nv(S.p.h) ? 'Usa la altura de su ficha.' : '';
  wall();
  const al = 'Es una cantidad para presupuesto. Las dimensiones y la resistencia las define el diseño estructural.',
    mzs = Object.keys(o.mix);
  como(
    'con',
    o.con && {
      p: [
        ['Volumen geométrico', V_(o.con, 3)],
        [`Desperdicio (${F((o.kc - 1) * 100, 1)} %)`, V_(o.conT - o.con, 3)],
        ['Volumen por preparar', V_(o.conT, 3)],
      ],
      f: ['V = Σ (largo × ancho × alto × cantidad)', 'Volumen por preparar = V × (1 + desperdicio ÷ 100)'],
      d: m.els.map(
        (e, i) =>
          o.els[i] && `${EL[e.t].n}: ${dim(e)}, ${F(nv(e.q))} ${nv(e.q) === 1 ? 'vez' : 'veces'} = ${V_(o.els[i], 3)}`,
      ),
      s: [
        'No se descuenta el volumen del acero.',
        'Los cruces entre vigas y columnas se cuentan dos veces. El exceso es pequeño.',
      ],
      u: `Medidas en ${us('l')}, volumen en ${us('v')}.`,
      r: 'Geometría. El desperdicio es un dato suyo; se recomienda de 5 a 10 % (Cruz Zúñiga, 2023).',
      a: al,
    },
  );
  como(
    'cem',
    o.saco && {
      p: [
        ...mzs.map(k => {
          const x = mezcla(...mz(k), o.ac, P.aire);
          return [
            `Concreto ${k === 'otra' ? '1:' + mz(k).join(':') : k}, ${F(o.mix[k] * o.kc, 2)} m³. Por m³: ${F(x.cem / P.saco, 2)} bolsas, ${F(x.are, 2)} m³ de arena y ${F(x.gra, 2)} m³ de grava`,
            F((x.cem * o.mix[k] * o.kc) / P.saco, 1) + ' bolsas',
          ];
        }),
        o.morT && [
          `Mortero 1:${m.M}, ${F(o.morT, 2)} m³. Por m³: ${F(o.mo.cem / P.saco, 2)} bolsas y ${F(o.mo.are, 2)} m³ de arena`,
          F((o.mo.cem * o.morT) / P.saco, 1) + ' bolsas',
        ],
        ['Total, redondeado hacia arriba', pl(o.saco, 'bolsa', 'bolsas')],
      ],
      f: [
        'Rendimiento de 1 m³ de cemento suelto = (c ÷ 3150 + s × 1600 ÷ 2650 + g × 1500 ÷ 2650 + c × (a/c) ÷ 1000) ÷ (1 − aire)',
        'c = 1505 kg, s y g = partes de arena y grava. Se muestran los valores propuestos; puede cambiarlos en Parámetros.',
        'Bolsas = kg de cemento ÷ 42.5',
      ],
      d: [
        `Relación agua/cemento: ${F(o.ac, 2)} en concreto y ${F(P.acm, 2)} en mortero`,
        `Bolsa de ${F(P.saco, 1)} kg`,
      ],
      s: [
        'Proporciones medidas en volumen suelto.',
        'Materiales con densidades típicas y arena seca. La arena húmeda ocupa más espacio.',
      ],
      u: 'Materiales en m³, cemento en bolsas.',
      r: 'Método de volúmenes absolutos. Proporciones y relación 0.58: norma guatemalteca AGIES NR-4.',
      a: 'No es un diseño de mezcla. La resistencia se comprueba con ensayos de laboratorio.',
    },
  );
  como(
    'blo',
    o.blo && {
      p: [
        [`Área de pared: ${L_(o.L)} × ${L_(o.H)}`, A_(o.bruto)],
        o.hue && ['Menos puertas, ventanas y huecos', A_(o.hue)],
        o.cv && ['Menos columnas y vigas', A_(o.cv)],
        ['Área con bloque', A_(o.mam)],
        [`${F(o.mam, 2)} m² × 12.5 bloques por m²`, F(o.blo0, 1)],
        [`Con ${F((o.kb - 1) * 100, 1)} % de desperdicio, redondeado`, F(o.blo) + ' bloques'],
      ],
      f: [
        'Bloques por m² = 1 ÷ [(0.39 + 0.01) × (0.19 + 0.01)] = 12.5',
        'Bloques = área neta × 12.5 × (1 + desperdicio ÷ 100)',
      ],
      d: [
        nv(m.pn) && `${pl(nv(m.pn), 'puerta', 'puertas')} de ${L_(nv(m.pw) || 0)} × ${L_(nv(m.ph) || 0)}`,
        nv(m.vn) && `${pl(nv(m.vn), 'ventana', 'ventanas')} de ${L_(nv(m.vw) || 0)} × ${L_(nv(m.vh) || 0)}`,
        `Bloque de ${m.B} cm de grosor`,
      ],
      s: [
        'Bloque real de 39 × 19 cm con junta de 1 cm.',
        m.rc
          ? 'Las columnas y vigas intermedias están dentro de la altura de la pared. La viga asísmica no se resta.'
          : 'No se restan columnas ni vigas.',
      ],
      u: `Áreas en ${us('a')}, bloques en unidades.`,
      r: 'NTON 12 008-09, tabla 1 (medidas del bloque). RNC-07, art. 70 (junta de 1 cm).',
      a: 'El tipo de bloque depende de la zona sísmica: BE-1 en la zona C y BE-2 en las zonas A y B. El no estructural (BNE) no debe usarse en paredes que cargan. Esta clasificación es de la norma de 2009 y existe una versión de 2016: confirme el tipo y la resistencia con el fabricante o con un profesional.',
    },
  );
  como(
    'mor',
    o.mor && {
      p: [
        ['Juntas entre bloques', V_(o.junta, 3)],
        o.rep && [`Repello: ${A_(o.neto)} × ${m.C === '2' ? '2 caras' : '1 cara'} × ${med(m.E, 'cm')}`, V_(o.rep, 3)],
        [`Con ${F((o.km - 1) * 100, 1)} % de desperdicio`, V_(o.morT, 3)],
      ],
      f: ['Juntas = área con bloque × (1 − 12.5 × 0.39 × 0.19) × grosor', 'Repello = área neta × caras × espesor'],
      d: [`Mezcla 1:${m.M}`, `Repello: ${m.C === '0' ? 'sin repello' : m.C === '1' ? 'una cara' : 'dos caras'}`],
      s: [
        'Las juntas se llenan en todo el grosor del bloque, por eso el resultado es conservador.',
        'El repello también cubre columnas y vigas.',
      ],
      u: `Volumen en ${us('v')}.`,
      r: 'Geometría del bloque según NTON 12 008-09.',
      a: 'El RNC-07 (art. 62) pide mortero estructural de 120 kg/cm² o más; la MP-001 (4.3) pide un mínimo de 58 kg/cm². Confirme cuál aplica en su obra.',
    },
  );
  como(
    'ace',
    o.kg && {
      p: [
        ...[...o.auto, ...m.bars].map(
          (b, i) => o.bars[i] && [`${b.n || 'Varilla'} #${b.s}: ${F(nv(b.q))} piezas de ${L_(nv(b.l))}`, K_(o.bars[i])],
        ),
        [`Total con ${F((o.ka - 1) * 100, 1)} % de desperdicio`, `${K_(o.kgk)} (${F(o.qq, 2)} quintales)`],
      ],
      f: [
        'Peso = piezas × (largo + traslapes) × peso por metro',
        'Estribos por elemento = redondear hacia arriba (largo ÷ separación) + 1',
        'Traslape = 40 × diámetro, mínimo 0.30 m',
        'Quintales = kg ÷ 45.36',
      ],
      d: [
        m.ba
          ? `${m.nl} varillas #${m.cl} a lo largo y estribos #${m.ce} cada ${F(esSep(), 1)} cm`
          : 'Varillas escritas a mano',
        `Varilla comercial de ${m.lc} m`,
      ],
      s: [
        m.ba &&
          `Recubrimiento de ${med(m.rec, 'cm')}, gancho de ${med(m.gan, 'cm')} y anclaje de ${L_(nv(m.anc) ?? 0.3)} por extremo de columna. Son supuestos de OMNIA y puede cambiarlos.`,
        'No incluye parrillas de zapatas ni malla de piso, salvo que las agregue.',
      ],
      u: `Largos en ${us('l')}, peso en ${us('k')} y quintales.`,
      r: 'Cantidad mínima: RNC-07, art. 77 g y j. Traslape mínimo de 30 cm: RNC-07, normas de concreto. Peso por metro: Ternium, ASTM A615.',
      a: 'El mínimo de la norma no siempre es suficiente. El acero real depende de las cargas, el suelo y el sismo. Lo define un ingeniero.',
    },
  );
  const ap = S.p.s === 'confinada' || S.p.s === 'grande',
    rv = ap ? revisar(o) : [],
    z = zona();
  $('revI').textContent = !ap
    ? 'Esta revisión solo cubre paredes confinadas, con columnas y vigas. El sistema de su ficha es otro.'
    : !rv.length
      ? 'Ingrese las paredes para compararlas con los mínimos de la norma.'
      : `Compara sus medidas con los mínimos del RNC-07 y de la MP-001. ${z ? `Zona sísmica ${z}${S.p.z ? '' : ', según la ubicación'}.` : 'No se conoce la zona sísmica, por lo que se usa la más exigente.'} No verifica cargas ni resistencia.`;
  $('rev').innerHTML = rv
    .map(
      ([e, x, f]) =>
        `<li class="${e ? '' : e === null ? 'sd' : 'no'}"><i>${e ? 'Cumple' : e === null ? 'Sin dato' : 'Revisar'}</i><div>${esc(x)}<small>${f}</small></div></li>`,
    )
    .join('');
  sumM = o.hay
    ? `Lista de materiales\nConcreto: ${V_(o.conT)}\nCemento: ${o.saco} bolsas de ${F(P.saco, 1)} kg\nArena: ${qf(o.are)}\nGrava: ${qf(o.gra)}\nBloques de ${m.B}×20×40 cm: ${F(o.blo)}\nMortero: ${V_(o.morT)}\nAcero: ${F(o.qq, 2)} quintales (${K_(o.kgk)})${bs.map(([s, b]) => `\n  #${s}: ${b.n} varillas de ${m.lc} m`).join('')}\nAgua: ${F(o.agua)} L${m.ex.map(x => `\n${x.n || 'Otro material'}: ${med(x.q, '')}`).join('')}\nDesperdicio: ${F(nv(m.des) || 0, 1)} %${o.any ? '\nCosto de materiales: ' + M(o.tot) : ''}`
    : '';
}

/* Tramo de pared a escala: hasta 6 m de largo, 1 bloque = 0.40 × 0.20 m */
function wall() {
  const s = $('wall'),
    H = Math.min(alto(), 6),
    L = Math.min(nv(S.m.L) || 0, 6);
  if (!H || !L) {
    s.innerHTML = '';
    s.removeAttribute('viewBox');
    return;
  }
  let g = '';
  const nh = Math.round(H / 0.2);
  for (let r = 0; r < nh; r++) {
    for (let x = r % 2 ? -0.2 : 0; x < L - 0.001; x += 0.4) {
      const a = Math.max(0, x),
        b = Math.min(L, x + 0.4);
      if (b - a > 0.02)
        g += `<rect x="${(a * 100 + 0.6).toFixed(1)}" y="${((nh - 1 - r) * 20 + 0.6).toFixed(1)}" width="${((b - a) * 100 - 1.2).toFixed(1)}" height="18.8" rx="1.5" fill="${(r * 7 + Math.round(x * 5) * 3) % 5 ? '#c9d5de' : '#b7c6d2'}"/>`;
    }
  }
  const h = nh * 20;
  s.setAttribute('viewBox', `-34 -4 ${L * 100 + 40} ${h + 34}`);
  s.style.maxHeight = '300px';
  s.setAttribute('aria-label', `Tramo de pared de ${L_(L)}`);
  s.innerHTML = `<rect width="${L * 100}" height="${h}" fill="#f6efe2"/>${g}<path d="M-10 0V${h}M-14 0h8M-14 ${h}h8M0 ${h + 10}H${L * 100}M0 ${h + 6}v8M${L * 100} ${h + 6}v8" stroke="#625e70" stroke-width="1.4" fill="none"/><text x="${L * 50}" y="${h + 27}" text-anchor="middle" font-size="17" fill="#33303d">${L_(L)}${(nv(S.m.L) || 0) > 6 ? ' (tramo de la pared)' : ''}</text><text transform="translate(-17 ${h / 2}) rotate(-90)" text-anchor="middle" font-size="17" fill="#33303d">${L_(H)}</text>`;
}

/* Valores propuestos en gris dentro de las casillas de Parámetros */
for (const k in P0) $('k' + k).placeholder = P0[k];
for (const i of ['mdc', 'mdb', 'mdm', 'mda']) $(i).placeholder = 'General';
$('mza').placeholder = $('mzg').placeholder = 2;
