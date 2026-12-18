/* Gráficos SVG del Liderómetro VIDA (compartidos por el reporte y el panel). */
(function () {
  const V = window.VIDA;
  const F = "font-family=\"Rubik, Arial, sans-serif\"";
  const pt = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const fx = (n) => Math.round(n * 100) / 100;
  function arco(cx, cy, r0, r1, a0, a1) {
    const [x0, y0] = pt(cx, cy, r1, a0), [x1, y1] = pt(cx, cy, r1, a1), [x2, y2] = pt(cx, cy, r0, a1), [x3, y3] = pt(cx, cy, r0, a0);
    const l = a1 - a0 > Math.PI ? 1 : 0;
    return `M${fx(x0)} ${fx(y0)}A${r1} ${r1} 0 ${l} 1 ${fx(x1)} ${fx(y1)}L${fx(x2)} ${fx(y2)}A${r0} ${r0} 0 ${l} 0 ${fx(x3)} ${fx(y3)}Z`;
  }
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  function gauge(valor, etiqueta = "Índice VIDA") {
    const cx = 120, cy = 122, v = Math.max(0, Math.min(100, valor));
    const col = v >= 85 ? "#4E8F25" : v >= 58 ? "#08509F" : "#D4471F";
    let s = `<svg viewBox="0 0 240 142" width="100%" role="img" aria-label="${etiqueta} ${Math.round(v)}%">`;
    [[0, 58, "#F4B4A6"], [58, 85, "#FAD58A"], [85, 100, "#A9D98B"]].forEach(([a, b, c]) => {
      s += `<path d="${arco(cx, cy, 103, 110, Math.PI + (a / 100) * Math.PI + 0.012, Math.PI + (b / 100) * Math.PI - 0.012)}" fill="${c}"/>`;
    });
    s += `<path d="${arco(cx, cy, 74, 97, Math.PI, 2 * Math.PI)}" fill="#EDF1F5"/>`;
    if (v > 0.5) s += `<path d="${arco(cx, cy, 74, 97, Math.PI, Math.PI + (v / 100) * Math.PI)}" fill="${col}"/>`;
    const [tx, ty] = pt(cx, cy, 85.5, Math.PI + (v / 100) * Math.PI);
    s += `<circle cx="${fx(tx)}" cy="${fx(ty)}" r="6" fill="#fff" stroke="${col}" stroke-width="3"/>`;
    s += `<text x="${cx}" y="${cy - 14}" text-anchor="middle" ${F} font-size="38" font-weight="700" fill="${col}">${Math.round(v)}%</text>`;
    s += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" ${F} font-size="12" fill="#5B6672">${etiqueta}</text>`;
    [[58, "58"], [85, "85"]].forEach(([z, t]) => { const [x, y] = pt(cx, cy, 118, Math.PI + (z / 100) * Math.PI); s += `<text x="${fx(x)}" y="${fx(y)}" text-anchor="middle" ${F} font-size="9" fill="#5B6672">${t}</text>`; });
    return s + "</svg>";
  }

  // Rueda VIDA: 12 pétalos con el puntaje de cada subeje; línea punteada = referencia.
  function rueda(sub, ref, opts = {}) {
    const W = 340, cx = 170, cy = 170, r0 = 40, rm = 114, st = (2 * Math.PI) / 12;
    let s = `<svg viewBox="0 0 ${W} ${W}" width="100%" role="img" aria-label="Rueda VIDA">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${rm}" fill="none" stroke="#DCE2EA"/>`;
    [0.58, 0.85].forEach((z) => (s += `<circle cx="${cx}" cy="${cy}" r="${r0 + (rm - r0) * z}" fill="none" stroke="#DCE2EA" stroke-dasharray="2 3"/>`));
    V.SUBEJES.forEach((se, i) => {
      const a0 = -Math.PI / 2 + i * st + 0.03, a1 = a0 + st - 0.06, col = V.CUADRANTES[se.q].color;
      s += `<path d="${arco(cx, cy, r0, rm, a0, a1)}" fill="${V.CUADRANTES[se.q].claro}"/>`;
      const v = Math.max(0, Math.min(100, sub[se.id] || 0));
      s += `<path d="${arco(cx, cy, r0, r0 + (rm - r0) * v / 100, a0, a1)}" fill="${col}"/>`;
      const am = a0 + (a1 - a0) / 2, [lx, ly] = pt(cx, cy, rm + 20, am);
      let rot = (am * 180) / Math.PI + 90;
      if (rot > 90 && rot < 270) rot -= 180;
      s += `<text x="${fx(lx)}" y="${fx(ly)}" transform="rotate(${fx(rot)} ${fx(lx)} ${fx(ly)})" text-anchor="middle" dominant-baseline="middle" ${F} font-size="10" fill="#262626">${se.corto}</text>`;
      if (opts.valores) {
        const [vx, vy] = pt(cx, cy, r0 + (rm - r0) * Math.max(v, 30) / 100 - 11, am);
        s += `<text x="${fx(vx)}" y="${fx(vy)}" text-anchor="middle" dominant-baseline="middle" ${F} font-size="9.5" font-weight="600" fill="#fff">${Math.round(v)}</text>`;
      }
    });
    if (ref) {
      let d = "";
      V.SUBEJES.forEach((se, i) => {
        const a = -Math.PI / 2 + i * st + st / 2, [x, y] = pt(cx, cy, r0 + (rm - r0) * (ref[se.id] || 0) / 100, a);
        d += (i ? "L" : "M") + fx(x) + " " + fx(y);
      });
      s += `<path d="${d}Z" fill="none" stroke="#262626" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${r0 - 4}" fill="#fff"/>`;
    ["V", "I", "D", "A"].forEach((q, i) => {
      const a = -Math.PI / 2 + (i * 3 + 1.5) * st, [x, y] = pt(cx, cy, 18, a);
      s += `<text x="${fx(x)}" y="${fx(y)}" text-anchor="middle" dominant-baseline="middle" ${F} font-size="15" font-weight="700" fill="${V.CUADRANTES[q].color}">${q}</text>`;
    });
    return s + "</svg>";
  }

  // Barras por subeje agrupadas por cuadrante (HTML).
  function barrasSubejes(sub, ref) {
    let h = "";
    Object.entries(V.CUADRANTES).forEach(([q, c]) => {
      const qv = window.CALC.r1(window.CALC.prom(V.SUBEJES.filter((s) => s.q === q).map((s) => sub[s.id])));
      h += `<div class="cuad"><div class="cuad-h" style="color:${c.color}"><span class="cuad-letra" style="background:${c.color}">${q}</span>${c.nombre}<b>${Math.round(qv)}%</b></div>`;
      V.SUBEJES.filter((s) => s.q === q).forEach((s) => {
        const v = sub[s.id];
        h += `<div class="sb"><div class="sb-t"><span>${s.oficial}</span><b>${Math.round(v)}</b></div>
          <div class="trk"><div class="bar" style="width:${v}%;background:${c.color}"></div>${ref ? `<div class="ref" style="left:${ref[s.id]}%"></div>` : ""}</div>
          <div class="sb-d">${s.desc}</div></div>`;
      });
      h += "</div>";
    });
    return h;
  }

  function barrasSombras(sombras, umbral = 50) {
    const lista = V.SOMBRAS.map((s) => [s, sombras[s.id]]).sort((a, b) => b[1] - a[1]);
    let h = `<div class="sombras">`;
    lista.forEach(([s, v]) => {
      const on = v >= umbral;
      h += `<div class="sb ${on ? "" : "apagada"}"><div class="sb-t"><span>${s.nombre}</span><b>${v}</b></div>
        <div class="trk"><div class="bar" style="width:${Math.max(v, 1)}%;background:${on ? "#E0562B" : "#C3CBD6"}"></div><div class="umbral" style="left:${umbral}%"></div></div>
        ${on ? `<div class="sb-d"><i>"${s.frase}"</i> ${s.podria}</div>` : ""}</div>`;
    });
    return h + "</div>";
  }

  // Matriz de la cultura que se está creando: Cuidar a las personas (V+I) x Hacer que las cosas pasen (D+A).
  // Escala por tramos: 14 a 70 ocupa la mitad baja/izquierda, 70 a 100 la mitad alta/derecha.
  function matrizVida(personas, hacer, opts = {}) {
    const W = 340, H = 330, ml = 30, mr = 8, mt = 8, mb = 30, gw = W - ml - mr, gh = H - mt - mb;
    const K = V.CORTE_CULTURA, esc = (v) => (v <= K ? Math.max(0, (v - 14) / (K - 14)) * 0.5 : 0.5 + Math.min(1, (v - K) / (100 - K)) * 0.5);
    const X = (v) => ml + esc(v) * gw, Y = (v) => mt + gh - esc(v) * gh;
    const C = V.CULTURAS_VIDA, act = opts.puntos ? null : window.CALC.culturaDe(personas, hacer);
    const cel = { presion: [0, 0], vida: [1, 0], diaadia: [0, 1], comodidad: [1, 1] };
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Cultura que se está creando">`;
    const partir = (t, n) => { const w = t.split(" "), l = [""]; w.forEach((p) => { if ((l[l.length - 1] + " " + p).trim().length > n) l.push(p); else l[l.length - 1] = (l[l.length - 1] + " " + p).trim(); }); return l; };
    Object.entries(cel).forEach(([k, [cx, cy]]) => {
      const x = ml + cx * gw / 2, y = mt + cy * gh / 2, on = !act || act === k, cxm = fx(x + gw / 4), op = on ? 1 : 0.6;
      s += `<rect x="${x + 3}" y="${y + 3}" width="${gw / 2 - 6}" height="${gh / 2 - 6}" rx="12" fill="${C[k].claro}" ${act === k ? `stroke="${C[k].color}" stroke-width="2.5"` : ""} opacity="${on ? 1 : 0.55}"/>`;
      const nom = C[k].nombre.replace(/^Cultura /, ""), lema = partir(C[k].lema, 22);
      const lineas = [["Cultura", 10, 500], [nom, 14, 700], ...lema.map((l) => [l, 10, 400])];
      const alto = 14 + 17 + lema.length * 13;
      let ty = cy === 0 ? y + 22 : y + gh / 2 - 10 - alto + 12;
      lineas.forEach(([t, fs, fw], i) => { s += `<text x="${cxm}" y="${fx(ty)}" text-anchor="middle" ${F} font-size="${fs}" font-weight="${fw}" fill="${C[k].oscuro}" opacity="${op}">${t}</text>`; ty += i === 0 ? 17 : i === 1 ? 15 : 13; });
    });
    s += `<text x="${ml + gw / 2}" y="${H - 8}" text-anchor="middle" ${F} font-size="11" font-weight="600" fill="#5B6672">Cuidar a las personas →</text>`;
    s += `<text x="12" y="${mt + gh / 2}" transform="rotate(-90 12 ${mt + gh / 2})" text-anchor="middle" ${F} font-size="11" font-weight="600" fill="#5B6672">Hacer que las cosas pasen →</text>`;
    s += `<text x="${ml + gw / 2}" y="${H - 21}" text-anchor="middle" ${F} font-size="9" fill="#8A94A0">70</text>`;
    if (opts.puntos) {
      opts.puntos.forEach(([p, h]) => (s += `<circle cx="${fx(X(p))}" cy="${fx(Y(h))}" r="5" fill="#262626" fill-opacity="0.55" stroke="#fff" stroke-width="1.2"/>`));
    } else {
      const px = X(personas), py = Y(hacer);
      s += `<circle cx="${fx(px)}" cy="${fx(py)}" r="10" fill="#262626" stroke="#fff" stroke-width="3"/>`;
      s += `<text x="${fx(px + (px > W - 70 ? -15 : 15))}" y="${fx(py + 4)}" text-anchor="${px > W - 70 ? "end" : "start"}" ${F} font-size="12" font-weight="700" fill="#262626">Tú hoy</text>`;
    }
    return s + "</svg>";
  }

  // Barras horizontales simples (panel).
  function barrasH(items, color = "#08509F", sufijo = "") {
    const max = Math.max(1, ...items.map((i) => i[1]));
    return items.map(([k, v, c]) => `<div class="bh"><span class="bh-k">${esc(k)}</span><div class="bh-t"><div class="bh-b" style="width:${(v / max) * 100}%;background:${c || color}"></div></div><b>${typeof v === "number" ? (Math.round(v * 10) / 10).toLocaleString("es-CO") : v}${sufijo}</b></div>`).join("");
  }

  // Columnas por mes (panel).
  function columnas(items, color = "#08509F") {
    const W = 560, H = 180, m = 26, n = Math.max(items.length, 1), bw = Math.min(46, (W - 2 * m) / n - 8), max = Math.max(1, ...items.map((i) => i[1]));
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
    s += `<line x1="${m}" y1="${H - 28}" x2="${W - m}" y2="${H - 28}" stroke="#DCE2EA"/>`;
    items.forEach(([k, v], i) => {
      const x = m + (i + 0.5) * ((W - 2 * m) / n) - bw / 2, h = ((H - 60) * v) / max;
      s += `<rect x="${fx(x)}" y="${fx(H - 28 - h)}" width="${fx(bw)}" height="${fx(h)}" rx="4" fill="${color}"/>`;
      s += `<text x="${fx(x + bw / 2)}" y="${fx(H - 34 - h)}" text-anchor="middle" ${F} font-size="12" font-weight="600" fill="#262626">${v}</text>`;
      s += `<text x="${fx(x + bw / 2)}" y="${H - 10}" text-anchor="middle" ${F} font-size="11" fill="#5B6672">${esc(k)}</text>`;
    });
    return s + "</svg>";
  }

  window.GRAF = { gauge, rueda, barrasSubejes, barrasSombras, matrizVida, barrasH, columnas, esc };
})();
