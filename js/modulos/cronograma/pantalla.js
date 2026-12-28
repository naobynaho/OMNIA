/*
  CRONOGRAMA: pantalla
  Lista de actividades, resultados principales y tabla de tiempos y holguras.
*/

/* Crea las casillas de las actividades y de los costos */
function formC() {
  const pe = S.c.modo === 'pert',
    te = tec();
  qa('.metd').forEach(e => (e.hidden = !te && !pe));
  $('acs').innerHTML =
    S.c.r
      .map((r, i) => {
        const k = `c.r.${i}`;
        return `<div class="ac"><span class="cd" id="a${i}c">${r.c}</span><div><label for="a${i}n">Actividad</label><input type="text" id="a${i}n" data-k="${k}.n" maxlength="100"></div><button class="x" data-del="c.r.${i}" aria-label="Eliminar actividad ${r.c}" style="order:9">×</button><div class="pp"><label for="a${i}p">${te ? 'Predecesoras' : 'Va después de'}</label><input type="text" id="a${i}p" data-k="${k}.p" autocapitalize="characters" autocomplete="off"></div><div class="ds">${pe ? fld('Optimista', k + '.a', `a${i}a`) + fld('Probable', k + '.m', `a${i}m`) + fld('Pesimista', k + '.b', `a${i}b`) : fld(`Duración (${u1()[1]})`, k + '.m', `a${i}m`)}</div><div class="er" id="a${i}e" hidden style="order:10"></div></div>`;
      })
      .join('') || '<p>No hay actividades. Agregue la primera para construir el cronograma.</p>';
  $('pf').innerHTML =
    '<div class="hd"><span></span><span>Actividad</span><span>Costo (' +
    S.p.mo +
    ')</span></div>' +
    S.c.r
      .map(
        (r, i) =>
          `<div><b>${r.c}</b><span class="nm" id="p${i}n"></span><input type="number" inputmode="decimal" min="0" step="any" id="p${i}x" data-k="c.r.${i}.x" aria-label="Costo de la actividad ${r.c}"></div>`,
      )
      .join('') +
    '<div class="ft">Total</div><div class="ft">Acumulado</div>';
  $('dD').hidden = S.c.un !== 'd';
  $('uN').textContent =
    (S.c.un === 'd'
      ? 'Las duraciones se leen en días laborables. Los feriados no se descuentan. '
      : `Las duraciones se leen en ${u1()[1]} calendario. `) +
    (te
      ? 'Al cambiar la unidad, los números no se convierten. Escriba las predecesoras separadas por comas, por ejemplo: A, C.'
      : 'En "Va después de" escriba la letra de la actividad que debe terminar antes. Si son varias, sepárelas con comas: A, C.');
}

/* Actualiza el cronograma y lo que depende de él */
function drawC() {
  drawC0();
  drawP0();
  drawS();
}

