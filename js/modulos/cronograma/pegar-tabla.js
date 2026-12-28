/*
  CRONOGRAMA: pegar tablas de Excel, Word y otros programas
  Lee lo que se pega, reconoce qué contiene cada columna, lo muestra para
  revisarlo y lo carga como actividades.
*/

/* Quita espacios de más */
const lim = s =>
  String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();

/* Texto limpio, sin tildes ni mayúsculas */
const sa = s =>
  lim(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/* Siguiente letra libre: A, B, C... */
const sig = u => {
  for (let i = 0; ; i++) {
    const c = (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
    if (!u.has(c)) return c;
  }
};

/* Actividad vacía con la siguiente letra */
const nueva = u => ({ c: sig(new Set(u)), n: '', p: '', a: '', m: '', b: '', x: '' });

/* Lee una tabla copiada como HTML (Excel, Word, Google Sheets) */
function leerHtml(h) {
  const t = [...new DOMParser().parseFromString(h, 'text/html').querySelectorAll('table')]
    .filter(t => !t.querySelector('table'))
    .sort((a, b) => b.rows.length - a.rows.length)[0];
  if (!t) return null;
  const g = [],
    R = [...t.rows].filter(r => !/display:\s*none/i.test(r.getAttribute('style') || ''));
  R.forEach((r, i) => {
    g[i] ??= [];
    let j = 0;
    for (const c of r.cells) {
      while (g[i][j] !== undefined) j++;
      c.querySelectorAll('br,p,div,li').forEach(e => e.after(' '));
      const v = lim(c.textContent),
        w = Math.min(c.colSpan, 80),
        n = Math.min(c.rowSpan || R.length, R.length - i);
      for (let a = 0; a < n; a++) for (let b = 0; b < w; b++) (g[i + a] ??= [])[j + b] = a ? '' : v;
      j += w;
    }
  });
  return g;
}

/* Separa texto por tabuladores, comas o punto y coma, y respeta las comillas */
function dsv(s, sep) {
  const g = [[]];
  let c = '',
    q = false;
  for (let i = 0; i < s.length; i++) {
    const k = s[i];
    if (q) {
      if (k !== '"') c += k;
      else if (s[i + 1] === '"') {
        c += k;
        i++;
      } else q = false;
    } else if (k === '"' && !c) q = true;
    else if (k === sep) {
      g.at(-1).push(c);
      c = '';
    } else if (k === '\n') {
      g.at(-1).push(c);
      c = '';
      g.push([]);
    } else c += k;
  }
  g.at(-1).push(c);
  return q ? s.split('\n').map(l => l.split(sep)) : g;
}

/* Lee una tabla copiada como texto, incluso de un PDF */
function leerTexto(s) {
  s = String(s || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n+$/, '');
  if (!s.trim()) return [];
  if (s.includes('\t')) return dsv(s, '\t');
  const L = s
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean),
    par = (g, n) => g.length > 1 && g[0].length >= n && g.every(x => x.length === g[0].length);
  if (L.length > 1 && L.filter(x => x.includes('|')).length >= L.length * 0.7)
    return L.filter(x => x.includes('|') && !/^[\s:|-]+$/.test(x)).map(x => x.replace(/^\||\|$/g, '').split('|'));
  for (const [sep, n] of [
    [';', 2],
    [',', 3],
  ]) {
    const g = dsv(L.join('\n'), sep);
    if (par(g, n)) return g;
  }
  const e = L.map(x => x.split(/\s{2,}/));
  if (par(e, 2)) return e;
  /* renglones copiados de un PDF: código, nombre, predecesoras y números */
  const re =
      /^([A-Z]{1,2}\d?|\d{1,3})[.)]?\s+(.+?)(?:\s+([A-Z]{1,2}\d?(?:\s*[,;y-]\s*[A-Z]{1,2}\d?)*|[-–—]+|[Nn]ingun[ao]))?((?:\s+\d[\d.,]*)+)$/,
    m = L.map(x => re.exec(x)),
    ok = m.filter(Boolean);
  if (ok.length > 1 && ok.length >= L.length * 0.7) {
    const a = m.findIndex(Boolean),
      b = m.findLastIndex(Boolean),
      w = Math.max(...ok.map(x => x[4].trim().split(/\s+/).length));
    return m
      .slice(a, b + 1)
      .map((x, i) => (x ? [x[1], x[2], x[3] || '', ...x[4].trim().split(/\s+/)] : ['', L[a + i], '']))
      .map(x => [...x, ...Array(Math.max(0, w + 3 - x.length)).fill('')]);
  }
  const c = L.map(x => /^([A-Za-z]{1,2}|\d{1,3})\s*[.):-]\s*(\S.*)$/.exec(x));
  if (L.length > 1 && c.every(Boolean)) return c.map(x => [x[1], x[2]]);
  return L.map(x => [x]);
}

