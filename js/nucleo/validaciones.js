/*
  AVISOS POR CAMPO
  Mensajes que aparecen debajo de una casilla cuando el valor es poco común.
  Solo avisan: no cambian el dato ni detienen el cálculo.
*/

/* [campo, mínimo, máximo, mensaje] */
const LIM = [
  [/^p\.(a|an|ad)$/, 1, 1e5, 'Revise el área: debe estar entre 1 y 100,000 m².'],
  [/^p\.h$/, 2, 6, 'Lo usual es entre 2 y 6 m. ¿Está en la unidad correcta?'],
  [/^m\.H$/, 0.4, 8, 'Altura poco común. ¿Está en la unidad correcta?'],
  [/^m\.L$/, 0.2, 5000, 'Largo poco común. Revise el dato.'],
  [/^m\.pw$/, 0.5, 4, 'Lo usual es entre 0.7 y 1 m.'],
  [/^m\.ph$/, 1.5, 4, 'Lo usual es cerca de 2.1 m.'],
  [/^m\.v[wh]$/, 0.2, 5, 'Medida poco común. ¿Está en la unidad correcta?'],
  [/^m\.E$/, 0.5, 5, 'Lo usual es entre 1 y 2.5 cm.'],
  [/^m\.(des|dc|db|dm|da)$/, 0, 40, 'Un desperdicio mayor de 40 % no es usual.'],
  [/^m\.ac$/, 0.35, 0.9, 'Debe estar entre 0.35 y 0.90.'],
  [/^m\.k\.acm$/, 0.4, 1.5, 'Valor poco común para mortero.'],
  [/^m\.k\.(cem|are|gra)$/, 1000, 2000, 'Lo usual es entre 1,000 y 2,000 kg/m³.'],
  [/^m\.k\.(gc|ga|gg)$/, 2000, 3500, 'Lo usual es entre 2,300 y 3,200 kg/m³.'],
  [/^m\.k\.aire$/, 0, 10, 'Lo usual es entre 1 y 6 %.'],
  [/^m\.k\.saco$/, 20, 100, 'Revise el peso de la bolsa.'],
  [/^m\.es$/, 5, 20, 'La norma permite 20 cm como máximo.'],
  [/^m\.rec$/, 1.5, 7.5, 'Lo usual es entre 2 y 7.5 cm.'],
  [/^m\.trd$/, 20, 80, 'Lo usual es entre 30 y 60 diámetros.'],
  [/^w\.cap$/, 0.5, 40, 'Capacidad poco común. Va en m³.'],
  [/^w\.ton$/, 0.3, 40, 'Carga poco común. Va en toneladas.'],
  [/^p\.imp$/, 0, 50, 'Un porcentaje mayor de 50 no es usual.'],
  [/^p\.pl$/, 1, 20, 'Debe ser al menos 1.'],
];

/* Límites de las medidas de cada elemento de concreto */
const ELL = {
  zapata: [
    [0.3, 5],
    [0.3, 5],
    [0.15, 1.5],
  ],
  asismica: [
    [0.1, 1],
    [0.1, 1],
    [0.3, 5000],
  ],
  columna: [
    [0.1, 1.5],
    [0.1, 1.5],
    [0.3, 12],
  ],
  circular: [[0.1, 1.5], , [0.3, 12]],
  viga: [
    [0.1, 1],
    [0.1, 1.2],
    [0.3, 5000],
  ],
  planta: [[1, 1e5], , [0.03, 0.4]],
  piso: [
    [0.2, 500],
    [0.2, 500],
    [0.03, 0.5],
  ],
};

/* Devuelve el mensaje que corresponde a un campo, o vacío */
function aviso(k, v) {
  if (v === '' || v == null) return '';
  const n = parseFloat(v);
  if (n < 0) return 'No puede ser negativo.';
  const e = /^m\.els\.(\d+)\.d\.(\d)$/.exec(k);
  if (e) {
    const l = ELL[S.m.els[e[1]]?.t]?.[e[2]];
    return l && n > 0 && (n < l[0] || n > l[1])
      ? n > l[1] && n / 100 <= l[1] && S.u.l === 'm'
        ? 'Parece muy grande. ¿Lo escribió en centímetros?'
        : 'Medida poco común. ¿Está en la unidad correcta?'
      : n === 0
        ? 'Debe ser mayor que cero.'
        : '';
  }
  if (/^(m\.(pn|vn|els\.\d+\.q|bars\.\d+\.q)|p\.pl)$/.test(k) && n % 1) return 'Use un número entero.';
  const l = LIM.find(x => x[0].test(k));
  return l && (n < l[1] || n > l[2]) ? l[3] : '';
}

/* Revisa todas las casillas numéricas de la página */
const validar = () =>
  qa('input[type=number][data-k]').forEach(e => {
    const m = aviso(e.dataset.k, get(e.dataset.k)),
      n = e.nextElementSibling,
      f = n?.classList.contains('fe') ? n : null;
    if (m) {
      e.setAttribute('aria-invalid', 'true');
      if (f) f.textContent = m;
      else {
        const s = document.createElement('small');
        s.className = 'fe';
        s.textContent = m;
        s.id = 'fe-' + e.id;
        e.after(s);
        e.setAttribute('aria-describedby', s.id);
      }
    } else if (f) {
      f.remove();
      e.removeAttribute('aria-invalid');
      e.removeAttribute('aria-describedby');
    }
  });
