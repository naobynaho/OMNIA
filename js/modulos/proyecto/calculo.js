/*
  MI PROYECTO: datos derivados de la ficha
  Zona sísmica, área, plantas y altura que usan los demás módulos.
*/

/* Tipos de obra */
const TO = { nueva: 'Obra nueva', remodelacion: 'Remodelación', demolicion: 'Demolición' };

/* Estados de la obra */
const ES = { idea: 'Es una idea', plan: 'En planificación', obra: 'En construcción', fin: 'Terminada' };

/* Ciudades de cada zona sísmica (RNC-07, figura 2) */
const ZN = {
  A: ['puerto cabezas', 'bilwi', 'bluefields'],
  B: ['ocotal', 'somoto', 'esteli', 'jinotega', 'matagalpa', 'boaco', 'juigalpa', 'san carlos'],
  C: ['chinandega', 'corinto', 'leon', 'managua', 'masaya', 'jinotepe', 'granada', 'rivas', 'san juan del sur'],
};

/* Ciudades que se sugieren al escribir la ubicación */
const CIU = [
  'Bilwi (Puerto Cabezas)',
  'Bluefields',
  'Boaco',
  'Chinandega',
  'Corinto',
  'Estelí',
  'Granada',
  'Jinotega',
  'Jinotepe',
  'Juigalpa',
  'León',
  'Managua',
  'Masaya',
  'Matagalpa',
  'Ocotal',
  'Rivas',
  'San Carlos',
  'San Juan del Sur',
  'Somoto',
];

/* Zona sísmica según la ubicación escrita */
const zonaU = () => {
  const t = sa0(S.p.u);
  for (const z in ZN) if (ZN[z].some(c => new RegExp('\\b' + c + '\\b').test(t))) return z;
  return '';
};

/* Zona elegida a mano o, si no hay, según la ubicación */
const zona = () => S.p.z || zonaU();

/* Número de plantas */
const plantas = () => Math.max(1, Math.round(nv(S.p.pl) || 1));

/* Área que se construye */
const areaN = () => nv(S.p.t === 'remodelacion' ? S.p.an : S.p.a) || 0;

/* Área por planta */
const areaP = () => areaN() / plantas();

/* Altura de las paredes */
const alto = () => nv(S.m.H) ?? nv(S.p.h) ?? 0;
