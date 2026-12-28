/*
  AYUDA: referencias
  Origen de cada dato, por módulo: [dato, valor, explicación, enlace].
*/

/* Convierte la lista en HTML */
const ref = a =>
  a
    .map(
      x =>
        `<div class="src"><b>${x[0]}</b><span>${x[1]}</span><span>${x[2]}${x[3] ? ` <a href="${x[3]}">Ver documento</a>` : ''}</span></div>`,
    )
    .join('');

/* Residuos */
$('srcW').innerHTML = ref([
  ...Object.values(T).map(t => [t.n, F(t.r, 2) + ' kg/m²', t.src, t.u]),
  [
    'Densidades sueltas',
    '46 a 990 kg/m³',
    'En vivienda nueva se obtienen al dividir el peso entre el volumen medido por Mercante (2007), tablas 3 y 4. Las categorías de otros estudios utilizan el material más parecido.',
  ],
  [
    'Densidad en demolición',
    '830.6 kg/m³',
    'Densidad del escombro mezclado que utilizan Ferronato et al. (2023), p. 24389.',
  ],
  [
    'Remodelación',
    'Dos tasas',
    'No se encontró una tasa confiable para remodelaciones. OMNIA suma la tasa de demolición, para la parte que se bota, y la de construcción, para la parte nueva.',
  ],
  [
    'Requisitos para el retiro',
    'NTON 05 014-02',
    'Norma técnica ambiental para el manejo, tratamiento y disposición final de los desechos sólidos no peligrosos. Secciones 4.7, 4.8, 6.3, 10.11 y 10.14.6.',
    'https://nicaragua.justia.com/nacionales/normas-tecnicas/norma-tecnica-ambiental-para-el-manejo-tratamiento-y-disposicion-final-de-los-desechos-solidos-no-peligrosos-may-24-2002/gdoc',
  ],
  [
    'Precios',
    'Los ingresa cada usuario',
    'No se encontraron tarifas oficiales publicadas. Se retiraron los precios de referencia de la versión anterior, porque no tenían una fuente confirmada.',
  ],
  [
    'Sitio de disposición',
    'EMTRIDES, Managua',
    'En junio de 2026 se informó que la entrada es gratuita para vehículos particulares y que las empresas pagan según el volumen. No se encontró el monto.',
    'https://www.laprensani.com/2026/06/12/nacionales/3715127-vehiculos-deposito-municipal-basura-managua',
  ],
]);

