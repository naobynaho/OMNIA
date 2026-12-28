/*
  MATERIALES: propiedades, mezclas y elementos
  Si cambia un número de este archivo, cambian los resultados.
*/

/* Valores propuestos. cem, are, gra: kg/m³ sueltos. gc, ga, gg: densidad de los granos.
   aire en %. saco en kg. acm: agua/cemento del mortero */
const P0 = { cem: 1505, are: 1600, gra: 1500, gc: 3150, ga: 2650, gg: 2650, aire: 2, saco: 42.5, acm: 0.8 };

/* Valores en uso: los propuestos o los que escribió la persona en Parámetros */
let P = P0;

/* Mezclas de concreto: partes de arena y de grava por cada parte de cemento */
const MZ = { '1:2:2': [2, 2], '1:2:2.5': [2, 2.5], '1:2:3': [2, 3], '1:2:4': [2, 4] };

/* Elementos de concreto. n nombre, x explicación, m mezcla, d medidas, v valores iniciales, b dibujo,
   f posición de la medida que se toma de la ficha si está vacía */
const EL = {
  zapata: {
    n: 'Zapata',
    x: 'Base de concreto bajo cada columna.',
    m: '1:2:2.5',
    d: ['Largo', 'Ancho', 'Alto'],
    v: ['0.8', '0.8', '0.25'],
    b: [30, 30, 10],
  },
  asismica: {
    n: 'Viga asísmica',
    x: 'Viga al nivel del suelo, donde se apoyan las paredes.',
    m: '1:2:2',
    d: ['Base', 'Altura', 'Largo'],
    v: ['0.2', '0.2', ''],
    b: [46, 12, 13],
    f: 2,
  },
  columna: {
    n: 'Columna',
    x: 'Refuerzo vertical en esquinas, cruces y cada 3 m.',
    m: '1:2:2',
    d: ['Lado A', 'Lado B', 'Altura'],
    v: ['0.15', '0.15', ''],
    b: [13, 13, 40],
    f: 2,
  },
  circular: {
    n: 'Columna circular',
    x: 'Columna redonda.',
    m: '1:2:2',
    d: ['Diámetro', '', 'Altura'],
    v: ['0.3', '1', ''],
    b: 0,
    f: 2,
  },
  viga: {
    n: 'Viga',
    x: 'Intermedia o corona, a lo largo de las paredes. En la cantidad, ponga cuántas van una sobre otra.',
    m: '1:2:2',
    d: ['Base', 'Altura', 'Largo'],
    v: ['0.15', '0.15', ''],
    b: [46, 12, 13],
    f: 2,
  },
  planta: {
    n: 'Piso de toda la planta',
    x: 'Usa el área de su ficha.',
    m: '1:2:3',
    d: ['Área', '', 'Espesor'],
    v: ['', '1', '0.08'],
    b: [36, 36, 5],
    f: 0,
  },
  piso: {
    n: 'Piso o losa',
    x: 'Una parte de piso, acera o losa.',
    m: '1:2:3',
    d: ['Largo', 'Ancho', 'Espesor'],
    v: ['6', '5', '0.1'],
    b: [36, 36, 5],
  },
};

/* Varillas: número > [diámetro en pulgadas, kg por metro] */
const VR = {
  2: ['1/4"', 0.248],
  3: ['3/8"', 0.56],
  4: ['1/2"', 0.994],
  5: ['5/8"', 1.552],
  6: ['3/4"', 2.235],
  8: ['1"', 3.973],
};
