/*
  APLICACIÓN: une todos los módulos
  Navegación, pestañas, avisos, botones y arranque. Debe cargarse al final.

  Qué pasa cuando alguien escribe en una casilla:
    1. La casilla tiene data-k="m.L": la ruta del dato en el estado S.
    2. El evento "input" guarda el valor en S y en el navegador.
    3. draw() vuelve a calcular y mostrar todos los módulos.
*/

/* Opciones de sistema constructivo de la ficha */
$('sis').innerHTML = SIS.map(
  k =>
    `<label class="op"><input type="radio" name="ps" id="ps-${k}" data-k="p.s" value="${k}"><span>${T[k].n}<small>${T[k].s}</small></span></label>`,
).join('');

/* Pone un valor en una casilla */
const poner = (e, v) => {
  if (e.type === 'radio') e.checked = e.value === v;
  else if (e.type === 'checkbox') e.checked = !!v;
  else e.value = e.dataset.u ? deBase(v, e.dataset.u) : (v ?? '');
};

/* Pasa todos los datos del estado a las casillas */
const sync = () => qa('[data-k]').forEach(e => poner(e, get(e.dataset.k)));

/* Actualiza las otras casillas que muestran el mismo dato */
const eco = (k, t) => qa(`[data-k="${k}"]`).forEach(e => e === t || poner(e, get(k)));

/* Vuelve a calcular y mostrar todo */
const draw = () => {
  document.body.dataset.modo = S.modo;
  drawM();
  drawW();
  drawC0();
  drawP0();
  drawS();
  drawH();
  validar();
};

/* Crea de nuevo los formularios y muestra todo */
const all = () => {
  formM();
  formC();
  sync();
  document.body.dataset.modo = S.modo;
  qa('.adv').forEach(e => (e.open = e.id === 'fR' ? e.open : tec()));
  subs();
  draw();
};

/* Muestra la pestaña interna activa de cada módulo */
function subs() {
  for (const g in S.sub) {
    const st = document.querySelector(`[data-st="${g}"]`);
    if (!st) continue;
    st.setAttribute('role', 'tablist');
    const bt = qa('button', st),
      vi = bt.filter(b => tec() || !b.classList.contains('tec')),
      ac = vi.some(b => b.dataset.v === S.sub[g]) ? S.sub[g] : vi[0].dataset.v;
    bt.forEach(b => {
      const on = b.dataset.v === ac;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      const p = document.querySelector(`[data-sp="${g}.${b.dataset.v}"]`);
      p.hidden = !on;
      p.setAttribute('role', 'tabpanel');
    });
  }
}

/* Páginas de la aplicación */
const PGS = ['inicio', 'proyecto', 'materiales', 'residuos', 'cronograma', 'resumen', 'guardados', 'ayuda'];

/* Cambia de página según la dirección: #materiales */
function nav() {
  let h = location.hash.slice(1);
  if (h === 'referencias') {
    h = 'ayuda';
    S.sub.a = 'referencias';
    subs();
  }
  const t = PGS.includes(h) ? h : 'inicio',
    c = document.body.dataset.tab;
  document.body.dataset.tab = t;
  qa('.pg').forEach(p => (p.hidden = p.id !== 'p-' + t));
  qa('.tabs a,.fila>a').forEach(a => {
    if (a.hash === '#' + t) {
      a.setAttribute('aria-current', 'page');
      const n = a.parentNode;
      if (n.classList.contains('tabs')) n.scrollLeft = a.offsetLeft - n.offsetLeft - 60;
    } else a.removeAttribute('aria-current');
  });
  if (c !== t) {
    scrollTo(0, 0);
    if (t === 'residuos') $('fR').open = !areaN() && !nv(S.p.ad);
  }
  draw();
}

/* Temporizador del aviso */
let tm;

/* Aviso inferior; con u muestra "Deshacer" */
const toast = (m, u) => {
  const t = $('toast');
  t.hidden = false;
  t.firstElementChild.textContent = m;
  t.lastElementChild.hidden = !u;
  undo = u || null;
  clearTimeout(tm);
  tm = setTimeout(
    () => {
      t.hidden = true;
      undo = null;
    },
    u ? 9000 : 3500,
  );
};

/* Hace un cambio grande y permite deshacerlo */
const cambiar = (m, f) => {
  const a = { S: copy(S), H: [...H] };
  f();
  save();
  saveH();
  all();
  toast(m, a);
};

/* Va a una página */
const ir = h => {
  if (location.hash === '#' + h) nav();
  else location.hash = h;
};