/* Materiales */
$('srcM').innerHTML = ref([
  [
    'Bloques',
    '39 × 19 cm reales',
    'NTON 12 008-09, tabla 1: medida nominal de 40 × 20 cm. Con la junta de 1 cm (RNC-07, art. 70) resultan 12.5 bloques por m². La versión más nueva, NTON 12 008-16, conserva estas medidas según fuentes secundarias (Concrenic y una copia parcial en Studocu); el texto oficial completo no se ha podido revisar.',
    'https://nicaragua.justia.com/nacionales/normas-tecnicas/norma-tecnica-obligatoria-nicaraguense-fabricacion-de-bloques-de-concreto-dec-21-2010/gdoc',
  ],
  [
    'Tipo de bloque',
    'BE-1, BE-2 y BNE',
    'NTON 12 008-09, sección 4: BE-1 para la zona sísmica C, BE-2 para las zonas A y B, y BNE para paredes que no cargan. Resistencia mínima por pieza, sobre el área neta: 1,765 psi (BE-1), 1,090 psi (BE-2) y 732 psi (BNE). Son valores de 2009. En la NTON 12 008-16, un fabricante (Concrenic) da el mismo mínimo para el BE-1; los del BE-2 y el BNE no se han podido confirmar. Pida al fabricante la ficha técnica con la norma vigente.',
    'https://www.concrenic.com.ni/producto/bordillo-50-cm-clase-a/',
  ],
  [
    'Paredes confinadas',
    'Mínimos',
    'RNC-07, art. 77: columnas a 3 m o menos, vigas a 2.5 m o menos, 4 varillas de 3/8" (2 en zonas A y B), estribos de 1/4" cada 20 cm o 1.5 veces el grosor de la pared, y viga asísmica de 20 × 20 cm.',
  ],
  [
    'Altura entre grosor',
    'Menor que 20',
    'RNC-07, art. 77 b. La MP-001 (2.1) permite hasta 25. OMNIA usa 20, que es más exigente.',
  ],
  [
    'Concreto y mortero',
    '210 y 58 kg/cm²',
    'Mínimos de la MP-001, 4.5 y 4.3. Para mortero estructural, el RNC-07 (art. 62) pide 120 kg/cm².',
    'https://sjnavarro.wordpress.com/wp-content/uploads/2008/08/norma-minima-mamposteria_mti-mp-001.pdf',
  ],
  [
    'Zona sísmica',
    'A, B o C',
    'RNC-07, figura 2. OMNIA reconoce 19 ciudades del mapa. Para otras, elija la zona a mano.',
  ],
  [
    'Norma de Managua 2022',
    'Solo referencia',
    'La norma sismorresistente de Managua es para análisis sísmico. OMNIA no hace ese análisis.',
  ],
  [
    'Bolsa de cemento',
    '42.5 kg',
    'Presentación comercial en Nicaragua, Holcim.',
    'https://holcimsoluciones.com/nicaragua/cemento-superbloque.html',
  ],
  [
    'Mezcla por elemento',
    '1:2:2 a 1:2:3',
    'Proporciones en volumen de la norma guatemalteca AGIES NR-4: cimientos 1:2:2.5, columnas y vigas 1:2:2, pisos 1:2:3. La relación agua/cemento de 0.58 también proviene de esa norma.',
    'https://desastres.medicina.usac.edu.gt/documentos/docgt/pdf/spa/doc0041/doc0041-parte05.pdf',
  ],
  [
    'Rendimiento del concreto',
    'Volumen absoluto',
    'Supuestos: cemento suelto 1,505 kg/m³, arena 1,600, grava 1,500; densidades 3,150, 2,650 y 2,650; aire 2 %. Son valores típicos.',
  ],
  ['Mortero', 'Agua/cemento 0.80', 'Mismo método, sin grava.'],
  [
    'Peso de varillas',
    '0.560 a 3.973 kg/m',
    'Masa nominal de las varillas #3 a #8, ficha técnica de Ternium (ASTM A615). La #2 es lisa y pesa 0.248 kg/m.',
    'https://mx.ternium.com/media/hqdbmaup/varilla.pdf',
  ],
  [
    'Desperdicio',
    '5 a 10 % recomendado',
    'Cruz Zúñiga (2023), 10° Congreso AIDIS/DIRSA, p. 9. Lo medido en obras de Costa Rica varía mucho: 1.54 % (Marín, 2021), 1.6 % (Bolaños, 2021) y 15.65 % (Castro, 2019, dos casas de lujo), según el cuadro de Rímolo (2021). El 15.6 % que aparece como promedio en Cruz Zúñiga coincide con el de esas dos casas, por lo que no representa a todas las obras.',
    'https://cedi.ucr.ac.cr/wp-content/uploads/1659/46/IC-8559.pdf',
  ],
]);

/* Cronograma */
$('srcC').innerHTML = ref([
  [
    'Tiempo esperado',
    '(a + 4m + b) ÷ 6',
    'Promedio ponderado de los tiempos optimista (a), más probable (m) y pesimista (b).',
  ],
  [
    'Varianza',
    '((b − a) ÷ 6)²',
    'La varianza del proyecto es la suma de las varianzas de la ruta crítica. Si existen varias rutas críticas, se utiliza la de mayor varianza.',
  ],
  [
    'Holgura total',
    'Inicio lejano − inicio cercano',
    'Días que una actividad puede retrasarse sin atrasar el proyecto. Las actividades con holgura cero son críticas.',
  ],
  [
    'Holgura libre',
    'Menor inicio cercano siguiente − terminación cercana',
    'Días que una actividad puede retrasarse sin afectar a la siguiente.',
  ],
  [
    'Antes, durante y después',
    'P(T ≤ t), P(t−1 < T ≤ t), P(T > t)',
    '"Antes" significa terminar en el plazo o menos. "Durante" es terminar dentro de ese día, semana o mes, y ya forma parte de "Antes".',
  ],
  [
    'Presupuesto en el tiempo',
    'Costo ÷ duración',
    'El costo de cada actividad se reparte en partes iguales. Los períodos incompletos reciben la fracción que les corresponde.',
  ],
  [
    'Meses',
    'Meses calendario',
    'Con fecha de inicio, una fracción de mes se convierte a días según los días de ese mes.',
  ],
  [
    'Probabilidad',
    'Z = (plazo − duración) ÷ desviación',
    'Distribución normal. Método presentado en textos de investigación de operaciones, como Hillier y Lieberman, Introducción a la investigación de operaciones.',
  ],
]);