/* Deja la tabla rectangular y quita las filas vacías del final; con "q" quita también las columnas vacías */
function cuadrar(g, q) {
  g = (g || []).map(r => Array.from(r, lim));
  while (g.length && !g.at(-1).some(Boolean)) g.pop();
  const w = Math.max(0, ...g.map(r => r.length)),
    k = [...Array(w).keys()].filter(j => !q || g.some(r => r[j]));
  return g.map(r => k.map(j => r[j] || ''));
}

/* Lee el portapapeles: primero como HTML y luego como texto */
const leer = d => {
  const h = d.getData('text/html'),
    t = h && /<table/i.test(h) ? leerHtml(h) : null;
  return cuadrar(t?.length ? t : leerTexto(d.getData('text/plain')));
};

/* ¿Parece un número, un tiempo o un monto? */
const esN = s =>
  /^(c\$|us\$|\$|nio)?\s*\d[\d.,]*(\s\d{3})*([.,]\d+)?\s*(dias?|semanas?|mes(es)?|sem|d|s|c\$)?\.?$/.test(sa(s));

/* Convierte "18,000", "18.000" o "2,5" en número */
function num(s, mil) {
  s = lim(s);
  if (
    !/\d/.test(s) ||
    /^\W*-\s*\d/.test(s) ||
    (/\d\s+\d/.test(s) && !/^\D*\d{1,3}(\s\d{3})+([.,]\d+)?\D*$/.test(s)) ||
    /\d\s*[-/]\s*\d/.test(s)
  )
    return '';
  let t = /^[.,]\d/.test(s) ? '0' + s : s.replace(/^\D+/, '');
  t = t.replace(/[^\d.,]/g, '').replace(/[.,]+$/, '');
  const c = t.lastIndexOf(','),
    p = t.lastIndexOf('.');
  if (c >= 0 && p >= 0) t = c > p ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (c >= 0) t = /^\d{1,3}(,\d{3})+$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  else if (p >= 0 && /^\d{1,3}(\.\d{3})+$/.test(t) && (mil || t.split('.').length > 2)) t = t.replace(/\./g, '');
  return isFinite(t) && t !== '' ? String(+t) : '';
}

/* Columnas que se pueden cargar */
const CP = {
  c: 'Código',
  n: 'Actividad',
  p: 'Predecesoras',
  d: 'Duración',
  a: 'Optimista',
  m: 'Más probable',
  b: 'Pesimista',
  x: 'Costo',
};