/* Empieza un proyecto nuevo según lo que se necesita */
function nuevo(q) {
  const ej = ejTodo(),
    algo = !ej && (S.p.n || areaN() || S.m.L || S.m.els.length || S.c.r.length);
  cambiar(algo ? 'Proyecto nuevo. El anterior quedó en Guardados.' : 'Proyecto nuevo.', () => {
    if (algo) guardar();
    S = vacio();
    if (q === 'pared') S.sub.m = 'paredes';
    if (q === 'concreto') {
      S.sub.m = 'concreto';
      S.m.els = [{ t: 'piso', m: EL.piso.m, d: ['', '', ''], q: '1' }];
    }
    if (q === 'escombros') S.p.t = 'demolicion';
    if (q === 'tiempo') S.c.r = [nueva([])];
  });
  ir({ obra: 'proyecto', pared: 'materiales', concreto: 'materiales', escombros: 'residuos', tiempo: 'cronograma' }[q]);
  const f = { obra: 'pn', pared: 'wL', concreto: 'e0d0', escombros: 'ra', tiempo: 'a0n' }[q];
  setTimeout(() => $(f)?.focus({ preventScroll: q !== 'tiempo' }), 60);
}

/* Cambia entre modo sencillo y técnico */
const setModo = v => {
  S.modo = v;
  save();
  all();
  toast(
    v === 'tecnico'
      ? 'Modo técnico: ahora ve coeficientes, fórmulas y desglose.'
      : 'Modo sencillo: solo lo esencial. Sus datos siguen igual.',
  );
};

/* Escribir en cualquier casilla */
document.addEventListener('input', e => {
  const t = e.target,
    k = t.dataset.k;
  if (t.id === 'gq') return glos();
  if (t.id === 'cA' || t.id === 'cB') {
    t.id === 'cA' ? (cA = t.value) : (cB = t.value);
    return drawH();
  }
  if (!k) return;
  if (k === 'modo') return setModo(t.value);
  set(k, t.type === 'checkbox' ? (t.checked ? '1' : '') : t.dataset.u ? aBase(t.value, t.dataset.u) : t.value);
  eco(k, t);
  if (k.startsWith('u.') || k === 'p.mo') {
    formM();
    formC();
    sync();
  } else if (t.dataset.r === 'el') {
    const x = S.m.els[k.split('.')[2]],
      d = EL[t.value];
    x.m = d.m;
    x.d = [...d.v];
    formM();
    sync();
    $(t.id)?.focus();
  } else if (t.dataset.r) {
    formC();
    sync();
    $(t.id)?.focus();
  }
  if (k === 'c.un') toast('Los números no se convierten: ahora se leen en ' + u1()[1] + '.');
  save();
  draw();
});

