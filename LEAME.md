# OMNIA by Naho

Herramienta web para planificar una obra pequeña: materiales, residuos, cronograma y resumen. Está hecha con HTML, CSS y JavaScript, sin frameworks y sin nada que instalar o compilar.

## Cómo abrirla

- **En su computadora:** descomprima la carpeta y haga doble clic en `index.html`. No separe `index.html` de las carpetas `css`, `js` y `assets`.
- **Con internet o sin él:** todo funciona sin conexión, menos "Descargar PDF" (vea "Problemas encontrados", punto 7).

## Cómo publicarla en GitHub Pages

1. En GitHub, cree un repositorio nuevo. En una cuenta gratuita debe ser público para usar Pages.
2. Entre a **Add file > Upload files** y arrastre **el contenido** de la carpeta `omnia-web`, no la carpeta. `index.html` debe quedar en la raíz del repositorio.
3. Pulse **Commit changes**.
4. Vaya a **Settings > Pages**. En **Source** elija **Deploy from a branch**, luego la rama `main` y la carpeta `/ (root)`. Pulse **Save**.
5. En unos minutos aparecerá la dirección, con la forma `https://su-usuario.github.io/su-repositorio/`.

GitHub distingue mayúsculas de minúsculas en los nombres de archivo. Por eso todos están en minúsculas, sin tildes ni espacios. Consérvelo así al agregar archivos.

**Los datos guardados no viajan.** Cada navegador guarda los proyectos por dirección. Lo que guardó en la página anterior no aparecerá en la nueva dirección.

## Carpetas

```
omnia-web/
├── index.html            Contenido de todas las páginas
├── LEAME.md              Este documento
├── assets/
│   ├── fuentes/          Letra de Naho, Inter y su licencia
│   └── iconos/           Ícono de la pestaña
├── css/
│   ├── fuentes, base, franjas, estructura, componentes, impresion
│   └── modulos/          Un archivo por módulo
└── js/
    ├── nucleo/           Lo que usan todos los módulos
    ├── modulos/          Una carpeta por módulo
    └── app.js            Une todo y arranca la página
```

En los módulos se repite la misma división:

- `datos.js`: números y textos de los estudios y las normas.
- `calculo.js`: fórmulas. No toca la pantalla.
- `pantalla.js`: muestra los resultados.

## Qué hace cada archivo

### Página
| Archivo | Responsabilidad |
|---|---|
| `index.html` | Encabezado, las 8 páginas (Inicio, Mi proyecto, Materiales, Residuos, Cronograma, Resumen, Guardados y Ayuda) y las ventanas. Cada parte tiene un comentario con su nombre. |

### JavaScript: núcleo
| Archivo | Responsabilidad |
|---|---|
| `js/nucleo/utilidades.js` | Formato de números, lectura de casillas y funciones cortas. |
| `js/nucleo/unidades.js` | Conversión de unidades. Los datos se guardan siempre en m, m², m³ y kg. |
| `js/nucleo/estado.js` | Datos del proyecto, ejemplo inicial, guardado en el navegador y lectura de versiones anteriores. |
| `js/nucleo/componentes.js` | Piezas repetidas: tablas, campos numéricos, "¿Cómo se obtuvo?" y dibujo del camión. |
| `js/nucleo/validaciones.js` | Avisos debajo de las casillas cuando un valor es poco común. |