/* Palabras que identifican cada encabezado */
const TIT = [
  ['p', /predec|preced|anteced|antecesor|depend|inmediat|previa|requisit|^(pred|prec|ant)$/],
  [
    '',
    /varian|desvi|holgura|\binicio|termina|finaliz|\bfin\b|comienzo|sucesor|siguiente|posterior|critic|acelerad|ruptura|quiebre|crash|nodo|^(ic|tc|il|tl|ei|es|ef|li|ls|lf|ht|hl|h|s|v|z)$/,
  ],
  ['x', /cost|presupuest|monto|precio|valor|importe|c\$|inversion/],
  ['a', /optimis|^(a|to|o|ta)$|\((a|to)\)/],
  ['b', /pesimis|^(b|tp|p|tb)$|\((b|tp)\)/],
  ['m', /probable|modal|normal|^(m|tm|tn|mp)$|\((m|tm)\)/],
  ['d', /durac|duration|esperad|tiempo|plazo|^(d|t|te|dur|dias?|semanas?|mes(es)?)$/],
  ['c', /^(cod|clave|id|item|no|n°|nº|num|numero|#|letra|edt|wbs|code|act)(\b|$)|codigo|identific/],
  ['n', /descrip|nombre|tarea|actividad|concepto|partida|rubro|activity|task|trabajo/],
];

/* Reconoce un encabezado */
const titu = s => {
  const t = sa(s).replace(/[.:]+$/, '');
  return t ? TIT.find(x => x[1].test(t))?.[0] : undefined;
};

/* Limpia un código */
const cN = s =>
  lim(s)
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[.):-]+$/, '')
    .replace(/[^\p{L}\p{N}._-]/gu, '');

/* ¿Parece un código? */
const esC = s => /^(\p{L}{1,2}\d{0,2}|\d{1,3}(\.\d{1,2})*)$/u.test(cN(s)) && cN(s).length <= 5;

/* Filas de total, que no se cargan */
const TOT = /^(sub)?total(es)?( general| del proyecto)?:?$/i;

/* Formas de escribir "ninguna" */
const NAD = /^([-–—_.*·/\s]+|0|x|ningun[ao]s?|no (tiene|hay|aplica).*|n\/?a|nada|inicio|none|sin .*)$/i;

/* Convierte el texto de una celda en códigos existentes */
function pred(s, cod, nom) {
  const t = lim(s),
    o = [],
    mal = [];
  if (!t || (NAD.test(t) && !cod.has(cN(t)))) return { p: '', mal };
  const uno = k => {
      if (nom?.has(sa(k))) return [nom.get(sa(k))];
      if (/\S[\s,;&+/]+\S/.test(k)) return null;
      const n = cN(k);
      if (cod.has(n)) return [cod.get(n)];
      if (/^\d+(\.0+)?$/.test(n)) {
        const q = [...cod.keys()].find(z => /^\d+$/.test(z) && +z === +n);
        if (q) return [cod.get(q)];
      }
      const f = /^(.+?)(FC|FS)$/.exec(n);
      return f && cod.has(f[1]) ? [cod.get(f[1])] : null;
    },
    varios = a => {
      const q = a.map(uno);
      return a.length && q.every(Boolean) ? q.flat() : null;
    };
  const w = uno(t);
  if (w) o.push(...w);
  else
    for (const k of t
      .split(/[,;&+/]+|\s(?:y|e|and)\s/)
      .map(lim)
      .filter(Boolean)) {
      const q =
        uno(k) ||
        (/\s/.test(k)
          ? k
              .split(' ')
              .filter(z => !/^y$/i.test(z) || cod.has('Y'))
              .flatMap(z => uno(z) || (NAD.test(z) ? [] : [cN(z) || '?']))
          : null) ||
        varios(k.split(/[-–—.]/)) ||
        varios([...cN(k)]);
      q ? o.push(...q) : NAD.test(k) || o.push(cN(k) || '?');
    }
  const ex = new Set(cod.values()),
    p = [...new Set(o)];
  return { p: p.join(', '), mal: p.filter(z => !ex.has(z)) };
}

