/*
  CRONOGRAMA: Gantt, gasto en el tiempo, curva S y red
  Todos los gráficos son SVG o HTML creados aquí, sin bibliotecas.
*/

/* Diagrama de Gantt. También lo usa el resumen */
function gantt(R, id = 'gan', kid = 'gK') {
  const g = S.c.g,
    D = R.D || 1,
    w = $(id).clientWidth || 900,
    st = paso(D, w < 600 ? 4 : 9),
    pc = v => ((v / D) * 100).toFixed(3);
  const bar = (a, b, cl, row) =>
    `<i class="${cl} ${row}" style="left:${pc(a)}%;width:max(3px,${pc(b - a)}%)"></i><em class="${row}" style="right:calc(${(100 - pc(a)).toFixed(3)}% + 5px)">${x1(a)}</em><em class="${row}" style="left:calc(${pc(b)}% + 5px)">${x1(b)}</em>`;
  $(id).innerHTML =
    R.L.map(x => {
      const two = g === 'a' && !x.k;
      return `<div class="gr"><span><b>${x.c}.</b> ${esc(x.n)}<small>${g === 'l' ? span({ IC: x.IL, TC: x.TL }) : span(x)}${x.k ? '' : `, holgura ${x1(x.H)}`}</small></span><div class="tk ${two ? 'dos' : ''}"><div class="in" style="--s:${pc(st)}%">${two ? bar(x.IC, x.TC, '', 'b1') + bar(x.IL, x.TL, 'l', 'b2') : g === 'l' ? bar(x.IL, x.TL, x.k ? 'k' : 'l', '') : bar(x.IC, x.TC, x.k ? 'k' : '', '')}</div></div></div>`;
    }).join('') +
    `<div class="gr axr"><span></span><div class="ax"><div>${Array.from({ length: Math.floor(D / st + E) + 1 }, (_, i) => `<span style="left:${pc(i * st)}%">${x1(i * st)}</span>`).join('')}</div></div></div>`;
  $(kid).innerHTML =
    [
      ['#ffb394', 'Crítica'],
      ...(g !== 'l' ? [['#aecbf3', 'Inicio y terminación cercanos']] : []),
      ...(g !== 'c' ? [['#cfbdea', 'Inicio y terminación lejanos']] : []),
    ]
      .map(k => `<span><i style="background:${k[0]}"></i>${k[1]}</span>`)
      .join('') + `<span>Escala en ${u1()[1]}${lab()}</span>`;
}

/* Períodos disponibles para agrupar el gasto */
const grupos = () =>
  S.c.un === 'd'
    ? [['u', 'Día'], ['s', 'Semana'], ...(ini() ? [['m', 'Mes']] : [])]
    : S.c.un === 's'
      ? [['u', 'Semana'], ...(ini() ? [['m', 'Mes']] : [])]
      : [['u', 'Mes']];

/* Tramos [inicio, fin, período] que cubren el proyecto */
function tramos(D, g) {
  const n = Math.max(1, Math.ceil(D - E)),
    L = [],
    o = [],
    ad = (k, t, s) => {
      if (L.at(-1)?.k !== k) L.push({ k, t, s });
      return L.length - 1;
    };
  if (n > 3000) return null;
  if (g === 'u') {
    for (let i = 0; i < n; i++) o.push([i, i + 1, ad(i, `${cap(u1()[0])} ${i + 1}`, '')]);
    return { o, L };
  }
  if (S.c.un === 'd') {
    const h = habiles(n);
    for (let i = 0; i < n; i++) {
      const d = h?.[i];
      if (g === 'm')
        o.push([
          i,
          i + 1,
          ad(d.getFullYear() * 12 + d.getMonth(), cap(d.toLocaleDateString('es', { month: 'short' })), d.getFullYear()),
        ]);
      else {
        const k = h ? Math.floor(nDias(mas(h[0], -((h[0].getDay() + 6) % 7)), d) / 7) : Math.floor(i / S.c.dias);
        o.push([i, i + 1, ad(k, `Semana ${k + 1}`, d ? fd(d) : '')]);
      }
    }
    return { o, L };
  }
  const d0 = ini(),
    N = Math.ceil(D * 7 - E);
  for (let i = 0; i < N; i++) {
    const d = mas(d0, i);
    o.push([
      i / 7,
      (i + 1) / 7,
      ad(d.getFullYear() * 12 + d.getMonth(), cap(d.toLocaleDateString('es', { month: 'short' })), d.getFullYear()),
    ]);
  }
  return { o, L };
}

