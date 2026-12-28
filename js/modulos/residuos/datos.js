/*
  RESIDUOS: tasas, densidades y fuentes
  Estos números vienen de estudios publicados. Si cambia uno, cambian los
  resultados: actualice también su fuente.
*/

/* Densidades sueltas en kg/m³: Mercante (2007), tablas 3 y 4 */
const D = {
  ladrillo: 10628 / 13.53,
  mezcla: 18445 / 18.64,
  concreto: 1035 / 1.13,
  loseta: 389 / 0.75,
  yeso: 1765 / 2.77,
  madera: 680 / 7.73,
  papel: 220 / 10.65,
  metal: 95 / 0.59,
  plastico: 69 / 1.5,
};

/* Color de cada material en los dibujos */
const C = {
  concreto: '#b4c0ca',
  mezcla: '#e6decb',
  ladrillo: '#f2a58b',
  loseta: '#fbcfae',
  yeso: '#fffdf5',
  madera: '#d8b183',
  papel: '#f2dfb4',
  metal: '#8fb4d3',
  plastico: '#a3dccf',
  otros: '#cdbbe0',
};

/* Tasas de residuos por sistema constructivo.
   n nombre, r tasa en kg/m², lo y hi rango, a áreas medidas, base muestra, mat composición, dens densidad única, src fuente, u enlace, s descripción */
const T = {
  confinada: {
    n: 'Casa de mampostería confinada',
    r: 5.66,
    lo: 4.06,
    hi: 7.51,
    a: [103, 177],
    base: '3 casas en Costa Rica',
    mat: [
      ['Restos de bloque y concreto', 1.87, 'concreto'],
      ['Madera de formaleta', 2.41, 'madera'],
      ['Láminas livianas', 0.89, 'yeso'],
      ['Metales', 0.33, 'metal'],
      ['Plástico', 0.16, 'plastico'],
    ],
    src: 'Rímolo, S. (2021). Tesis, Universidad de Costa Rica, p. 65. Tres casas pesadas en obra gris.',
    u: 'https://cedi.ucr.ac.cr/wp-content/uploads/1659/46/IC-8559.pdf',
  },
  modular: {
    n: 'Casa de mampostería modular',
    r: 19.03,
    lo: 14.41,
    hi: 29.26,
    a: [94, 134],
    base: '3 viviendas estudiadas a detalle en Costa Rica, con el rango de 7',
    mat: [
      ['Bloques y concreto', 10.87, 'concreto'],
      ['Mortero y repello', 5.78, 'mezcla'],
      ['Metales', 1.12, 'metal'],
      ['Madera de formaleta', 0.81, 'madera'],
      ['Plástico y estereofón', 0.23, 'plastico'],
      ['Cartón', 0.22, 'papel'],
    ],
    src: 'Marín, F. (2021). Tesis, Universidad de Costa Rica, pp. 63 a 79. Suma lo pesado por completo (9.99) y lo estimado por muestras: mortero, relleno, repellos y cartón. El rango es de 7 viviendas en Cruz-Zúñiga (2023), p. 92.',
    u: 'https://www.kerwa.ucr.ac.cr/items/32392dc1-003f-489d-afee-57783bfdfe62',
  },
  ladrillo: {
    n: 'Casa de ladrillo',
    r: 64.28,
    a: [64.8, 64.8],
    base: '8 casas en Argentina',
    mat: [
      ['Mortero y mezclas', 35.58, 'mezcla'],
      ['Ladrillo', 20.5, 'ladrillo'],
      ['Yeso', 3.4, 'yeso'],
      ['Concreto', 2, 'concreto'],
      ['Madera', 1.31, 'madera'],
      ['Losetas cerámicas', 0.75, 'loseta'],
      ['Papel y cartón', 0.42, 'papel'],
      ['Hierro', 0.18, 'metal'],
      ['Plástico', 0.13, 'plastico'],
    ],
    src: 'Mercante, I. T. (2007). Revista Científica de UCES, XI(2), p. 99. Un conjunto de ocho casas de 64.8 m², obra gruesa. Es un solo proyecto, por lo que no hay rango.',
  },
  grande: {
    n: 'Casa grande o de lujo',
    r: 142.09,
    lo: 140.52,
    hi: 143.66,
    a: [211, 425],
    base: '2 casas en Costa Rica',
    mat: [
      ['Escombro de concreto y bloque', 115.36, 'concreto'],
      ['Madera de formaleta', 22.49, 'madera'],
      ['Metales', 2.68, 'metal'],
      ['Varios', 1.5, 'otros'],
      ['Tubería plástica', 0.06, 'plastico'],
    ],
    src: 'Castro (2019), citado en Cruz Zúñiga (2023), 10° Congreso AIDIS/DIRSA, anexos, p. 12. Son solo dos casas: el rango real puede ser mucho más amplio.',
  },
  demolicion: {
    n: 'Demolición completa',
    r: 965.98,
    lo: 867.2,
    hi: 1064.8,
    dens: 830.6,
    base: 'revisión de estudios internacionales',
    mat: [
      ['Concreto, bloque y otros inertes', 61.5, 'concreto'],
      ['Metales', 15.9, 'metal'],
      ['Otros', 11.4, 'otros'],
      ['Madera', 10.7, 'madera'],
      ['Yeso', 0.4, 'yeso'],
    ],
    src: 'Ferronato, N. et al. (2023). Environ. Sci. Pollut. Res. 30, pp. 24377, 24387 y 24388. Promedio de la literatura internacional, no mediciones propias.',
    u: 'https://doi.org/10.1007/s11356-022-23502-x',
  },
};
D.otros = D.yeso;

/* Descripción que se muestra en la ficha */
T.confinada.s = 'Bloque con columnas y vigas de concreto. Es la más común';
T.modular.s = 'Bloque con varillas adentro, tipo Armabloque o Integra';
T.ladrillo.s = 'Paredes de ladrillo';
T.grande.s = 'Más de 200 m², con concreto colado en sitio';

/* Sistemas constructivos que se pueden elegir */
const SIS = ['confinada', 'modular', 'ladrillo', 'grande'];

/* Requisitos de la NTON 05 014-02: [clave, título, explicación] */
const CK = [
  [
    'per',
    'Permiso de la municipalidad',
    'Quien construye y maneja sus propios desechos debe contar con él. Sección 6.3.',
  ],
  [
    'aut',
    'Transportista autorizado por la alcaldía',
    'Solo personal autorizado puede recolectar y transportar. Sección 10.14.6.',
  ],
  [
    'tap',
    'Camión con el material cubierto y asegurado',
    'Tierra y escombros no deben esparcirse en el camino. Sección 10.11.',
  ],
  ['sit', 'Sitio de disposición autorizado', 'No se permite botar en sitios que MARENA no autorice. Sección 4.8.'],
  [
    'pel',
    'Residuos peligrosos por aparte',
    'El sitio municipal no los acepta: pinturas, solventes, asbesto. Sección 4.7.',
  ],
];