/* Reconoce encabezados y el contenido de cada columna */
function analizar(g) {
  const w = g[0]?.length || 0;
  let h = 0,
    hay = false;
  for (; h < Math.min(5, g.length - 1); h++) {
    const f = g[h].filter(Boolean);
    if (!f.length) continue;
    if (g[h].slice(1).some(esN) || (w === 1 && esN(f[0]))) break;
    const k = f.map(titu),
      si = k.filter(x => x !== undefined).length;
    if (
      w > 1 &&
      new Set(f).size === 1 &&
      f[0] !== '' &&
      (f.length > 1 || !esC(f[0])) &&
      !hay &&
      (si !== f.length || f.length > 1 || g[h + 1].filter(Boolean).length > 1)
    ) {
      continue;
    }
    if (w === 1) {
      if (
        /^(codigos?|actividad(es)?|descripcion( de la actividad)?|nombre|tareas?|predecesoras?|precedentes?|antecesoras?|duracion|tiempo( \w+)?|optimista|(mas )?probable|pesimista|costos?|presupuesto)( \(.*\))?$/.test(
          sa(f[0]),
        )
      )
        ((h = 1), (hay = true));
      break;
    }
    const cod = esC(f[0]) && /^(A|1|A1|01)$/i.test(cN(f[0]));
    if (cod && si < f.length && new Set(k.filter((x, i) => x && f[i].length > 2)).size < 2) break;
    if (
      hay
        ? si >= f.length * 0.6 || f.every(x => /^\(?(dias|semanas|meses|c\$)\)?$/.test(sa(x)))
        : new Set(k.filter(x => x !== undefined)).size > 1 && f.some((x, i) => k[i] !== undefined && x.length > 2)
    )
      hay = true;
    else break;
  }
  if (!hay && h) {
    let q = 0;
    while (q < h && new Set(g[q].filter(Boolean)).size <= 1) q++;
    h = q;
  }
  const B = g.slice(h).filter(r => !TOT.test(r.find(Boolean) || '')),
    H = g.slice(0, h),
    col = j => B.map(r => r[j]),
    st = [...Array(w).keys()].map(j => {
      const v = col(j),
        z = v.filter(Boolean),
        n = z.map(cN);
      return {
        j,
        z,
        num: z.length ? z.filter(esN).length / z.length : 0,
        cod: z.length >= B.length * 0.8 && z.every(esC) && new Set(n).size === n.length,
        lg: z.reduce((s, x) => s + x.length, 0) / (z.length || 1),
      };
    });
  const M = Array(w).fill(undefined),
    of = c => M.indexOf(c);
  if (hay)
    st.forEach(({ j }) => {
      for (let i = h - 1; i >= 0; i--) {
        const t = titu(H[i][j]);
        if (t !== undefined) {
          M[j] = t;
          break;
        }
      }
    });
  const tok = j =>
      j < 0
        ? []
        : col(j).flatMap(x =>
            NAD.test(x)
              ? []
              : x
                  .split(/[\s,;/&+-]+/)
                  .map(cN)
                  .filter(Boolean),
          ),
    pun = j => {
      const s = new Set(st[j].z.map(cN)),
        t = tok(of('p'));
      return t.length ? t.filter(x => s.has(x)).length / t.length : 0;
    };
  /* código: entre las columnas que parecen códigos, la que usan las predecesoras */
  const can = st
    .filter(
      x =>
        x.cod &&
        (hay
          ? M[x.j] === 'c' || M[x.j] === 'n' || (M[x.j] === undefined && x.num < 1)
          : x.num < 0.5 || (x.j === 0 && w > 1 && st.slice(1).some(y => y.num < 0.5 && y.z.length))),
    )
    .sort((a, b) => (hay ? pun(b.j) - pun(a.j) || (M[b.j] === 'c') - (M[a.j] === 'c') || a.j - b.j : a.j - b.j));
  if (can.length && w > 1) {
    M.forEach((x, j) => {
      if (x === 'c') M[j] = '';
    });
    M[can[0].j] = 'c';
  }
  const lib = () => st.filter(x => M[x.j] === undefined || (hay && M[x.j] === 'n'));
  if (!hay && of('c') >= 0 && w > 1) {
    const s = new Set(col(of('c')).map(cN)),
      m = new Map([...s].map(x => [x, x]));
    const q = st.find(
      x =>
        M[x.j] === undefined &&
        (!B[0][x.j] || NAD.test(B[0][x.j])) &&
        x.z.some(v => !NAD.test(v)) &&
        x.z.filter(v => !pred(v, m).mal.length).length >= x.z.length * 0.8,
    );
    if (q) M[q.j] = 'p';
  }
  const n = lib()
    .filter(x => x.num < 0.5 && x.z.length)
    .sort((a, b) => b.lg - a.lg)[0];
  M.forEach((x, j) => {
    if (x === 'n') M[j] = '';
  });
  if (n) M[n.j] = 'n';
  if (!hay) {
    const q = st.filter(x => M[x.j] === undefined && x.num >= 0.6),
      v = (j, r) => +num(r[j]),
      md = x => {
        const a = x.z.map(y => +num(y)).sort((a, b) => a - b);
        return a[a.length >> 1] || 0;
      };
    let e = q;
    if (
      q.length >= 3 &&
      B.filter(r => v(q[0].j, r) <= v(q[1].j, r) && v(q[1].j, r) <= v(q[2].j, r)).length >= B.length * 0.8
    ) {
      ['a', 'm', 'b'].forEach((c, i) => (M[q[i].j] = c));
      e = q.slice(3).filter(x => md(x) > 3 * md(q[2]));
      if (e[0]) M[e[0].j] = 'x';
    } else if (q.length) {
      M[q[0].j] = 'd';
      if (q[1]) M[q[1].j] = 'x';
    }
  }
  const vis = new Set();
  M.forEach((x, j) => {
    if ((x && vis.has(x)) || x === undefined) M[j] = '';
    else vis.add(x);
  });
  if (of('m') >= 0 && of('a') < 0 && of('b') < 0) {
    if (of('d') < 0) M[of('m')] = 'd';
    else M[of('m')] = '';
  }
  if (['a', 'm', 'b'].every(c => of(c) >= 0) && of('d') >= 0) M[of('d')] = '';
  const tx = sa(
      H.flat().join(' ') +
        ' ' +
        st
          .filter(x => 'damb'.includes(M[x.j] || '-'))
          .map(x => x.z[0])
          .join(' '),
    ),
    un = /\bsemana|\bsem\b/.test(tx) ? 's' : /\bdias?\b/.test(tx) ? 'd' : /\bmes(es)?\b/.test(tx) ? 'm' : null;
  return {
    B,
    ti: hay ? [] : H.map(r => r.find(Boolean)).filter(Boolean),
    H: [...Array(w).keys()].map(j => [...new Set(H.map(r => r[j]).filter(Boolean))].join(' ')),
    M,
    h,
    hay,
    un,
  };
}