/* Pulsar cualquier botón */
document.addEventListener('click', async e => {
  const mi = e.target.closest('#miA');
  if (mi) {
    e.preventDefault();
    $({ materiales: 'resM', residuos: 'resW' }[document.body.dataset.tab])?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
    });
    return;
  }
  const cg = e.target.closest('a[data-cerrar]');
  if (cg) {
    $('gld').close();
    S.sub.a = 'glosario';
    subs();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.gl) {
    e.preventDefault();
    const g = GL[d.gl];
    $('glT').textContent = g[0];
    $('glD').textContent = g[1];
    $('gld').showModal();
  } else if (d.cerrar) $(d.cerrar).close();
  else if (d.modo) setModo(d.modo);
  else if (d.nuevo) nuevo(d.nuevo);
  else if (d.ejemplo)
    cambiar('Se cargó el proyecto de ejemplo.', () => {
      if (!ejTodo() && (S.p.n || areaN())) guardar();
      S = { ...copy(DEF), modo: S.modo, u: S.u };
    });
  else if (d.guardar) {
    const n = d.guardar === '2' ? $('hNom').value.trim() : '';
    const ok = guardar(n);
    if (d.guardar === '2') $('hNom').value = '';
    drawH();
    toast(
      ok ? 'Versión guardada en el historial.' : 'Este navegador no permite guardar. La versión se perderá al cerrar.',
    );
  } else if (d.abrir) {
    const h = H.find(x => x.id === d.abrir);
    cambiar('Se abrió la versión guardada.', () => {
      const m = S.modo;
      S = merge(copy(h.S));
      S.modo = m;
    });
    ir('proyecto');
  } else if (d.comp) {
    cA = d.comp;
    cB = '';
    drawH();
    $('cmp').scrollIntoView({ block: 'center' });
  } else if (d.borrar)
    cambiar('Versión eliminada.', () => {
      H = H.filter(x => x.id !== d.borrar);
    });
  else if (d.wz) guiaClic(d.wz);
  else if (d.pg) pgClic(d.pg);
  else if (d.pc) {
    S.c.pc = d.pc;
    eco('c.pc');
    save();
    draw();
  } else if (d.t) {
    Object.assign(S.c, { T: d.t, pm: 'plazo', po: 'antes' });
    sync();
    save();
    draw();
    document.querySelector('.pz.on')?.focus();
  } else if (d.v && b.parentNode.dataset.st) {
    S.sub[b.parentNode.dataset.st] = d.v;
    subs();
    save();
    draw();
  } else if (d.del) {
    const p = d.del.split('.'),
      i = +p.pop();
    cambiar('Elemento eliminado.', () => {
      const l = get(p.join('.')),
        [x] = l.splice(i, 1);
      if (p[0] === 'c')
        l.forEach(
          r =>
            (r.p = r.p
              .split(/[\s,;]+/)
              .filter(q => q && q.toUpperCase() !== x.c)
              .join(', ')),
        );
    });
  } else if (d.add) {
    let id;
    if (d.add === 'el') {
      S.m.els.push({ t: 'columna', m: EL.columna.m, d: [...EL.columna.v], q: '1' });
      id = `e${S.m.els.length - 1}t`;
    } else if (d.add === 'bar') {
      S.m.bars.push({ s: '3', q: '', l: '' });
      id = `b${S.m.bars.length - 1}q`;
    } else if (d.add === 'ex') {
      S.m.ex.push({ n: '', q: '', p: '' });
      id = `x${S.m.ex.length - 1}n`;
    } else {
      S.c.r.push(nueva(S.c.r.map(r => r.c)));
      id = `a${S.c.r.length - 1}n`;
    }
    save();
    all();
    $(id).focus();
  } else if (d.reset)
    cambiar('Se cargaron los valores iniciales.', () => {
      S[d.reset] = copy(DEF[d.reset]);
      if (d.reset === 'c' && !S.p.f) S.p.f = DEF.p.f;
    });
  else if (d.clear)
    cambiar('Se vaciaron los datos.', () => {
      if (d.clear === 'c') S.c.r = [];
      else Object.assign(S.m, { els: [], bars: [], ex: [], L: '', H: '', O: '', pn: '', vn: '' });
    });
  else if (d.copy) {
    const x = { w: sumW, m: sumM, c: sumC, s: d.copy === 's' ? sumS() : '' }[d.copy];
    if (!x) return toast('Complete los datos antes de copiar.');
    try {
      await copiar(x);
      toast('Copiado. Ya puede pegarlo en Word, Excel o un mensaje.');
    } catch {
      toast('El navegador no permitió copiar.');
    }
  } else if (b.id === 'imp') imprimir();
  else if (b.id === 'pdf') pdf(b);
  else if (b.id === 'fit') {
    S.fit = !$('net').classList.contains('fit');
    save();
    draw();
  } else if (d.pert) {
    S.c.modo = 'pert';
    save();
    all();
  } else if (b.parentNode.id === 'toast' && undo) {
    S = undo.S;
    H = undo.H;
    undo = null;
    $('toast').hidden = true;
    save();
    saveH();
    all();
  }
});

/* Flechas para moverse entre pestañas */
document.addEventListener('keydown', e => {
  const s = e.target.closest?.('[data-st]');
  if (!s || !/^Arrow(Left|Right)$/.test(e.key)) return;
  const b = qa('button', s).filter(x => x.offsetParent),
    i = (b.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1) + b.length) % b.length;
  b[i].click();
  b[i].focus();
  e.preventDefault();
});

/* Cambio de página */
addEventListener('hashchange', nav);

/* Ancho anterior, para redibujar los gráficos solo si cambia */
let rw = 0;
const ro = new ResizeObserver(e => {
  const w = e[0].contentRect.width;
  if (w && w !== rw) {
    rw = w;
    if (/cronograma|resumen/.test(document.body.dataset.tab) && !document.body.classList.contains('imp')) {
      drawC0();
      drawS();
    }
  }
});
ro.observe($('p-cronograma'));
ro.observe($('p-resumen'));

/* Arranque: carga lo guardado y muestra la página */
const start = d => {
  S = copy(DEF);
  const l = load();
  S = d?.S ? merge(d.S) : l;
  if (d?.H?.length && !H.length) H = d.H;
  glos();
  all();
  nav();
};

/* Conexión con el visor de Claude. Fuera de Claude no existe y se ignora */
const hot = window.claude?.hot;
hot?.snapshot(() => ({ S, H }));
if (hot?.ready) hot.ready(start);
else start(hot?.data);