### JavaScript: módulos
| Archivo | Responsabilidad |
|---|---|
| `js/modulos/inicio/escena.js` | Dibujo de la portada. |
| `js/modulos/proyecto/calculo.js` | **Información general:** zona sísmica, área, plantas y altura. |
| `js/modulos/proyecto/pantalla.js` | **Información general:** ficha y encabezado de cada paso. |
| `js/modulos/residuos/datos.js` | Tasas, densidades, fuentes y requisitos. |
| `js/modulos/residuos/calculo.js` | Peso, volumen, viajes y costo. |
| `js/modulos/residuos/pantalla.js` | Resultados, camiones, costos y composición. |
| `js/modulos/materiales/datos.js` | Propiedades, mezclas, elementos y varillas. |
| `js/modulos/materiales/calculo.js` | Concreto, cemento, arena, grava, bloques, mortero y acero. |
| `js/modulos/materiales/norma.js` | Comparación con el RNC-07 y la MP-001. |
| `js/modulos/materiales/pantalla.js` | Formularios, lista de compra y dibujo de la pared. |
| `js/modulos/cronograma/fechas.js` | Días laborables, semanas, meses y fechas. |
| `js/modulos/cronograma/calculo.js` | CPM, PERT y distribución normal. |
| `js/modulos/cronograma/pegar-tabla.js` | Pegar actividades desde Excel, Word u otros. |
| `js/modulos/cronograma/graficos.js` | Gantt, gasto por período, curva S y red. |
| `js/modulos/cronograma/probabilidad.js` | Probabilidad, curva normal y guía paso a paso. |
| `js/modulos/cronograma/pantalla.js` | Lista de actividades y tabla de holguras. |
| `js/modulos/resumen/presupuesto.js` | Presupuesto orientativo. |
| `js/modulos/resumen/pantalla.js` | Resumen con los resultados de todos los módulos. |
| `js/modulos/resumen/exportar.js` | PDF, impresión y copiar al portapapeles. |
| `js/modulos/guardados/historial.js` | Versiones guardadas y comparación. |
| `js/modulos/ayuda/referencias.js` | Origen de cada dato. |
| `js/modulos/ayuda/glosario.js` | Términos y buscador. |
| `js/app.js` | Navegación, pestañas, botones, avisos y arranque. |

### CSS
| Archivo | Responsabilidad |
|---|---|
| `css/fuentes.css` | Carga las letras. |
| `css/base.css` | **Colores**, letra, casillas y botones. |
| `css/franjas.css` | Todas las franjas amarillo y carbón. |
| `css/estructura.css` | Encabezado, pasos, título de cada página, barra del celular y pie de página. |
| `css/componentes.css` | Tablas, tarjetas, ventanas, avisos y opciones. |
| `css/modulos/inicio.css` | Portada, accesos rápidos y tarjetas de los pasos. |
| `css/modulos/proyecto.css` | Distribución de la ficha. |
| `css/modulos/materiales.css` | Elementos, lista de compra y revisión con la norma. |
| `css/modulos/residuos.css` | Resultados y dibujo de los camiones. |
| `css/modulos/cronograma.css` | Actividades, Gantt, gasto, red, probabilidad y ventana para pegar. |
| `css/modulos/resumen.css` | Títulos y columnas del resumen. |
| `css/modulos/guardados.css` | Historial y comparación. |
| `css/modulos/ayuda.css` | Glosario y referencias. |
| `css/impresion.css` | Solo se aplica al imprimir. |

## Dónde cambiar las cosas

| Quiero cambiar | Archivo |
|---|---|
| Un color de toda la página | `css/base.css`, en `:root` |
| El color de un módulo | `css/base.css`, en `body[data-tab='...']` |
| La letra del logotipo, de los títulos, de los textos o de los números | `css/base.css`, en `--f-logo`, `--f-titulo`, `--f-texto` y `--f-numero` |
| El grosor o el color de las franjas | `css/franjas.css` |
| Un texto fijo | `index.html` |
| Una tasa de residuos | `js/modulos/residuos/datos.js` |
| Una mezcla o una densidad | `js/modulos/materiales/datos.js` |
| Un término del glosario | `js/modulos/ayuda/glosario.js` |
| El proyecto de ejemplo | `js/nucleo/estado.js`, en `DEF` |

Los dibujos y gráficos tienen sus colores escritos dentro de los archivos de JavaScript (`escena.js`, `graficos.js`, `probabilidad.js`, `componentes.js`, `residuos/datos.js` y `exportar.js`), porque también se usan en el PDF. Si cambia la paleta, cámbielos ahí también.

## Identidad visual

