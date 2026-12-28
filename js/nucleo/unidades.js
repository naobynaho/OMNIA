/*
  UNIDADES DE MEDIDA
  Los datos se guardan SIEMPRE en m, m², m³ y kg. Este archivo convierte solo al
  mostrar o al leer. Para agregar una unidad, súmela en UN y en la lista
  desplegable de "Mi proyecto" (index.html).
*/

/* Tipo de medida > unidad > [factor hacia la unidad base, símbolo] */
const UN = {
  l: { m: [1, 'm'], cm: [0.01, 'cm'], mm: [0.001, 'mm'], pie: [0.3048, 'pies'] },
  a: { m2: [1, 'm²'], pie2: [0.09290304, 'pies²'] },
  v: { m3: [1, 'm³'], yd3: [0.764554858, 'yd³'], pie3: [0.028316847, 'pies³'] },
  k: { kg: [1, 'kg'], lb: [0.45359237, 'lb'] },
};

/* Factor de la unidad elegida */
const uf = t => UN[t][S.u[t]][0];

/* Símbolo de la unidad elegida */
const us = t => UN[t][S.u[t]][1];

/* Longitud con su unidad */
const L_ = (v, d = 2) => F(v / uf('l'), S.u.l === 'm' ? Math.max(d, 2) : d > 2 ? 1 : 0) + ' ' + us('l');

/* Área con su unidad */
const A_ = (v, d = 2) => F(v / uf('a'), d) + ' ' + us('a');

/* Volumen con su unidad */
const V_ = (v, d = 2) => F(v / uf('v'), d) + ' ' + us('v');

/* Peso con su unidad */
const K_ = v => N(v / uf('k')) + ' ' + us('k');

/* De lo que escribió la persona a la unidad base */
const aBase = (v, t) => {
  const x = parseFloat(v);
  return v === '' || isNaN(x) ? '' : String(+(x * uf(t)).toPrecision(12));
};

/* De la unidad base a lo que se muestra en la casilla */
const deBase = (v, t) => {
  const x = parseFloat(v);
  return v === '' || v == null || isNaN(x) ? (v ?? '') : String(+(x / uf(t)).toPrecision(7));
};