/* Reparte el costo de cada actividad en los períodos */
function reparto(R, tr, late) {
  const n = tr.L.length,
    f = R.L.map((x, i) => {
      const v = Array(n).fill(0),
        c = nv(S.c.r[i].x) || 0,
        a = late ? x.IL : x.IC,
        b = a + x.d;
      if (c)
        if (x.d < E) v[(tr.o.find(o => a < o[1] - E) || tr.o.at(-1))[2]] += c;
        else
          for (const o of tr.o) {
            const q = Math.min(b, o[1]) - Math.max(a, o[0]);
            if (q > 1e-9) v[o[2]] += (c * q) / x.d;
          }
      return v;
    }),
    t = Array.from({ length: n }, (_, j) => f.reduce((s, v) => s + v[j], 0));
  let s = 0;
  return { f, t, a: t.map(v => (s += v)) };
}

/* Calcula y muestra el gasto en el tiempo */
function drawB(R) {
  const op = grupos(),
    g = op.some(o => o[0] === S.c.pg) ? S.c.pg : 'u',
    sl = $('pg');
  sl.innerHTML = op.map(o => `<option value="${o[0]}">${o[1]}</option>`).join('');
  sl.value = g;
  const T0 = S.c.r.reduce((s, r) => s + (nv(r.x) || 0), 0),
    tr = tramos(R.D, g),
    ps = $('ps');
  if (!tr || tr.L.length > 250) {
    $('pK').innerHTML = `<div><span class="lb">Presupuesto total</span><div class="num">${M(T0)}</div></div>`;
    ps.style.gridTemplateColumns = '1fr';
    ps.innerHTML =
      '<p style="padding:14px">El proyecto tiene demasiados períodos para mostrarlos. Agrupe por un período mayor.</p>';
    $('cbar').innerHTML = $('ccur').innerHTML = '';
    return T0;
  }
  const c = reparto(R, tr, false),
    l = reparto(R, tr, true),
    v = S.c.pt === 'l' ? l : c,
    mx = Math.max(...v.t),
    pk = v.t.map((x, i) => (mx > 0 && x > mx - 0.005 ? i : -1)).filter(i => i >= 0),
    nm = op.find(o => o[0] === g)[1].toLowerCase(),
    tt = i => tr.L[i].t + (g === 'm' ? ' ' + tr.L[i].s : ''),
    fe = x => (x < 0.005 ? '' : F(x, x < 100 ? 2 : 0));
  const seg = pk.every((p, i) => !i || p === pk[i - 1] + 1);
  $('pK').innerHTML = [
    ['Presupuesto total', M(T0), ''],
    [
      'Mayor gasto por ' + nm,
      M(mx),
      !mx
        ? 'Ingrese los costos de las actividades'
        : pk.length === 1
          ? tt(pk[0])
          : seg
            ? `${tt(pk[0])} a ${tt(pk.at(-1)).toLowerCase()}`
            : `${pk.length} períodos, desde ${tt(pk[0]).toLowerCase()}`,
    ],
    ['Promedio por ' + nm, M(T0 / tr.L.length), pl(tr.L.length, 'período', 'períodos')],
  ]
    .map(k => `<div><span class="lb">${k[0]}</span><div class="num">${k[1]}</div><span class="sm">${k[2]}</span></div>`)
    .join('');
  ps.style.gridTemplateColumns = `repeat(${tr.L.length},minmax(96px,1fr))`;
  ps.innerHTML =
    tr.L.map(x => `<span class="hd">${x.t}${x.s ? `<small>${x.s}</small>` : ''}</span>`).join('') +
    v.f
      .map((f, i) => f.map(x => `<span class="${x > 0.005 ? (R.L[i].k ? 'k' : 'a') : ''}">${fe(x)}</span>`).join(''))
      .join('') +
    v.t.map((x, i) => `<span class="ft ${pk.includes(i) ? 'mx' : ''}">${F(x)}</span>`).join('') +
    v.a.map(x => `<span class="ft">${F(x)}</span>`).join('');
  RB = { L: tr.L, v, a: c.a, l: l.a, pk, nm, tt, mx, T0 };
  $('cbT').textContent = 'Gasto por ' + nm;
  barras(tr.L, v.t, pk);
  curva(tr.L, c.a, l.a, T0);
  return T0;
}

