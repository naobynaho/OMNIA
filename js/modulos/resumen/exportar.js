/*
  RESUMEN: imprimir, copiar y PDF
  El PDF usa jsPDF 2.5.1 y jspdf-autotable 3.8.2, que se descargan de jsDelivr la
  primera vez que se pulsa el botón. Por eso necesita internet.
*/

/* 1 si el navegador llegó a abrir la impresión */
let imp = 0;

/* Título original de la página */
let tit = '';

/* Prepara la página antes de imprimir */
addEventListener('beforeprint', () => {
  imp = 1;
  if (document.body.dataset.tab !== 'resumen') return;
  document.body.classList.add('imp');
  qa('[data-sp^="s."]').forEach(e => (e.hidden = false));
  tit = document.title;
  document.title = (S.p.n || 'Resumen del proyecto') + ' - OMNIA by Naho';
  drawS();
});

/* La deja como estaba */
addEventListener('afterprint', () => {
  if (!document.body.classList.contains('imp')) return;
  document.body.classList.remove('imp');
  document.title = tit;
  subs();
  drawS();
});

/* Convierte el texto copiado en una tabla que Word y Excel reconocen */
const aTabla = x => {
  let h = '',
    t = 0;
  for (const l of x.split('\n')) {
    if (l.includes('\t')) {
      const c = t ? 'td' : 'th';
      h +=
        (t++ ? '' : '<table border="1" style="border-collapse:collapse">') +
        `<tr>${l
          .split('\t')
          .map(v => `<${c}>${esc(v)}</${c}>`)
          .join('')}</tr>`;
    } else {
      h += (t ? '</table>' : '') + `<p>${esc(l)}</p>`;
      t = 0;
    }
  }
  return h + (t ? '</table>' : '');
};

/* Copia al portapapeles */
const copiar = async x => {
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/plain': new Blob([x], { type: 'text/plain' }),
        'text/html': new Blob([aTabla(x)], { type: 'text/html' }),
      }),
    ]);
  } catch {
    await navigator.clipboard.writeText(x);
  }
};

/* Abre la impresión del navegador */
const imprimir = () => {
  imp = 0;
  try {
    print();
  } catch {}
  setTimeout(() => imp || toast('Este visor no permite imprimir. Use "Descargar PDF" e imprima ese archivo.'), 700);
};

/* Carga un archivo JavaScript externo */
const script = u =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = u;
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });

/* Cambia signos que la letra del PDF no trae */
const lat = s =>
  String(s ?? '')
    .replace(/→/g, '>')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/[−–—]/g, '-')
    .replace(/Σ/g, 'Suma de')
    .replace(/₡/g, 'CRC ')
    .replace(/€/g, 'EUR ')
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

/* Texto de un elemento, listo para el PDF */
const txt = e => {
  const c = e.cloneNode(true);
  c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
  return c.textContent.split('\n').map(lat).filter(Boolean).join('\n');
};

/* Convierte un gráfico SVG en imagen */
const foto = s =>
  new Promise((ok, no) => {
    const c = s.cloneNode(true),
      b = s.viewBox.baseVal,
      w = b?.width || s.clientWidth,
      h = b?.height || s.clientHeight;
    if (!w || !h) return no();
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('width', w);
    c.setAttribute('height', h);
    c.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
    const i = new Image(),
      k = Math.min(2.5, 5000 / w);
    i.onload = () => {
      const v = document.createElement('canvas');
      v.width = w * k;
      v.height = h * k;
      const g = v.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, v.width, v.height);
      g.drawImage(i, 0, 0, v.width, v.height);
      ok({ d: v.toDataURL('image/jpeg', 0.9), w, h });
    };
    i.onerror = no;
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
  });