/* Calcula y muestra el módulo */
function drawC0() {
  RB = null;
  const c = S.c,
    R = (RR = cpm(c.r, c.modo)),
    pe = c.modo === 'pert';
  c.r.forEach((r, i) => {
    const e = R.err[r.c];
    $(`a${i}e`).hidden = !e;
    $(`a${i}e`).textContent = e || '';
    $(`a${i}c`).classList.toggle('k', !!R.A?.[r.c].k);
    $(`p${i}n`).textContent = r.n;
  });
  const Q = (RQ = drawP(R));
  if (!R.A) {
    const m = R.vacio
      ? 'Agregue actividades en la primera pestaña.'
      : 'Hay datos por corregir en la pestaña Actividades.';
    for (const i of ['kD', 'kF']) $(i).textContent = '…';
    $('kR').textContent = R.vacio ? 'Sin actividades' : 'Revise las actividades';
    for (const i of ['net', 'gan', 'tab', 'pK']) $(i).innerHTML = `<p>${m}</p>`;
    for (const i of ['ps', 'cbar', 'ccur', 'gK']) $(i).innerHTML = '';
    sumC = '';
    como('cd');
    return;
  }
  comoC(R);
  const fin = fecha(R.D, 1),
    ps = R.paths.map(p => p.join(' → '));
  $('kD').textContent = uq(R.D);
  $('kF').textContent = fin ? fd(fin, 1) : 'Sin fecha';
  $('kR').innerHTML =
    ps.slice(0, 3).join('<br>') + (ps.length > 3 ? `<br><span class="sm">y ${ps.length - 3} rutas más</span>` : '');
  red(R);
  gantt(R);
  const B = drawB(R);
  $('tab').innerHTML =
    `<table><thead><tr><th>Código</th><th>Actividad</th><th>${pe ? 'Tiempo esperado' : 'Duración'} (${u1()[1]})</th>${pe ? '<th>Varianza</th>' : ''}<th>Inicio cercano</th><th>Terminación cercana</th><th>Inicio lejano</th><th>Terminación lejana</th><th>Holgura total</th><th>Holgura libre</th></tr></thead><tbody>${R.L.map(x => `<tr class="${x.k ? 'k' : ''}"><td><b>${x.c}</b></td><td>${esc(x.n)}</td><td>${x1(x.d)}</td>${pe ? `<td>${F(x.v, 3)}</td>` : ''}<td>${x1(x.IC)}</td><td>${x1(x.TC)}</td><td>${x1(x.IL)}</td><td>${x1(x.TL)}</td><td>${x.k ? '0' : x1(x.H)}</td><td>${x1(x.HL)}</td></tr>`).join('')}</tbody></table>`;
  sumC =
    `Cronograma ${pe ? 'PERT' : 'CPM'}\nDuración: ${uq(R.D)}${lab()}\nRuta crítica: ${ps.join(' | ')}${fin ? '\nFinalización: ' + fd(fin, 1) : ''}${B ? `\nPresupuesto: ${M(B)}` : ''}${Q ? `\n${Q.f} ${Q.p}` : ''}\n\nCódigo\tActividad\tPredecesoras\tDuración\tIC\tTC\tIL\tTL\tHolgura\tCosto\n` +
    R.L.map((x, i) =>
      [x.c, x.n, x.pr.join(', '), ...[x.d, x.IC, x.TC, x.IL, x.TL, x.H].map(x1), c.r[i].x || ''].join('\t'),
    ).join('\n');
}

/* Bloque "¿Cómo se obtuvo?" del cronograma */
function comoC(R) {
  const pe = S.c.modo === 'pert',
    r = R.paths[0] || [];
  como('cd', {
    p: [
      ...r.map(c => [`${c}. ${esc(R.A[c].n) || 'Sin nombre'}`, uq(R.A[c].d)]),
      ['Suma de la ruta crítica', uq(R.D)],
      fecha(R.D, 1) && ['Finalización', fd(fecha(R.D, 1), 1)],
    ],
    f: pe
      ? [
          'Tiempo esperado = (a + 4m + b) ÷ 6',
          'Varianza = ((b − a) ÷ 6)²',
          'Terminación cercana = inicio cercano + duración',
          'Holgura = inicio lejano − inicio cercano',
        ]
      : [
          'Terminación cercana = inicio cercano + duración',
          'Inicio cercano = la mayor terminación de sus predecesoras',
          'Holgura = inicio lejano − inicio cercano',
        ],
    d: [
      `${pl(R.L.length, 'actividad', 'actividades')}, con ${pe ? 'tres tiempos' : 'una duración'} cada una`,
      ini() && `Inicio: ${fd(ini(), 1)}`,
    ],
    s: [
      'Cada actividad empieza apenas terminan las anteriores.',
      'Hay trabajadores y materiales para hacer actividades al mismo tiempo.',
      S.c.un === 'd' && 'No se descuentan feriados ni días de lluvia.',
    ],
    u: `Tiempo en ${u1()[1]}${lab()}.`,
    r:
      'Método de la ruta crítica' +
      (pe ? ' y PERT, como en Hillier y Lieberman.' : ' (CPM), como en Hillier y Lieberman.'),
    a: 'La duración real cambia con el clima, los pagos y la entrega de materiales.',
  });
}