/* Monto corto: 1.5 M, 20 mil */
const kM = v => (v >= 1e6 ? F(v / 1e6, 2) + ' M' : v >= 1e3 ? F(v / 1e3, 1) + ' mil' : F(v));

/* Eje vertical */
function ejeY(mx, Y, W, x0) {
  const s = paso(mx, 4);
  let o = '';
  for (let v = 0; v <= mx * 1.0001; v += s)
    o += `<path d="M${x0} ${Y(v)}H${W - 8}" stroke="#dde5f0"/><text x="${x0 - 8}" y="${Y(v) + 5}" text-anchor="end">${kM(v)}</text>`;
  return o;
}

/* Eje horizontal */
const ejeX = (L, X, W, y) => {
  const n = Math.max(1, Math.ceil(L.length / Math.max(2, Math.floor(W / 90))));
  return L.map((l, i) => (i % n ? '' : `<text x="${X(i)}" y="${y}" text-anchor="middle">${l.t}</text>`)).join('');
};

/* Gráfico de gasto por período */
function barras(L, t, pk, id = 'cbar') {
  const v = $(id),
    W = v.clientWidth,
    H = 190,
    x0 = 66,
    mx = Math.max(...t);
  if (!W) return;
  if (!mx) {
    v.innerHTML = '<text x="0" y="24" font-size="17" fill="#566174">Ingrese los costos para ver el gráfico.</text>';
    v.removeAttribute('viewBox');
    return;
  }
  const w = (W - x0 - 8) / L.length,
    Y = y => H - 28 - (y / mx) * (H - 46),
    b = Math.min(90, w * 0.78);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  v.setAttribute('aria-label', 'Gasto por período');
  v.innerHTML = `<g font-size="15" fill="#2f3a4c">${ejeY(mx, Y, W, x0)}${t.map((y, i) => `<rect x="${(x0 + w * i + (w - b) / 2).toFixed(1)}" y="${Y(y).toFixed(1)}" width="${b.toFixed(1)}" height="${(H - 28 - Y(y)).toFixed(1)}" rx="${Math.min(5, b / 4)}" fill="${pk.includes(i) ? '#ffc861' : '#aecbf3'}"><title>${L[i].t}: ${M(y)}</title></rect>`).join('')}${ejeX(L, i => x0 + w * (i + 0.5), W - x0, H - 8)}</g>`;
}

/* Curva S con tiempos cercanos y lejanos */
function curva(L, a, l, T0, id = 'ccur') {
  const v = $(id),
    W = v.clientWidth,
    H = 240,
    x0 = 66;
  if (!W) return;
  if (!T0) {
    v.innerHTML = '';
    return;
  }
  const w = (W - x0 - 8) / L.length,
    Y = y => H - 28 - (y / T0) * (H - 62),
    pt = s => [0, ...s].map((y, i) => `${(x0 + w * i).toFixed(1)} ${Y(y).toFixed(1)}`);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  v.setAttribute('aria-label', 'Gasto acumulado con tiempos cercanos y lejanos');
  v.innerHTML = `<g font-size="15" fill="#2f3a4c">${ejeY(T0, Y, W, x0)}<path d="M${pt(a).join('L')}L${pt(l).reverse().join('L')}Z" fill="#e8eefa"/><path d="M${pt(l).join('L')}" fill="none" stroke="#a78bd0" stroke-width="3" stroke-linejoin="round"/><path d="M${pt(a).join('L')}" fill="none" stroke="#5f8fd0" stroke-width="3" stroke-linejoin="round"/>${ejeX(L, i => x0 + w * (i + 0.5), W - x0, H - 8)}<path d="M${x0} 12h22" stroke="#5f8fd0" stroke-width="3"/><text x="${x0 + 28}" y="17">Cercanos</text><path d="M${x0 + 112} 12h22" stroke="#a78bd0" stroke-width="3"/><text x="${x0 + 140}" y="17">Lejanos</text></g>`;
}