/* Arma las actividades según las columnas elegidas; "ex" son los códigos ya usados */
function armar({ B, M, ti = [] }, ex = []) {
  const j = c => M.indexOf(c),
    v = (r, c) => (j(c) < 0 ? '' : r[j(c)]),
    av = [],
    T3 = ['a', 'm', 'b'].some(c => j(c) >= 0),
    mal = new Set(),
    idx = [];
  const R = B.filter((r, i) => {
    const f = r.find(Boolean);
    const ok =
      f &&
      !TOT.test(f) &&
      M.some((c, k) => c && r[k]) &&
      ((j('c') < 0 && j('n') < 0) || v(r, 'c') || v(r, 'n') || v(r, 'p'));
    if (ok) idx.push(i);
    return ok;
  }).slice(0, 300);
  const o = R.map(r => cN(v(r, 'c'))),
    pn = R.map(r => v(r, 'p')).filter(x => x && !NAD.test(x)),
    sin = o.every(x => !x),
    uso = new Set(ex),
    cod = new Map(),
    dup = [];
  const largo = o.some(x => x.length > 4),
    choca = o.some(x => x && uso.has(x)),
    letras = largo || choca;
  const res = new Set([...ex, ...(letras ? [] : o)]);
  const F0 = R.map((r, i) => {
    let c = o[i];
    if (sin && !letras && pn.length && pn.every(x => /^[\d\s,;.]+$/.test(x)) && !ex.length) c = String(i + 1);
    else if (!c || letras || uso.has(c)) {
      if (c && !letras) dup.push(c);
      c = sig(res);
      res.add(c);
    }
    uso.add(c);
    const k = o[i] || c;
    if (!cod.has(k)) cod.set(k, c);
    return c;
  });
  const nom = new Map();
  R.forEach((r, i) => {
    for (const n of [sa(v(r, 'n')), /\s/.test(v(r, 'c')) ? sa(v(r, 'c')) : ''])
      if (n && !nom.has(n) && !cod.has(cN(n))) nom.set(n, F0[i]);
  });
  const mil =
    j('x') >= 0 &&
    (z => z.length && z.every(x => /^\D*\d{1,3}(\.\d{3})+\D*$/.test(x)))(
      R.map(r => v(r, 'x')).filter(x => /\.\d/.test(x)),
    );
  const N = (r, c, i, m) => {
    const t = v(r, c),
      q = num(t, m);
    if (t && !q && !NAD.test(t)) mal.add(idx[i] + ',' + j(c));
    return q;
  };
  const rows = R.map((r, i) => {
    const p = pred(v(r, 'p'), cod, nom);
    if (p.mal.length) mal.add(idx[i] + ',' + j('p'));
    return {
      c: F0[i],
      n: v(r, 'n').slice(0, 100),
      p: p.p,
      a: T3 ? N(r, 'a', i) : '',
      m: N(r, T3 ? 'm' : 'd', i),
      b: T3 ? N(r, 'b', i) : '',
      x: N(r, 'x', i, mil),
    };
  });
  if (ti.length) av.push(`No se cargó esta fila, porque parece un título: ${ti.join(', ')}.`);
  if (letras)
    av.push(
      largo
        ? 'Los códigos se cambiaron por letras, porque eran muy largos.'
        : 'Los códigos se cambiaron por letras, porque ya estaban en uso.',
    );
  if (dup.length)
    av.push(`Hay códigos repetidos (${[...new Set(dup)].join(', ')}). A la segunda actividad se le asignó otro.`);
  return {
    rows,
    av,
    mal,
    idx,
    modo: T3 ? 'pert' : j('d') >= 0 ? 'cpm' : null,
    sinT: !T3 && j('d') < 0,
    sinP: j('p') < 0,
  };
}