| Elemento | Regla |
|---|---|
| **Logotipo, títulos, menú, botones y textos** | Letra de Naho. |
| **Casillas, números, tablas, fórmulas y gráficos** | Inter. Las cifras tienen el mismo ancho y se alinean en columnas. |
| **Colores de los pasos** | Mi proyecto: amarillo. Materiales: terracota. Residuos: verde. Cronograma: azul. Resumen y Guardados: carbón claro. Inicio y Ayuda: celeste. |
| **Botones** | Amarillo: acción principal. Blanco (`class="q"`): secundaria. Rojo (`class="peligro"`): borra datos. |
| **Rojo** | Solo para borrar, errores y medidas que no cumplen la norma. |
| **Franjas** | Encabezado, portada, separadores pequeños (`class="sep"`), resultado principal (`class="franja"`), advertencias (`class="aviso"`) y pie de página. |
| **Tarjetas** | Fondo blanco, borde de 1 px, esquinas de 12 px, sin sombra. |

Para que las franjas conserven su fuerza, no las agregue en más lugares.

## Cómo funciona

1. Cada casilla de `index.html` tiene un `data-k`, que dice qué dato guarda. Por ejemplo, `data-k="m.L"` es el largo de las paredes.
2. Al escribir, `app.js` guarda el dato en `S`, que es el proyecto abierto, y en el navegador.
3. Luego llama a `draw()`, que vuelve a calcular y mostrar todos los módulos.

El código conserva los nombres cortos del original. Los más usados:

| Nombre | Significado |
|---|---|
| `S` | Proyecto abierto: `S.p` ficha, `S.m` materiales, `S.w` residuos, `S.c` cronograma, `S.u` unidades |
| `H` | Historial de versiones |
| `$("id")` | Busca un elemento de la página |
| `F`, `N`, `M` | Dan formato a un número, a un número corto y a un monto |
| `nv` | Lee un número; da `null` si está vacío o es negativo |
| `L_`, `A_`, `V_`, `K_` | Longitud, área, volumen y peso con su unidad |
| `materiales()`, `resW()`, `cpm()` | Cálculo de materiales, de residuos y del cronograma |
| `drawM`, `drawW`, `drawC0`, `drawS` | Muestran materiales, residuos, cronograma y resumen |

### Tres reglas para no romper nada

1. **No cambie el orden** de los `<link>` y `<script>` en `index.html`. Cada archivo usa lo que definieron los anteriores.
2. **No repita nombres** de funciones o variables entre archivos. Todos comparten el mismo espacio.
3. **No cambie `KEY` ni `KH`** en `estado.js`, o las personas dejarán de ver lo que guardaron.

## Decisiones técnicas

- **Un solo `index.html`.** Dividir el HTML en varios archivos obliga a cargarlos con `fetch`, y eso no funciona al abrir la página con doble clic.
- **Archivos `<script>` normales, no módulos `import`.** Los navegadores bloquean `import` al abrir un archivo con doble clic. El costo es que hay que respetar el orden y no repetir nombres.
- **Letras e ícono en archivos aparte.** Antes estaban escritos como texto dentro del HTML. Son los mismos, byte por byte.
- **El código se ordenó en líneas y se comentó.** Las instrucciones son las mismas.

## Riesgos identificados antes de separar

| Riesgo | Qué se hizo |
|---|---|
| Una función se usa antes de cargarse | Se definió un orden de carga y se revisó que no hubiera errores en la consola. |
| Al mover reglas CSS cambia cuál tiene prioridad | Se compararon los estilos finales en 8 anchos de pantalla y al imprimir. |
| Los espacios nuevos en el HTML mueven elementos | Se compararon capturas píxel por píxel. |
| Se altera una fórmula al copiarla | Se comparó la estructura completa del código, instrucción por instrucción. |
| Se pierden los datos guardados | Se conservaron los nombres de guardado y se probó con datos de la versión anterior y con datos dañados. |
| Las rutas fallan en GitHub Pages | Todas son relativas. Se probó dentro de una subcarpeta, como en GitHub Pages, y con doble clic. |

## Verificación del diseño nuevo

Se hicieron las mismas acciones en la versión anterior y en la nueva, en Google Chrome: cambiar la ficha y las unidades, vaciar, deshacer, guardar, comparar, pasar a PERT, calcular la probabilidad y recargar. Los textos y resultados coinciden. Se revisaron todas las páginas y pestañas a 360, 390, 768 y 1280 px, la impresión y el PDF. No se modificó ningún archivo `calculo.js` ni `norma.js`.

