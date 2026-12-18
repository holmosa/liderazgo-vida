/* Panel CUVICO · Liderómetro VIDA */
(function () {
  const V = window.VIDA, C = window.CALC, G = window.GRAF;
  const $ = (s) => document.querySelector(s);
  const MIN = 5;
  let PIN = "";
  try { PIN = sessionStorage.getItem("lv-pin") || ""; } catch (e) {}
  let DATA = { respuestas: [], empresas: {} };
  const F = { empresa: "*", formal: "*", nivel: "*", pais: "*" };

  async function api(ruta, opts = {}) {
    const r = await fetch("/api/panel/" + ruta, { ...opts, headers: { "Content-Type": "application/json", "x-pin": PIN } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "Error"), { status: r.status });
    return j;
  }

  async function entrar() {
    PIN = $("#pin").value.trim() || PIN;
    try {
      await api("login");
      try { sessionStorage.setItem("lv-pin", PIN); } catch (e) {}
      $("#v-login").classList.add("oculto"); $("#v-panel").classList.remove("oculto");
      await cargar();
    } catch (e) { $("#err-pin").textContent = e.message; }
  }
  $("#b-entrar").onclick = entrar;
  $("#pin").onkeydown = (e) => { if (e.key === "Enter") entrar(); };
  $("#b-salir").onclick = () => { try { sessionStorage.removeItem("lv-pin"); } catch (e) {} location.reload(); };
  $("#b-act").onclick = () => cargar();
  document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
    ["res", "emp", "inst"].forEach((t) => $("#t-" + t).classList.toggle("oculto", t !== b.dataset.t));
  }));

  function normalizar(r) {
    const s = r.res;
    if (s.cultura === undefined || s.personas === undefined) {
      s.personas = C.r1((s.cuad.V + s.cuad.I) / 2); s.hacer = C.r1((s.cuad.D + s.cuad.A) / 2);
      s.cultura = C.culturaDe(s.personas, s.hacer);
    }
    return r;
  }
  async function cargar() {
    $("#t-res").innerHTML = `<div class="cargando"><div class="spinner"></div>Cargando…</div>`;
    DATA = await api("datos");
    DATA.respuestas.forEach(normalizar);
    pintarRes(); pintarEmp(); pintarInst();
  }

  const nombreEmp = (c) => (c ? (DATA.empresas[c] || {}).nombre || c : "General (sin empresa)");
  const contar = (arr, fn) => { const m = {}; arr.forEach((x) => { const k = fn(x); if (k) m[k] = (m[k] || 0) + 1; }); return m; };
  const ordenar = (m, orden) => (orden ? orden.filter((k) => m[k]).map((k) => [k, m[k]]) : Object.entries(m).sort((a, b) => b[1] - a[1]));

  function filtradas() {
    return DATA.respuestas.filter((r) =>
      (F.empresa === "*" || r.empresa === F.empresa) &&
      (F.formal === "*" || r.datos.formal === F.formal) &&
      (F.nivel === "*" || r.datos.nivel === F.nivel) &&
      (F.pais === "*" || r.datos.pais === F.pais));
  }

  function pintarRes() {
    const R = filtradas(), all = DATA.respuestas;
    const opt = (v, t, sel) => `<option value="${G.esc(v)}" ${sel === v ? "selected" : ""}>${G.esc(t)}</option>`;
    const empCods = [...new Set(all.map((r) => r.empresa))];
    let h = `<div class="filtros">
      <div><label>Empresa</label><select data-f="empresa">${opt("*", "Todas", F.empresa)}${empCods.map((c) => opt(c, nombreEmp(c), F.empresa)).join("")}</select></div>
      <div><label>Liderazgo</label><select data-f="formal">${opt("*", "Con y sin cargo", F.formal)}${opt("si", "Con cargo formal", F.formal)}${opt("no", "Sin cargo formal", F.formal)}</select></div>
      <div><label>Nivel</label><select data-f="nivel">${opt("*", "Todos", F.nivel)}${V.DATOS.nivel.map((n) => opt(n, n, F.nivel)).join("")}</select></div>
      <div><label>País</label><select data-f="pais">${opt("*", "Todos", F.pais)}${V.DATOS.pais.map((n) => opt(n, n, F.pais)).join("")}</select></div>
      <div style="margin-left:auto;font-size:12.5px;color:var(--gris)">Total en la base: <b>${all.length}</b></div></div>`;

    const n = R.length, nf = R.filter((r) => r.datos.formal === "si").length;
    h += `<div class="kpis">
      <div class="kpi dest"><small>Personas que lo hicieron</small><b>${n}</b></div>
      <div class="kpi"><small>Con cargo formal</small><b>${nf}</b></div>
      <div class="kpi"><small>Sin cargo formal</small><b>${n - nf}</b></div>
      <div class="kpi"><small>Empresas</small><b>${new Set(R.map((r) => r.empresa)).size}</b></div>
      <div class="kpi"><small>Países</small><b>${new Set(R.map((r) => r.datos.pais)).size}</b></div></div>`;

    const meses = {};
    R.forEach((r) => { const d = new Date(r.fecha), k = d.toLocaleDateString("es-CO", { month: "short", year: "2-digit" }); meses[d.getFullYear() * 100 + d.getMonth()] = [k, ((meses[d.getFullYear() * 100 + d.getMonth()] || [])[1] || 0) + 1]; });
    const mesesArr = Object.keys(meses).sort().slice(-12).map((k) => meses[k]);
    h += `<div class="grid" style="margin-bottom:14px">
      <div class="box c6"><h3>Participación por mes</h3><p class="sub">Cantidad de personas que completaron el Liderómetro.</p>${mesesArr.length ? G.columnas(mesesArr) : "<p class='nota'>Sin datos.</p>"}</div>
      <div class="box c6"><h3>Por empresa</h3><p class="sub">Cantidad de respuestas.</p>${G.barrasH(ordenar(contar(R, (r) => nombreEmp(r.empresa))).slice(0, 8))}</div>
      <div class="box c4"><h3>Por país</h3>${G.barrasH(ordenar(contar(R, (r) => r.datos.pais)))}</div>
      <div class="box c4"><h3>Por nivel</h3>${G.barrasH(ordenar(contar(R.filter((r) => r.datos.formal === "si"), (r) => r.datos.nivel), V.DATOS.nivel))}</div>
      <div class="box c4"><h3>Por años liderando</h3>${G.barrasH(ordenar(contar(R, (r) => r.datos.anios), V.DATOS.anios))}</div></div>`;

    if (n < MIN) {
      h += `<div class="vacio"><i class="ti ti-shield-lock" style="font-size:22px"></i><br>Los resultados se muestran desde ${MIN} respuestas, para cuidar el anonimato. Con este filtro hay ${n}.</div>`;
    } else {
      const avg = (fn) => C.r1(C.prom(R.map(fn)));
      const idx = avg((r) => r.res.indice);
      const sub = {}; V.SUBEJES.forEach((s) => (sub[s.id] = avg((r) => r.res.sub[s.id])));
      const CV = V.CULTURAS_VIDA, pers = avg((r) => r.res.personas), hac = avg((r) => r.res.hacer);
      const zonas = contar(R, (r) => C.zona(r.res.indice).nombre);
      const perf = contar(R, (r) => V.PERFILES[r.res.perfil].nombre);
      const cultCuenta = contar(R, (r) => r.res.cultura);
      const brecha = contar(R, (r) => V.SUBEJES.find((s) => s.id === r.res.brechas[0]).oficial);
      const sombras = V.SOMBRAS.map((s) => [s.nombre, Math.round(R.filter((r) => r.res.sombras[s.id] >= 50).length / n * 100), "#E0562B"]).sort((a, b) => b[1] - a[1]);
      const subRank = V.SUBEJES.map((s) => [s.oficial, sub[s.id], V.CUADRANTES[s.q].color]).sort((a, b) => b[1] - a[1]);
      h += `<div class="grid">
        <div class="box c4"><h3>Índice VIDA promedio</h3><p class="sub">${n} respuestas con este filtro.</p><div style="max-width:280px;margin:0 auto">${G.gauge(idx)}</div>
          ${G.barrasH(["Fortaleza", "Zona media", "Zona de riesgo"].map((z, i) => [z, zonas[z] || 0, ["#6BAA3C", "#F2A007", "#E0562B"][i]]))}</div>
        <div class="box c4"><h3>Rueda VIDA promedio</h3><p class="sub">Promedio de cada práctica.</p><div style="max-width:330px;margin:0 auto">${G.rueda(sub, null, { valores: true })}</div></div>
        <div class="box c4"><h3>Perfiles de liderazgo</h3><p class="sub">Cuadrante dominante de cada persona.</p>${G.barrasH(ordenar(perf), "#08509F")}
          <h3 style="margin-top:18px">Mayor oportunidad</h3><p class="sub">Práctica con más brecha, la más frecuente.</p>${G.barrasH(ordenar(brecha).slice(0, 5), "#FE6106")}</div>
        <div class="box c4"><h3>La cultura que se está creando</h3><p class="sub">Cada punto es una persona. Cuidar a las personas: ${pers.toLocaleString("es-CO")}% · Hacer que las cosas pasen: ${hac.toLocaleString("es-CO")}%.</p><div style="max-width:330px;margin:0 auto">${G.matrizVida(pers, hac, { puntos: R.map((r) => [r.res.personas, r.res.hacer]) })}</div>${G.barrasH(Object.keys(CV).map((k) => [CV[k].nombre, cultCuenta[k] || 0, CV[k].color]))}</div>
        <div class="box c4"><h3>Las culturas que nos habitan</h3><p class="sub">% de personas en las que la sombra podría estar operando (50 o más).</p>${G.barrasH(sombras, "#E0562B", "%")}</div>
        <div class="box c4"><h3>Las 12 prácticas, de mayor a menor</h3><p class="sub">Promedio en %.</p>${G.barrasH(subRank)}</div>
      </div>`;
    }
    $("#t-res").innerHTML = h;
    document.querySelectorAll("[data-f]").forEach((s) => (s.onchange = () => { F[s.dataset.f] = s.value; pintarRes(); }));
  }

  function linkEmp(c) { return location.origin + "/" + (c ? "?e=" + c : ""); }
  function qrImg(txt, size = 4) { const q = qrcode(0, "M"); q.addData(txt); q.make(); return q.createImgTag(size, 0); }

  function pintarEmp() {
    const cuenta = contar(DATA.respuestas, (r) => r.empresa || "_");
    const filas = [["", { nombre: "General (sin empresa)" }], ...Object.entries(DATA.empresas)];
    let h = `<div class="box" style="margin-bottom:14px"><h3>Crear empresa</h3><p class="sub">Cada empresa tiene su propio link y QR. Las respuestas quedan asociadas a ella.</p>
      <div style="display:flex;gap:10px"><input id="in-emp" placeholder="Nombre de la empresa" style="flex:1;font:inherit;font-size:15px;padding:10px 12px;border:1px solid var(--linea);border-radius:10px">
      <button class="btn" id="b-crear" style="width:auto;margin:0;padding:10px 18px;background:var(--azul)">Crear</button></div><div class="err" id="err-emp"></div></div>
      <div class="box"><table class="t"><thead><tr><th>Empresa</th><th>Código</th><th>Respuestas</th><th>Link para participantes</th><th></th></tr></thead><tbody>`;
    filas.forEach(([c, e]) => {
      const k = c || "_";
      h += `<tr><td><b>${G.esc(e.nombre)}</b></td><td>${c || "—"}</td><td>${cuenta[k] || 0}</td>
        <td><a href="${linkEmp(c)}" target="_blank">${linkEmp(c)}</a><div id="qr-${k}"></div></td>
        <td style="white-space:nowrap"><button class="mini" data-qr="${k}" data-c="${c}"><i class="ti ti-qrcode"></i> QR</button>
        <button class="mini" data-copy="${c}"><i class="ti ti-copy"></i> Copiar link</button>
        ${cuenta[k] ? `<button class="mini rojo" data-borrar="${c}"><i class="ti ti-trash"></i> Borrar respuestas</button>` : ""}
        ${c && !cuenta[k] ? `<button class="mini rojo" data-elim="${c}"><i class="ti ti-x"></i> Eliminar</button>` : ""}</td></tr>`;
    });
    h += `</tbody></table></div>`;
    $("#t-emp").innerHTML = h;
    $("#b-crear").onclick = async () => {
      try { const r = await api("empresas", { method: "POST", body: JSON.stringify({ nombre: $("#in-emp").value }) }); DATA.empresas = r.empresas; pintarEmp(); pintarRes(); }
      catch (e) { $("#err-emp").textContent = e.message; }
    };
    document.querySelectorAll("[data-qr]").forEach((b) => (b.onclick = () => {
      const box = $("#qr-" + b.dataset.qr);
      box.innerHTML = box.innerHTML ? "" : `<div class="qrbox">${qrImg(linkEmp(b.dataset.c), 5)}<div class="nota">Proyecta este QR para que lo escaneen desde el celular.</div></div>`;
    }));
    document.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = async () => { try { await navigator.clipboard.writeText(linkEmp(b.dataset.copy)); b.innerHTML = '<i class="ti ti-check"></i> Copiado'; } catch (e) {} }));
    document.querySelectorAll("[data-borrar]").forEach((b) => (b.onclick = async () => {
      const c = b.dataset.borrar;
      if (!confirm(`¿Borrar definitivamente todas las respuestas de "${nombreEmp(c)}"? No se puede deshacer.`)) return;
      await api("respuestas?e=" + encodeURIComponent(c), { method: "DELETE" }); await cargar();
    }));
    document.querySelectorAll("[data-elim]").forEach((b) => (b.onclick = async () => {
      if (!confirm(`¿Eliminar la empresa "${nombreEmp(b.dataset.elim)}"?`)) return;
      try { const r = await api("empresas?e=" + b.dataset.elim, { method: "DELETE" }); DATA.empresas = r.empresas; pintarEmp(); } catch (e) { alert(e.message); }
    }));
  }

  function pintarInst() {
    let h = `<div class="box inst"><h3>Instrumento ${V.VERSION}</h3><p class="sub">Escala de 1 a 7. Las marcadas como <span class="tag">invertida</span> describen una tensión y puntúan al revés (8 − respuesta).</p>
      <div class="it" style="font-weight:600;color:var(--gris)"><span>ID</span><span>Con cargo formal</span><span>Sin cargo formal</span></div>`;
    Object.entries(V.CUADRANTES).forEach(([q, c]) => {
      h += `<h4 style="color:${c.color}">${q} · ${c.nombre}</h4>`;
      V.SUBEJES.filter((s) => s.q === q).forEach((s) => {
        h += `<div style="font-weight:600;font-size:13.5px;margin-top:10px">${s.oficial} <span style="color:var(--gris);font-weight:400">· "${s.corto}" en la rueda · ${s.desc}</span></div>`;
        V.ITEMS_VIDA.filter((it) => it.s === s.id).forEach((it) => (h += `<div class="it"><span class="id">${it.id}${it.inv ? '<span class="tag">invertida</span>' : ""}</span><span>${it.f}</span><span>${it.n}</span></div>`));
        const p = V.PRACTICAS[s.id];
        h += `<div class="it" style="background:var(--bg)"><span class="id">Dieta</span><span><b>${p.nombre}</b> (${p.frecuencia}). ${p.f}</span><span>${p.n}</span></div>`;
      });
    });
    h += `<h4>Las culturas que nos habitan</h4>`;
    V.SOMBRAS.forEach((s) => (h += `<div class="it"><span class="id">${s.nombre}</span><span>${s.f}</span><span>${s.n}</span></div>`));
    h += `<h4>La cultura que se está creando</h4><p class="nota">Se calcula con las mismas respuestas: Cuidar a las personas = promedio de V e I; Hacer que las cosas pasen = promedio de D y A. Corte en ${V.CORTE_CULTURA}%: ${Object.values(V.CULTURAS_VIDA).map((c) => c.nombre).join(", ")}.</p>`;
    $("#t-inst").innerHTML = h + "</div>";
  }

  $("#b-xls").onclick = async () => {
    if (!window.XLSX) return alert("La librería de Excel aún está cargando. Intenta en unos segundos.");
    const { respuestas } = await api("exportar");
    const filas = respuestas.map((r) => {
      const o = { Codigo: r.codigo, Fecha: r.fecha.slice(0, 10), Empresa: nombreEmp(r.empresa), "Cargo formal": r.datos.formal === "si" ? "Sí" : "No",
        Nivel: r.datos.nivel, "Tamaño equipo": r.datos.equipo, "Años liderando": r.datos.anios, Pais: r.datos.pais,
        "Indice VIDA": r.res.indice, Zona: C.zona(r.res.indice).nombre, Perfil: V.PERFILES[r.res.perfil].nombre };
      Object.entries(V.CUADRANTES).forEach(([q, c]) => (o[c.nombre] = r.res.cuad[q]));
      V.SUBEJES.forEach((s) => (o[s.oficial] = r.res.sub[s.id]));
      normalizar(r);
      o["Cuidar a las personas"] = r.res.personas; o["Hacer que las cosas pasen"] = r.res.hacer;
      o["Cultura que está creando"] = V.CULTURAS_VIDA[r.res.cultura].nombre;
      V.SOMBRAS.forEach((s) => (o[s.nombre] = r.res.sombras[s.id]));
      Object.keys(r.resp || {}).sort().forEach((k) => (o["R_" + k] = r.resp[k]));
      return o;
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(filas), "Respuestas");
    const items = [...V.ITEMS_VIDA.map((it) => ({ ID: it.id, Bloque: V.SUBEJES.find((s) => s.id === it.s).oficial, Invertida: it.inv ? "Sí" : "", "Con cargo": it.f, "Sin cargo": it.n })),
      ...V.SOMBRAS.map((s) => ({ ID: s.id, Bloque: s.nombre, Invertida: "", "Con cargo": s.f, "Sin cargo": s.n }))];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(items), "Instrumento");
    XLSX.writeFile(wb, `Liderometro-VIDA-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  if (PIN) entrar();
})();