/* Tabla que se está revisando */
let PG = null;

/* Cambia de paso en la ventana */
const pgPaso = n => {
  $('pg1').hidden = n === 2;
  $('pg2').hidden = n === 1;
  $('pgB').hidden = n === 1;
  $('pgS').disabled = false;
  if (n === 1) $('pgS').textContent = 'Continuar';
};

/* Abre la ventana */
function pgAbrir(g) {
  PG = null;
  $('pgT').value = '';
  $('pgE').textContent = '';
  $('pgX').innerHTML ||= tb(
    ['Código', 'Actividad', 'Predecesoras', 'Optimista', 'Más probable', 'Pesimista', 'Costo'],
    [
      ['A', 'Excavación', '', '2', '3', '4', '18,000'],
      ['B', 'Cimientos', 'A', '4', '5', '8', '95,000'],
      ['C', 'Instalaciones', 'A, B', '3', '4', '6', '35,000'],
    ],
    3,
  );
  $('pgr-1').checked = true;
  if (g) pgUsar(g);
  else pgPaso(1);
  if (!$('pgd').open) $('pgd').showModal();
  if (!g) $('pgT').focus();
  $('pgd').scrollTop = 0;
}

/* Analiza la tabla pegada */
function pgUsar(g) {
  g = cuadrar(g, 1);
  const a = g.length && analizar(g);
  if (!a || !a.B.length || !armar(a).rows.length) {
    $('pgE').textContent = 'No se reconoció ninguna actividad. Copie las celdas de la tabla y péguelas de nuevo.';
    return;
  }
  PG = a;
  $('pgU').value = a.un || S.c.un;
  pgPaso(2);
  pgVer();
  $('pgS').focus({ preventScroll: true });
  $('pgd').scrollTop = 0;
}

