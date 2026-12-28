/*
  INICIO: dibujo de la obra
  Ilustración SVG de la portada. Solo se dibuja una vez.
*/

{
  const nube = (x, y, s) =>
      `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="30" cy="30" r="24"/><circle cx="66" cy="20" r="32"/><circle cx="104" cy="32" r="22"/><rect x="8" y="30" width="118" height="24" rx="12"/></g>`,
    edif = (x, w, h, c) =>
      `<rect x="${x}" y="${500 - h}" width="${w}" height="${h}" fill="${c}"/>` +
      Array.from({ length: Math.floor(h / 38) }, (_, i) =>
        Array.from(
          { length: Math.floor(w / 30) },
          (_, j) =>
            `<rect x="${x + 11 + j * 30}" y="${512 - h + i * 38}" width="15" height="20" rx="2" fill="#fff" opacity=".6"/>`,
        ).join(''),
      ).join(''),
    torre = (x, f) => {
      let z = '';
      for (let y = 120; y < 500; y += 30) z += `M${x - 14} ${y}L${x + 14} ${y + 30}M${x + 14} ${y}L${x - 14} ${y + 30}`;
      let b = '';
      for (let i = 0; i < 11; i++) b += `M${f * (16 + i * 24)} 0L${f * (28 + i * 24)} -20L${f * (40 + i * 24)} 0`;
      return `<g stroke="#efb95e" stroke-width="5" fill="none"><path d="M${x - 14} 118V500M${x + 14} 118V500${z}"/><g transform="translate(${x} 108)"><path d="M${f * -90} 0H${f * 290}M${f * 20} -20H${f * 280}${b}" stroke-width="4"/><path d="M0 -62L${f * 200} -20M0 -62L${f * -84} 0M0 -62V0" stroke="#5d586b" stroke-width="2.5"/></g></g><rect x="${x - 20}" y="106" width="40" height="34" rx="5" fill="#ffc08e"/><rect x="${x + (f > 0 ? -2 : -14)}" y="112" width="16" height="16" rx="2" fill="#d6f0fb"/><rect x="${x - f * 88 - 18}" y="104" width="36" height="32" rx="4" fill="#8aa3bf"/><path d="M${x + f * 210} 108V${f > 0 ? 232 : 206}" stroke="#5d586b" stroke-width="2.5"/>`;
    };
  let ob = '';
  for (let i = 0; i < 3; i++) {
    ob += `<rect x="1030" y="${290 + i * 70}" width="300" height="13" fill="#d7a98c"/>`;
    for (let j = 0; j < 4; j++)
      ob += `<rect x="${1042 + j * 88}" y="${303 + i * 70}" width="13" height="57" fill="#e9c3a8"/>`;
  }
  for (let r = 0; r < 5; r++)
    for (let j = 0; j < 3; j++)
      ob += `<rect x="${1056 + j * 25 - (r % 2 ? 0 : 0)}" y="${489 - r * 11}" width="23.5" height="10" fill="${(r + j) % 3 ? '#c9d5de' : '#b7c6d2'}"/>`;
  const val = x =>
      `<g transform="translate(${x} 0)"><path d="M18 470V556M132 470V556" stroke="#a7b1bf" stroke-width="8"/><g><rect y="466" width="150" height="26" rx="4" fill="#fff"/><rect y="504" width="150" height="22" rx="4" fill="#fff"/><path d="M8 492 26 466h24L32 492ZM56 492 74 466h24L80 492ZM104 492l18-26h24l-18 26ZM8 526l15-22h24L32 526ZM56 526l15-22h24L80 526ZM104 526l15-22h24l-15 22Z" fill="#f7a07c"/></g><circle cx="18" cy="456" r="11" fill="#ffc08e"/><circle cx="132" cy="456" r="11" fill="#ffc08e"/><circle cx="18" cy="456" r="5" fill="#fff"/><circle cx="132" cy="456" r="5" fill="#fff"/></g>`,
    cono = x =>
      `<path d="M${x - 17} 548 ${x - 4} 494h8l13 54Z" fill="#f7a07c"/><path d="M${x - 11.5} 526l3-13h17l3 13Z" fill="#fff"/><rect x="${x - 25}" y="546" width="50" height="9" rx="4" fill="#ef8a63"/>`;
  let bl = '';
  [
    [0, 3],
    [1, 2],
    [2, 1],
  ].forEach(([r, n]) => {
    for (let j = 0; j < n; j++)
      bl += `<g transform="translate(${902 + j * 46 + r * 23} ${528 - r * 27})"><rect width="44" height="25" rx="3" fill="#b7c6d2"/><rect x="6" y="6" width="13" height="13" rx="2" fill="#8ea1b1"/><rect x="25" y="6" width="13" height="13" rx="2" fill="#8ea1b1"/></g>`;
  });
  const carga = `<path d="M6 30C24 10 40 22 52 12S86 14 98 26V54H12Z" fill="#fbd9a0"/><path d="M52 12S86 14 98 26V54H70C74 38 66 22 52 12Z" fill="#f3c47f"/>`;
  $('scene').innerHTML =
    `<circle cx="1130" cy="120" r="54" fill="#fff3c9"/>${nube(250, 60, 1)}${nube(1010, 170, 0.8)}${nube(30, 210, 0.7)}${nube(700, 250, 0.6)}<g opacity=".75">${edif(0, 110, 170, '#b5daf0')}${edif(118, 90, 240, '#c6e4f5')}${edif(400, 120, 150, '#c6e4f5')}${edif(528, 86, 205, '#b5daf0')}${edif(800, 104, 190, '#c6e4f5')}${edif(912, 96, 130, '#b5daf0')}${edif(1346, 94, 220, '#c6e4f5')}</g>${torre(320, -1)}${torre(1170, 1)}${ob}<path d="M0 492C160 470 300 505 480 492S820 478 1000 494 1320 480 1440 494V560H0Z" fill="#f6dcae"/><path d="M560 552c40-58 74-72 100-72s60 24 92 72Z" fill="#fbd08f" transform="translate(-190 4)"/><path d="M660 480c26 0 60 24 92 72h-56c0-34-12-56-36-72Z" fill="#f0b96c" transform="translate(-190 4)"/>${bl}<rect y="552" width="1440" height="68" fill="#a9b2c0"/><path d="M0 588H1440" stroke="#ffeeb5" stroke-width="5" stroke-dasharray="46 34"/><g transform="translate(610 446) scale(1.72)">${truckSvg(carga, 'hc').replace('<svg viewBox="0 0 150 80"', '<svg width="150" height="80" viewBox="0 0 150 80"')}</g>${val(196)}${cono(568)}${cono(1072)}${cono(1120)}`;
}
