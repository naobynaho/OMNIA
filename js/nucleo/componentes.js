/*
  COMPONENTES VISUALES COMPARTIDOS
  Piezas de HTML que se repiten en varios módulos: campos numéricos, tablas,
  fichas de datos y el bloque "¿Cómo se obtuvo?".
*/

/* Texto de la unidad para una etiqueta: " (m)" */
const ulT = u => (u === 'l' ? ` (${us('l')})` : u === 'a' ? ` (${us('a')})` : '');

/* Campo numérico con su etiqueta. k es la ruta del dato en el estado */
const fld = (l, k, id, x = '', u = '') =>
  `<div><label for="${id}">${l}${ulT(u)}</label><input id="${id}" data-k="${k}" ${u ? `data-u="${u}"` : ''} type="number" inputmode="decimal" min="0" step="any" ${x}></div>`;

/* Ficha de datos: lista de [nombre, valor] */
const fi = a =>
  `<dl class="fi">${a
    .filter(Boolean)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')}</dl>`;

/* Tabla: encabezados, filas, columnas alineadas a la izquierda y fila de total */
const tb = (h, f, l = 1, pie) => {
  const td = (x, i, t = 'td') => `<${t}${i < l ? ' class="l"' : ''}>${x}</${t}>`;
  return `<div class="scroll"><table class="tb"><thead><tr>${h.map((x, i) => td(x, i, 'th')).join('')}</tr></thead><tbody>${f.map(q => `<tr>${q.map((x, i) => td(x, i)).join('')}</tr>`).join('')}${pie ? `<tr class="f">${pie.map((x, i) => td(x, i)).join('')}</tr>` : ''}</tbody></table></div>`;
};

/* Dato con su unidad, o "Sin dato" */
const med = (v, u, d = 2) => (nv(v) == null ? 'Sin dato' : F(nv(v), d) + (u ? ' ' + u : ''));

/* Texto pequeño debajo de un valor */
const chi = x => `<br><span class="sm mut" style="font-weight:400">${x}</span>`;

/* Llena el bloque "¿Cómo se obtuvo?": p pasos, f fórmulas, d datos, s supuestos, u unidades, r fuente, a alcance */
const como = (id, x) => {
  $('k-' + id).innerHTML = x
    ? `<ul class="pasos">${x.p
        .filter(Boolean)
        .map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`)
        .join(
          '',
        )}</ul><div class="expl">${x.f ? `<div class="fo tec">${x.f.join('<br>')}</div>` : ''}<div><h4>Datos ingresados</h4><ul>${x.d
        .filter(Boolean)
        .map(y => `<li>${y}</li>`)
        .join('')}</ul></div><div><h4>Supuestos</h4><ul>${x.s
        .filter(Boolean)
        .map(y => `<li>${y}</li>`)
        .join(
          '',
        )}</ul></div><div><h4>Unidades</h4><p>${x.u}</p></div><div><h4>Fuente</h4><p>${x.r}</p></div>${x.a ? `<p class="an"><b>Alcance:</b> ${x.a}</p>` : ''}</div>${x.f ? '<button type="button" class="q sen" data-modo="tecnico" style="margin-top:12px">Ver las fórmulas en modo técnico</button>' : ''}`
    : '<p>Complete los datos para ver el procedimiento.</p>';
};

/* Dibujo del camión. Lo usan Inicio y Residuos */
const truckSvg = (o, id) =>
  `<svg viewBox="0 0 150 80" aria-hidden="true"><ellipse cx="74" cy="74" rx="70" ry="3" fill="#2f3a4c" opacity=".14"/><clipPath id="${id}"><path d="M6 14H98V54H12Z"/></clipPath><rect x="4" y="54" width="138" height="7" rx="2" fill="#5d586b"/><path d="M6 14H98V54H12Z" fill="#fff"/><g clip-path="url(#${id})">${o}</g><path d="M6 14H98V54H12Z" fill="none" stroke="#5d586b" stroke-width="2.6" stroke-linejoin="round"/><path d="M36 15V53M67 15V53" stroke="#5d586b" stroke-width="1.2" opacity=".5"/><path d="M104 57V24a3 3 0 0 1 3-3h18l17 19v17Z" fill="#ffc08e" stroke="#5d586b" stroke-width="2.6" stroke-linejoin="round"/><path d="M111 28h12l11 12h-23Z" fill="#d6f0fb" stroke="#5d586b" stroke-width="1.6"/>${[26, 46, 122].map(c => `<circle cx="${c}" cy="64" r="9" fill="#5d586b"/><circle cx="${c}" cy="64" r="4" fill="#ffdc82"/>`).join('')}</svg>`;