/* Muestra la revisión */
function pgVer() {
  const a = PG,
    rep = $('pgr-1').checked,
    hay = S.c.r.length > 0 && !esEj('c');
  $('pgR').hidden = !hay;
  const ex = hay && !rep ? S.c.r : [],
    o = (PG.o = armar(
      a,
      ex.map(r => r.c),
    )),
    modo = ex.length ? S.c.modo : o.modo || S.c.modo,
    n = o.rows.length;
  PG.ex = ex;
  PG.modo = modo;
  const V = $('pgV'),
    sx = V.scrollLeft,
    sy = V.scrollTop;
  $('pgN').textContent = n
    ? `Se ${n === 1 ? 'encontró' : 'encontraron'} ${pl(n, 'actividad', 'actividades')}`
    : 'No hay actividades por cargar';
  $('pgM').textContent =
    `Revise que cada columna corresponda y cámbiela si hace falta.${o.sinT ? '' : ` Se utilizará ${modo === 'pert' ? 'PERT' : 'CPM'}.`}`;
  V.innerHTML = `<table><thead><tr>${a.M.map(
    (c, j) =>
      `<th class="${c ? '' : 'no'}"><select data-col="${j}" aria-label="Contenido de la columna ${j + 1}"><option value="">No usar</option>${Object.entries(
        CP,
      )
        .map(([k, t]) => `<option value="${k}"${k === c ? ' selected' : ''}>${t}</option>`)
        .join(
          '',
        )}</select>${a.hay ? `<div class="sm mut" style="padding:3px 2px 0">${esc(a.H[j]) || '&nbsp;'}</div>` : ''}</th>`,
  ).join('')}</tr></thead><tbody>${o.idx
    .slice(0, n)
    .map(
      i =>
        `<tr>${a.B[i].map((x, j) => `<td class="${a.M[j] ? (o.mal.has(i + ',' + j) ? 'mal' : '') : 'no'}" title="${esc(x)}">${esc(x)}</td>`).join('')}</tr>`,
    )
    .join('')}</tbody></table>`;
  V.scrollLeft = sx;
  V.scrollTop = sy;
  const av = [...o.av],
    E1 = n ? cpm([...ex, ...o.rows], modo).err : {},
    k = Object.keys(E1);
  if (o.sinT) av.push('La tabla no tiene tiempos. Podrá escribirlos después.');
  else k.slice(0, 6).forEach(c => av.push(`Actividad ${c}: ${E1[c][0].toLowerCase() + E1[c].slice(1)}`));
  if (!o.sinT && k.length > 6) av.push(`Hay ${k.length - 6} actividades más por corregir.`);
  if (o.sinP && n > 1)
    av.push('No se indicó la columna de predecesoras. Todas las actividades comenzarían al mismo tiempo.');
  if (a.B.length > 300) av.push('Solo se cargarán las primeras 300 actividades.');
  $('pgA').hidden = !av.length;
  $('pgA').innerHTML = av.length > 1 ? `<ul>${av.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : esc(av[0] || '');
  $('pgS').disabled = !n;
  $('pgS').textContent = `${ex.length ? 'Agregar' : 'Cargar'} ${pl(n, 'actividad', 'actividades')}`;
}

/* Botones de la ventana */
function pgClic(x) {
  if (x === '0') pgAbrir();
  else if (x === 'x') $('pgd').close();
  else if (x === '-') pgAbrir();
  else if (!PG) pgUsar(cuadrar(leerTexto($('pgT').value)));
  else {
    const { o, ex, modo } = PG,
      n = o.rows.length,
      un = $('pgU').value;
    $('pgd').close();
    cambiar(n === 1 ? 'Se cargó 1 actividad.' : `Se cargaron ${F(n)} actividades.`, () => {
      Object.assign(S.c, { r: [...ex, ...o.rows], modo, un });
      S.sub.c = 'actividades';
    });
    PG = null;
  }
}

/* Cambio de columna o de opción dentro de la ventana */
$('pgd').addEventListener('change', e => {
  const j = e.target.dataset.col;
  if (!PG) return;
  if (j !== undefined) {
    const v = e.target.value;
    PG.M = PG.M.map((c, i) => (i === +j ? v : c === v ? '' : c));
    pgVer();
    document.querySelector(`#pgV [data-col="${j}"]`)?.focus();
  } else if (e.target.name === 'pgr') pgVer();
});

