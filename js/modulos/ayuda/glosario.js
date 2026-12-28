/*
  AYUDA: glosario
  Para agregar un término, súmelo en GL. Para mostrarlo con un botón "?", use
  data-gl="clave" en el HTML.
*/

/* clave: [término, significado] */
const GL = {
  rendimiento: [
    'Rendimiento',
    'Cantidad de concreto o mortero que sale de una bolsa de cemento o de una mezcla. También es el trabajo que una cuadrilla hace por día.',
  ],
  volumen: [
    'Volumen',
    'Espacio que ocupa un material. En concreto se obtiene al multiplicar largo × ancho × alto, y se mide en m³.',
  ],
  holgura: ['Holgura', 'Tiempo que una actividad puede atrasarse sin atrasar toda la obra.'],
  'ruta crítica': [
    'Ruta crítica',
    'La cadena de actividades que define la duración de la obra. Si una de ellas se atrasa, la obra se atrasa.',
  ],
  desperdicio: [
    'Desperdicio',
    'Material extra que se compra porque una parte se quiebra, se corta o se derrama. Lo recomendado es de 5 a 10 %.',
  ],
  predecesora: [
    'Predecesora',
    'Actividad que debe terminar antes de que empiece otra. Por ejemplo, la excavación va antes que los cimientos.',
  ],
  pert: [
    'PERT',
    'Método que usa tres tiempos por actividad (optimista, más probable y pesimista) para estimar la duración y la probabilidad de cumplir un plazo.',
  ],
  cpm: ['CPM', 'Método que usa una sola duración por actividad para encontrar la ruta crítica.'],
  gantt: ['Diagrama de Gantt', 'Calendario de barras. Cada barra muestra cuándo empieza y termina una actividad.'],
  'curva s': ['Curva S', 'Gráfico del gasto acumulado de la obra a lo largo del tiempo.'],
  confinada: ['Mampostería confinada', 'Pared de bloque encerrada entre columnas y vigas de concreto.'],
  reforzada: [
    'Mampostería reforzada o modular',
    'Pared de bloque con varillas y concreto dentro de los huecos del bloque.',
  ],
  zapata: ['Zapata', 'Base de concreto bajo una columna. Reparte el peso en el suelo.'],
  asismica: ['Viga asísmica', 'Viga al nivel del suelo que amarra las paredes y las columnas.'],
  corona: ['Viga corona', 'Viga en la parte de arriba de la pared.'],
  estribo: ['Estribo', 'Anillo de varilla delgada que amarra las varillas largas de una columna o viga.'],
  recubrimiento: [
    'Recubrimiento',
    'Concreto que cubre el acero y lo protege del óxido. Se mide desde la cara de la columna o viga hasta el estribo.',
  ],
  traslape: [
    'Traslape',
    'Tramo donde dos varillas se montan una sobre otra para continuar el largo. Aquí se expresa en diámetros de la varilla.',
  ],
  'relación agua/cemento': [
    'Relación agua/cemento',
    'Peso del agua entre el peso del cemento. Con más agua, el concreto es más débil.',
  ],
  mezcla: ['Mezcla 1:2:3', 'Proporción en volumen: 1 parte de cemento, 2 de arena y 3 de grava.'],
  mortero: ['Mortero', 'Mezcla de cemento, arena y agua. Pega los bloques y sirve para repellar.'],
  repello: ['Repello', 'Capa de mortero que cubre la pared y la deja pareja.'],
  quintal: ['Quintal', 'Medida de peso para el acero. Equivale a 100 libras o 45.36 kg.'],
  resistencia: [
    'Resistencia (kg/cm²)',
    'Carga que soporta el concreto por cada centímetro cuadrado. En vigas y columnas se pide un mínimo de 210.',
  ],
  zona: [
    'Zona sísmica',
    'División de Nicaragua según el peligro de sismo. La zona C, del Pacífico, es la más exigente. La A es la menor.',
  ],
  tasa: ['Tasa de residuos', 'Kilogramos de escombro que genera cada m² de obra.'],
  'densidad suelta': [
    'Densidad suelta',
    'Peso de un material por m³ cuando está amontonado, con aire entre los pedazos.',
  ],
  imprevistos: ['Imprevistos', 'Porcentaje que se agrega al presupuesto para gastos que no se conocen todavía.'],
  'desviación estándar': ['Desviación estándar', 'Mide cuánto puede variar la duración respecto de lo esperado.'],
};

/* Muestra los términos que coinciden con la búsqueda */
const glos = () => {
  const q = sa0($('gq').value.trim());
  const a = Object.values(GL)
    .filter(x => sa0(x.join(' ')).includes(q))
    .sort((a, b) => a[0].localeCompare(b[0], 'es'));
  $('gls').innerHTML =
    a.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('') || '<p>No se encontró ese término.</p>';
};