/* Red de actividades: capas por profundidad y nodos ficticios para que ninguna flecha cruce una caja */
function red(R) {
  /* capas por profundidad, nodos ficticios para que ninguna flecha cruce una caja */
  const mx = Math.max(...R.L.map(x => x.lv)) + 1,
    no = {},
    ly = Array.from({ length: mx + 1 }, () => []),
    ed = [];
  const nd = (id, l, h, x) => {
    no[id] = { id, l, h, x, i: [], o: [] };
    ly[l].push(no[id]);
  };
  nd('ini', 0, 26);
  R.L.forEach(x => nd(x.c, x.lv, 50, x));
  nd('fin', mx, 26);
  const E0 = [];
  R.L.forEach(x => {
    if (!x.pr.length) E0.push(['ini', x.c, x.k && x.IC < E]);
    x.su.forEach(s => E0.push([x.c, s, x.k && R.A[s].k && Math.abs(R.A[s].IC - x.TC) < E]));
    if (!x.su.length) E0.push([x.c, 'fin', x.k]);
  });
  E0.forEach(([a, b, k], j) => {
    let p = a;
    const pt = [a];
    for (let l = no[a].l + 1; l < no[b].l; l++) {
      const id = '_' + j + '_' + l;
      nd(id, l, 12);
      no[p].o.push(id);
      no[id].i.push(p);
      pt.push((p = id));
    }
    no[p].o.push(b);
    no[b].i.push(p);
    pt.push(b);
    ed.push({ pt, k });
  });
  ly.forEach(a => a.forEach((n, i) => (n.y = i * 110)));
  const pack = a => {
    const w = a.map(n => n.t);
    let s = 0;
    a.forEach((n, i) => {
      n.y = i ? Math.max(w[i], a[i - 1].y + a[i - 1].h + n.h + 12) : w[0];
    });
    a.forEach((n, i) => (s += w[i] - n.y));
    a.forEach(n => (n.y += s / a.length));
  };
  for (let it = 0; it < 24; it++) {
    const dn = it % 2 === 0,
      o = dn ? ly : [...ly].reverse();
    o.forEach(a => {
      a.forEach(n => {
        const z = dn ? n.i : n.o;
        n.t = z.length ? z.reduce((s, q) => s + no[q].y, 0) / z.length : n.y;
      });
      if (it < 16) a.sort((p, q) => p.t - q.t);
      pack(a);
    });
  }
  const W = 146,
    G = 22,
    X = l => (l === 0 ? 0 : l === mx ? 56 + G + (mx - 1) * (W + G) : 56 + G + (l - 1) * (W + G)),
    ys = Object.values(no),
    y0 = Math.min(...ys.map(n => n.y - n.h)) - 8,
    tw = X(mx) + 56,
    th = Math.max(...ys.map(n => n.y + n.h)) + 8 - y0,
    wd = n => (n.l === 0 || n.l === mx ? 56 : W);
  const wrap = s => {
    const o = [''];
    for (const w of String(s || '').split(/\s+/)) {
      const t = o.at(-1);
      if ((t + ' ' + w).trim().length <= 17) o[o.length - 1] = (t + ' ' + w).trim();
      else o.push(w);
    }
    let r = o.filter(Boolean).slice(0, 2);
    if (o.length > 2) r[1] = r[1].slice(0, 15) + '…';
    return r.map(x => (x.length > 18 ? x.slice(0, 17) + '…' : x));
  };
  const line = e => {
    let d = '';
    e.pt.forEach((id, i) => {
      const n = no[id],
        x = X(n.l),
        y = n.y - y0;
      if (!i) d = `M${x + wd(n)} ${y.toFixed(1)}`;
      else {
        const p = no[e.pt[i - 1]],
          a = X(p.l) + wd(p),
          b = x - (i === e.pt.length - 1 ? 7 : 0),
          m = (a + b) / 2;
        d += `C${m} ${(p.y - y0).toFixed(1)} ${m} ${y.toFixed(1)} ${b} ${y.toFixed(1)}`;
        if (i < e.pt.length - 1) d += `H${x + W}`;
      }
    });
    return `<path d="${d}" fill="none" stroke="${e.k ? '#d0633a' : '#8aa3bf'}" stroke-width="${e.k ? 3 : 1.8}" marker-end="url(#${e.k ? 'mk' : 'mn'})"/>`;
  };
  const mk = (i, c) =>
    `<marker id="${i}" viewBox="0 0 8 8" refX="1" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 8 4 0 8Z" fill="${c}"/></marker>`;
  const box = n => {
    const x = X(n.l),
      y = n.y - y0;
    if (!n.x)
      return n.id[0] === '_'
        ? ''
        : `<rect x="${x}" y="${y - 22}" width="56" height="44" rx="22" fill="#fff" stroke="#8aa3bf" stroke-width="1.6"/><text x="${x + 28}" y="${y + 5}" text-anchor="middle" font-size="16" font-weight="600">${n.id === 'ini' ? 'Inicio' : 'Fin'}</text>`;
    const a = n.x,
      c = a.k ? '#d0633a' : '#7f9cbf',
      l = wrap(a.n),
      t = (px, py, s, b) =>
        `<text x="${x + px}" y="${y + py}" text-anchor="middle" font-size="15" font-weight="${b ? 700 : 400}">${s}</text>`,
      z = W / 3;
    return `<rect x="${x}" y="${y - 50}" width="${W}" height="100" rx="12" fill="${a.k ? '#ffc3a8' : '#d5e6fb'}"/><path d="M${x} ${y - 26}H${x + W}V${y + 26}H${x}Z" fill="#fff"/><rect x="${x}" y="${y - 50}" width="${W}" height="100" rx="12" fill="none" stroke="${c}" stroke-width="${a.k ? 2.6 : 1.5}"/>${t(z / 2, -33, x1(a.IC))}${t(z * 1.5, -33, x1(a.d), 1)}${t(z * 2.5, -33, x1(a.TC))}${t(z / 2, 43, x1(a.IL))}${t(z * 1.5, 43, a.k ? '0' : x1(a.H), 1)}${t(z * 2.5, 43, x1(a.TL))}<text x="${x + W / 2}" y="${y - (l.length > 1 ? 10 : 4)}" text-anchor="middle" font-size="17" font-weight="700">${a.c}</text>${l.map((s, i) => `<text x="${x + W / 2}" y="${y + (l.length > 1 ? 6 : 14) + i * 14}" text-anchor="middle" font-size="15">${esc(s)}</text>`).join('')}`;
  };
  $('net').innerHTML =
    `<svg width="${tw}" height="${th.toFixed(0)}" viewBox="0 0 ${tw} ${th.toFixed(0)}" fill="#2f3a4c"><defs>${mk('mk', '#d0633a')}${mk('mn', '#8aa3bf')}</defs>${ed
      .sort((a, b) => a.k - b.k)
      .map(line)
      .join('')}${ys.map(box).join('')}</svg>`;
  const fit = S.fit ?? $('net').clientWidth / tw >= 0.78;
  $('net').classList.toggle('fit', fit);
  $('fit').hidden = tw <= $('net').clientWidth;
  $('fit').textContent = fit ? 'Ver en tamaño real' : 'Ajustar a la pantalla';
}