/* Pegar en la ventana, en una casilla o en cualquier parte del cronograma */
document.addEventListener('paste', e => {
  const t = e.target,
    d = e.clipboardData;
  if (!d || (document.body.dataset.tab !== 'cronograma' && t.id !== 'pgT')) return;
  if (t.id === 'pgT') {
    const g = leer(d);
    if (g.length) {
      e.preventDefault();
      $('pgE').textContent = '';
      pgUsar(g);
      if (!PG) t.value = d.getData('text/plain');
    }
    return;
  }
  if (document.querySelector('dialog[open]')) return;
  const m = /^c\.r\.(\d+)\.([npambx])$/.exec(t.dataset?.k || '');
  if (!m && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  const g = leer(d);
  if (!g.length || (g.length < 2 && g[0].length < 2)) return;
  if (!m) {
    if (g[0].length > 1) {
      e.preventDefault();
      pgAbrir(g);
    }
    return;
  }
  e.preventDefault();
  const a = analizar(cuadrar(g, 1)),
    w = g[0].length,
    pe = S.c.modo === 'pert',
    Fs = pe ? ['n', 'p', 'a', 'm', 'b', 'x'] : ['n', 'p', 'm', 'x'],
    j0 = Fs.indexOf(m[2]),
    i0 = +m[1];
  if (w > 1 && (a.M.includes('n') || a.M.includes('c') || j0 + w > Fs.length)) return pgAbrir(g);
  let B = g.slice(a.hay ? a.h : 0).filter(r => !TOT.test(r.find(Boolean) || ''));
  if (m[2] === 'x') B = B.slice(0, S.c.r.length - i0);
  const n = B.reduce((s, r) => s + r.filter(Boolean).length, 0);
  cambiar(n === 1 ? 'Se pegó 1 dato.' : `Se pegaron ${F(n)} datos.`, () => {
    while (S.c.r.length < Math.min(300, i0 + B.length)) S.c.r.push(nueva(S.c.r.map(r => r.c)));
    const cod = new Map(S.c.r.map(r => [r.c, r.c]));
    if (Fs.slice(j0, j0 + w).includes('n'))
      B.forEach((r, i) => S.c.r[i0 + i] && (S.c.r[i0 + i].n = r[Fs.indexOf('n') - j0].slice(0, 100)));
    const nom = new Map(S.c.r.filter(r => r.n).map(r => [sa(r.n), r.c]));
    B.forEach((r, i) => {
      const q = S.c.r[i0 + i];
      if (q)
        r.forEach((v, k) => {
          const f = Fs[j0 + k];
          if (f === 'p') q.p = pred(v, cod, nom).p;
          else if (f !== 'n') q[f] = num(v);
        });
    });
  });
  $(t.id)?.focus();
});
