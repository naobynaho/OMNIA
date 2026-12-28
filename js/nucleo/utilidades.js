/*
  UTILIDADES GENERALES
  Funciones cortas que usan todos los módulos: buscar elementos, dar formato a
  números, leer números escritos por la persona y proteger textos.
  No contiene fórmulas de ingeniería.
*/

/* Busca un elemento de la página por su id: $("pn") */
const $ = i => document.getElementById(i);

/* Busca todos los elementos que cumplen un selector CSS y los devuelve en una lista */
const qa = (s, e = document) => [...e.querySelectorAll(s)];

/* Número con separador de miles y hasta "d" decimales: F(1234.5, 1) da "1,234.5" */
const F = (n, d = 0) => (Math.abs(n) < 1e-9 ? 0 : n).toLocaleString('en-US', { maximumFractionDigits: d });

/* Número con decimales según su tamaño: 2 si es menor que 10, 1 si es menor que 100 */
const N = n => F(n, n < 10 ? 2 : n < 100 ? 1 : 0);

/* Monto con la moneda de la ficha: M(500) da "C$ 500" */
const M = n => S.p.mo + '\u00a0' + F(n);

/* "Número válido": convierte texto a número. Devuelve null si está vacío o es negativo */
const nv = v => {
  const x = parseFloat(v);
  return x >= 0 ? x : null;
};

/* Singular o plural: pl(2, "viaje", "viajes") da "2 viajes" */
const pl = (n, a, b) => F(n) + ' ' + (n === 1 ? a : b);

/* Protege un texto antes de ponerlo dentro del HTML */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');

/* Copia independiente de un objeto de datos */
const copy = o => JSON.parse(JSON.stringify(o));

/* ¿Está activo el modo técnico? */
const tec = () => S.modo === 'tecnico';

/* Primera letra en mayúscula */
const cap = s => s[0].toUpperCase() + s.slice(1);

/* Une una lista con comas y "y": a, b y c */
const lista = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a.at(-1));

/* Quita tildes y mayúsculas, para comparar textos */
const sa0 = s =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/* Tolerancia para comparar números con decimales */
const E = 1e-6;

/* Elige una separación redonda (1, 2, 2.5, 5, 10...) para las marcas de un eje */
const paso = (r, n) => {
  for (let b = 0.01; ; b *= 10) for (const k of [1, 2, 2.5, 5]) if (r / (b * k) <= n) return b * k;
};