**No se probó:** Safari, Firefox ni un teléfono real.

## Verificación de la separación en archivos

Esta tabla corresponde a la etapa anterior, antes del diseño nuevo.

Se compararon la página original y la separada, haciendo lo mismo en ambas, en Google Chrome.

| Qué se comparó | Resultado |
|---|---|
| Código JavaScript: 243 piezas | Idénticas |
| CSS: 530 reglas | Idénticas |
| Contenido del HTML | Idéntico |
| Apariencia: todas las páginas y pestañas, en ambos modos, de 360 a 1280 px | Sin diferencias, píxel por píxel |
| Impresión | Sin diferencias |
| Cada casilla de datos con varios valores: 801 cambios | Sin diferencias |
| Residuos: 3 tipos de obra, 4 sistemas y distintos costos | Sin diferencias |
| Cronograma: CPM y PERT, unidades, fechas, Gantt, gasto, probabilidad, errores y guía | Sin diferencias |
| Pegar tablas de Excel, Word, texto y PDF | Sin diferencias |
| Guardar, comparar, abrir, borrar, deshacer y recargar | Sin diferencias |
| PDF en ambos modos | Archivos idénticos |
| 1,050 acciones al azar | Sin diferencias |

**No se probó:** Safari, Firefox, un teléfono real ni el sitio ya publicado en GitHub.

## Problemas encontrados

Ya existían en la página original. Los puntos 1 y 2 se corrigieron después: `resguardar()`, en `historial.js`, guarda la obra abierta antes de cargar el ejemplo, abrir una versión o empezar un proyecto nuevo. Los demás siguen sin corregir.

### Pueden confundir o hacer perder datos
1. **Corregido.** Cargar el ejemplo podía borrar una obra sin guardarla, si no tenía nombre ni área.
2. **Corregido.** Abrir una versión guardada reemplazaba el proyecto abierto sin guardarlo antes.
3. **El historial conserva 40 versiones** guardadas por la persona y, aparte, 40 automáticas. Al pasar de 40, la más antigua de ese grupo se borra sin aviso.
4. **Dos pestañas abiertas a la vez se pisan.** Queda guardado lo último que se escribió en cualquiera de ellas.
5. **Al comparar versiones con distinta unidad de tiempo**, la duración de la opción B aparece como "Sin dato".

### Explicaciones que no siguen a los datos
6. En "¿Cómo se obtuvo?", las fórmulas siempre muestran "40 × diámetro", "÷ 42.5" y "÷ 3150", aunque la persona cambie esos valores. **El cálculo sí usa los valores nuevos**; solo el texto queda fijo.

### Técnicos
7. **El PDF necesita internet**, porque descarga jsPDF y autoTable la primera vez. Se puede resolver guardando ambos archivos en `assets`.
8. **"Número de plantas" acepta 0 y decimales.** El campo tiene `min` y `step` repetidos y el navegador ignora los segundos. El cálculo redondea y usa 1 como mínimo, así que el resultado no falla. El campo quedó igual que en el original.
9. **Dibujar y calcular van juntos.** Cada tecla vuelve a calcular todos los módulos. Hoy no es un problema, pero lo sería con proyectos muy grandes.
10. **`P` es compartida.** Al comparar versiones, `P` (propiedades de materiales) queda con los valores de la última que se calculó, hasta el siguiente cálculo. No se encontró ningún resultado afectado.

### Código duplicado o sin uso
- `sa` y `sa0` hacen casi lo mismo: quitar tildes y mayúsculas.
- El costo total de las actividades se suma en tres lugares.
- La lista de días, semanas y meses está escrita cinco veces en `index.html`.
- La guía de probabilidad repite los campos de la pestaña Probabilidad.
- CSS que ya no se usa: `.steps`, `#bags`, `.pro`, `.kk` y `[aria-label='Tipo de costo']`.
- Algunas reglas de la portada se definen y luego se reemplazan más abajo.