/* Arma el PDF a partir de lo que muestra el resumen */
async function hacerPdf() {
  const sp = qa('[data-sp^="s."]');
  if (!window.jspdf?.jsPDF) {
    await script('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
    await script('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js');
  }
  const d = new jspdf.jsPDF({ unit: 'mm', format: 'letter' }),
    W = 215.9,
    X = 16,
    A = W - 2 * X,
    B = 262;
  let y = 20;
  const sal = h => {
      if (y + h > B) {
        d.addPage();
        y = 18;
      }
    },
    par = (t, z = 10, b = 0, c = [51, 48, 61], x = X, w = A) => {
      if (!t) return;
      d.setFont('helvetica', b ? 'bold' : 'normal');
      d.setFontSize(z);
      d.setTextColor(...c);
      for (const l of d.splitTextToSize(t, w)) {
        sal(z * 0.45);
        d.text(l, x, y);
        y += z * 0.45;
      }
      y += 1.6;
    };
  const tabla = (h, b, f) => {
    d.autoTable({
      startY: y,
      head: h ? [h] : undefined,
      body: b,
      margin: { left: X, right: X, bottom: 18 },
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 1.5,
        textColor: [51, 48, 61],
        lineColor: [225, 223, 231],
        lineWidth: { top: 0.15 },
        overflow: 'linebreak',
      },
      headStyles: { fontStyle: 'bold', fillColor: [255, 243, 205] },
      columnStyles: f,
    });
    y = d.lastAutoTable.finalY + 5;
  };
  d.setFillColor(255, 220, 130);
  d.rect(0, 0, W, 5, 'F');
  d.setFillColor(93, 88, 107);
  for (let x = -4; x < W; x += 9) {
    d.triangle(x, 5, x + 4.5, 5, x + 3.5, 0, 'F');
    d.triangle(x + 4.5, 5, x + 8, 0, x + 3.5, 0, 'F');
  }
  par('OMNIA by Naho', 11, 1, [93, 88, 107]);
  y += 2;
  par(lat(S.p.n || 'Resumen del proyecto'), 20, 1);
  const f0 = qa('#z-f .fi>div').map(r => [txt(r.children[0]), txt(r.children[1])]);
  par(f0.map(r => r.join(': ')).join('   |   '), 9.5, 0, [98, 94, 112]);
  y += 2;
  const oc = sp.map(e => e.hidden);
  sp.forEach(e => (e.hidden = false));
  drawS();
  try {
    const go = async e => {
      if (e.hidden || e.matches('.ej,.btn,button,.key,.st,.sen') || (!tec() && e.classList.contains('tec'))) return;
      const t = e.tagName;
      if (t === 'H2') {
        y += 3;
        sal(16);
        par(txt(e), 15, 1);
        return;
      }
      if (t === 'H3' || t === 'H4') {
        sal(14);
        y += 1;
        par(txt(e), t === 'H3' ? 11.5 : 9.5, 1);
        return;
      }
      if (t === 'P' || e.classList.contains('fo')) {
        par(txt(e), 9, 0, e.classList.contains('mut') ? [98, 94, 112] : undefined);
        return;
      }
      if (t === 'DL') {
        tabla(
          null,
          [...e.children].map(r => [txt(r.children[0]), txt(r.children[1])]),
          { 0: { cellWidth: A * 0.42 }, 1: { fontStyle: 'bold', halign: 'right' } },
        );
        return;
      }
      if (t === 'TABLE') {
        const R = [...e.rows].map(r => [...r.cells]),
          n = R[0].length,
          cs = {};
        for (let i = 0; i < n; i++) if (!R[0][i].classList.contains('l')) cs[i] = { halign: 'right' };
        tabla(
          R[0].map((c, i) => ({ content: txt(c), styles: cs[i] || {} })),
          R.slice(1).map(r => r.map(txt)),
          cs,
        );
        return;
      }
      if (e.classList.contains('kp')) {
        const c = [...e.children].map(x => [...x.children].map(txt)),
          a = [];
        for (let i = 0; i < c.length; i += 3) a.push(c.slice(i, i + 3).map(x => x[0] + '\n' + x[1] + '\n' + x[2]));
        d.autoTable({
          startY: y,
          body: a,
          margin: { left: X, right: X },
          theme: 'grid',
          styles: {
            font: 'helvetica',
            fontSize: 9.5,
            cellPadding: 3,
            textColor: [51, 48, 61],
            lineColor: [255, 255, 255],
            lineWidth: 1.2,
            fillColor: [255, 243, 205],
          },
        });
        y = d.lastAutoTable.finalY + 5;
        return;
      }
      if (e.classList.contains('pasos')) {
        tabla(
          null,
          [...e.children].map(r => [txt(r.children[0]), txt(r.children[1])]),
          { 0: { cellWidth: A * 0.66 }, 1: { fontStyle: 'bold', halign: 'right' } },
        );
        return;
      }
      if (e.classList.contains('rev')) {
        tabla(
          null,
          [...e.children].map(r => [
            txt(r.children[0]),
            txt(
              r.children[1].firstChild.nodeType === 3
                ? Object.assign(document.createElement('i'), { textContent: r.children[1].firstChild.textContent })
                : r.children[1],
            ) +
              '\n' +
              txt(r.querySelector('small')),
          ]),
          { 0: { cellWidth: 22, fontStyle: 'bold' } },
        );
        return;
      }
      if (t === 'UL') {
        [...e.children].forEach(l => par('- ' + txt(l), 9));
        return;
      }
      if (t === 'svg') {
        try {
          const i = await foto(e),
            h = Math.min(105, (A * i.h) / i.w),
            w = (h * i.w) / i.h;
          sal(h + 4);
          d.addImage(i.d, 'JPEG', X, y, w, h);
          y += h + 6;
        } catch {}
        return;
      }
      if (e.id === 'z-gan') {
        const R = RR,
          D_ = R.D || 1,
          x0 = X + 58,
          an = A - 58;
        R.L.forEach(x => {
          sal(7);
          d.setFont('helvetica', 'normal');
          d.setFontSize(8.5);
          d.setTextColor(51, 48, 61);
          d.text(d.splitTextToSize(lat(x.c + '. ' + x.n), 54)[0] || '', X, y + 3.6);
          d.setFillColor(...(x.k ? [236, 184, 160] : [174, 203, 243]));
          d.roundedRect(x0 + (x.IC / D_) * an, y, Math.max(0.8, (x.d / D_) * an), 4.8, 1, 1, 'F');
          y += 6.4;
        });
        y += 1;
        par(`Escala: 0 a ${x1(R.D)} ${u1()[1]}. En terracota, las actividades críticas.`, 8.5, 0, [98, 94, 112]);
        return;
      }
      for (const c of [...e.children]) await go(c);
    };
    for (const [i, s] of sp.entries()) {
      if (i) {
        d.addPage();
        y = 20;
      }
      await go(s);
    }
  } finally {
    sp.forEach((e, i) => (e.hidden = oc[i]));
    drawS();
  }
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    d.setPage(i);
    d.setFont('helvetica', 'normal');
    d.setFontSize(8);
    d.setTextColor(98, 94, 112);
    d.text('Estimación orientativa. No sustituye planos, especificaciones ni validación profesional.', X, 272);
    d.text(`${i} de ${n}`, W - X, 272, { align: 'right' });
  }
  return d.output('blob');
}

/* Botón "Descargar PDF" */
async function pdf(b) {
  b.disabled = true;
  const t = b.textContent;
  b.textContent = 'Preparando…';
  const n =
    (sa0(S.p.n)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'proyecto') + '-omnia.pdf';
  try {
    const f = await hacerPdf();
    let g = null;
    try {
      g = await Promise.race([window.claude?.use?.('downloads'), new Promise(r => setTimeout(r, 8000, null))]);
    } catch {}
    if (g) {
      await g.save({ filename: n, data: f });
      toast('PDF listo.');
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = n;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
      toast('PDF listo. Búsquelo en sus descargas.');
    }
  } catch (e) {
    console.error(e);
    toast('No se pudo crear el PDF. Revise la conexión a internet o use "Imprimir".');
  }
  b.disabled = false;
  b.textContent = t;
}
