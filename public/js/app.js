/* Liderómetro VIDA · flujo del test y reporte */
(function () {
  const V = window.VIDA, C = window.CALC, G = window.GRAF;
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const EMPRESA = (params.get("e") || "").toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const LS = "lvida-progreso";
  const st = { empresa: EMPRESA, empresaNombre: "", datos: {}, resp: {}, i: 0, items: V.ordenItems() };

  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  function mostrar(id) {
    document.querySelectorAll("#app > section").forEach((s) => s.classList.add("oculto"));
    $(id).classList.remove("oculto");
    window.scrollTo(0, 0);
  }

  async function api(ruta, opts = {}) {
    const r = await fetch("/api/" + ruta, { headers: { "Content-Type": "application/json" }, ...opts });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Error de conexión");
    return j;
  }

  /* ---------- Inicio ---------- */
  async function iniciar() {
    const codigo = (params.get("r") || "").toUpperCase();
    if (codigo) return verReporte(codigo);
    if (EMPRESA) {
      try { const e = await api("empresa?e=" + EMPRESA); st.empresaNombre = e.nombre; $("#ini-empresa").textContent = e.nombre; } catch (e) {}
    }
    const prev = ls.get(LS);
    if (prev && prev.empresa === EMPRESA && prev.resp && Object.keys(prev.resp).length) {
      Object.assign(st, { datos: prev.datos, resp: prev.resp, i: prev.i || 0 });
      $("#b-comenzar").textContent = "Continuar donde quedé";
    }
    mostrar("#s-inicio");
  }
  $("#b-comenzar").onclick = () => { if (Object.keys(st.resp).length && st.datos.formal) { mostrar("#s-preg"); pintarPregunta(); } else { pintarDatos(); mostrar("#s-datos"); } };
  $("#b-tengo-codigo").onclick = () => $("#caja-codigo").classList.toggle("oculto");
  $("#b-ver-codigo").onclick = () => {
    const c = $("#in-codigo").value.trim().toUpperCase();
    if (!/^VIDA-[A-Z0-9]{4}$/.test(c)) { $("#err-codigo").textContent = "Escribe el código completo, por ejemplo VIDA-7K3P."; return; }
    verReporte(c);
  };
  $("#in-codigo").oninput = () => ($("#err-codigo").textContent = "");

  /* ---------- Datos ---------- */
  function pintarDatos() {
    ["nivel", "equipo", "anios", "pais"].forEach((k) => {
      const box = document.querySelector(`[data-campo="${k}"]`);
      if (!box.children.length) box.innerHTML = V.DATOS[k].map((v) => `<button class="chip" data-v="${G.esc(v)}">${v}</button>`).join("");
    });
    document.querySelectorAll("#s-datos .chips").forEach((box) => {
      const k = box.dataset.campo;
      box.querySelectorAll(".chip").forEach((b) => {
        b.classList.toggle("on", st.datos[k] === b.dataset.v);
        b.onclick = () => {
          st.datos[k] = b.dataset.v;
          box.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
          if (k === "formal") toggleFormal();
          $("#err-datos").textContent = "";
        };
      });
    });
    toggleFormal();
  }
  function toggleFormal() {
    document.querySelectorAll(".solo-formal").forEach((e) => e.classList.toggle("oculto", st.datos.formal !== "si"));
  }
  $("#b-datos").onclick = () => {
    const d = st.datos, falta = [];
    if (!d.formal) falta.push("si ejerces liderazgo formal");
    if (d.formal === "si" && !d.nivel) falta.push("tu nivel");
    if (d.formal === "si" && !d.equipo) falta.push("el tamaño de tu equipo");
    if (!d.anios) falta.push("tus años liderando");
    if (!d.pais) falta.push("tu país");
    if (falta.length) { $("#err-datos").textContent = "Falta elegir " + falta.join(", ") + "."; return; }
    if (d.formal === "no") { delete d.nivel; delete d.equipo; }
    guardarProgreso();
    mostrar("#s-preg");
    pintarPregunta();
  };

  /* ---------- Preguntas ---------- */
  function guardarProgreso() { ls.set(LS, { empresa: st.empresa, datos: st.datos, resp: st.resp, i: st.i }); }
  function pintarPregunta() {
    const it = st.items[st.i], n = st.items.length, formal = st.datos.formal === "si";
    $("#p-num").textContent = `Afirmación ${st.i + 1} de ${n}`;
    $("#p-pct").textContent = Math.round((st.i / n) * 100) + "%";
    $("#p-bar").style.width = (st.i / n) * 100 + "%";
    const esCult = it.tipo === "cultura";
    $("#p-tipo").textContent = esCult ? "¿Qué tanto describe a tu equipo?" : "¿Con qué frecuencia te pasa?";
    $("#p-txt").textContent = formal ? it.f : it.n;
    const esc = V.ESCALA;
    $("#p-l1").textContent = esc[0]; $("#p-l4").textContent = esc[3]; $("#p-l7").textContent = esc[6];
    const val = st.resp[it.id];
    $("#p-escala").innerHTML = [1, 2, 3, 4, 5, 6, 7].map((v) => `<button data-v="${v}" class="${val === v ? "on" : ""}" aria-label="${v}">${v}</button>`).join("");
    $("#p-escala").querySelectorAll("button").forEach((b) => (b.onclick = () => responder(+b.dataset.v)));
    $("#b-atras").style.visibility = "visible";
    $("#b-sig").classList.toggle("oculto", !val);
  }
  let bloqueo = false;
  function responder(v) {
    if (bloqueo) return;
    const it = st.items[st.i];
    st.resp[it.id] = v;
    $("#p-escala").querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.v === v));
    bloqueo = true;
    setTimeout(() => { bloqueo = false; avanzar(); }, 230);
  }
  function avanzar() {
    if (st.i < st.items.length - 1) { st.i++; guardarProgreso(); pintarPregunta(); }
    else { guardarProgreso(); enviar(); }
  }
  $("#b-sig").onclick = () => { if (st.resp[st.items[st.i].id]) avanzar(); };
  $("#b-atras").onclick = () => {
    if (st.i === 0) { pintarDatos(); mostrar("#s-datos"); return; }
    st.i--; pintarPregunta();
  };

  /* ---------- Envío ---------- */
  async function enviar() {
    const faltan = st.items.filter((it) => !st.resp[it.id]);
    if (faltan.length) { st.i = st.items.indexOf(faltan[0]); pintarPregunta(); return; }
    mostrar("#s-enviando");
    const res = C.calcular(st.resp, st.datos);
    const fecha = new Date().toISOString();
    let codigo = null;
    try {
      const r = await api("respuestas", { method: "POST", body: JSON.stringify({ empresa: st.empresa, datos: st.datos, resp: st.resp, res, version: V.VERSION }) });
      codigo = r.codigo;
    } catch (e) {
      $("#env-txt").innerHTML = "No pudimos guardar tus respuestas en este momento.<br>Igual puedes ver tu reporte.";
    }
    ls.del(LS);
    if (codigo) { ls.set("lvida-ultimo", codigo); history.replaceState(null, "", "?r=" + codigo); }
    const ref = await cargarReferencia(res.formal, codigo);
    renderReporte({ codigo, fecha, empresaNombre: st.empresaNombre, datos: st.datos, res }, ref);
  }

  async function cargarReferencia(formal, excluir) {
    try { return await api(`referencia?formal=${formal ? 1 : 0}&excluir=${excluir || ""}`); } catch (e) { return null; }
  }

  async function verReporte(codigo) {
    mostrar("#s-enviando");
    $("#env-txt").textContent = "Buscando tu reporte…";
    try {
      const reg = await api("reporte?c=" + encodeURIComponent(codigo));
      const ref = await cargarReferencia(reg.res.formal, codigo);
      history.replaceState(null, "", "?r=" + codigo);
      renderReporte(reg, ref);
    } catch (e) {
      mostrar("#s-inicio");
      $("#caja-codigo").classList.remove("oculto");
      $("#in-codigo").value = codigo;
      $("#err-codigo").textContent = "No encontramos un reporte con ese código. Revisa que esté bien escrito.";
    }
  }

  /* ---------- Reporte ---------- */
  const MIN_REF = 10;
  function renderReporte(reg, ref) {
    const r = reg.res, formal = r.formal, q = V.CUADRANTES;
    if (!r.cultura) { // registros de la versión anterior
      const o = Object.entries(r.cuad).sort((x, y) => y[1] - x[1]);
      r.cuadFuerte = o[0][0]; r.cuadDebil = o[3][0];
      r.personas = C.r1((r.cuad.V + r.cuad.I) / 2); r.hacer = C.r1((r.cuad.D + r.cuad.A) / 2);
      r.cultura = C.culturaDe(r.personas, r.hacer);
    }
    const subN = (id) => V.SUBEJES.find((s) => s.id === id);
    const zona = C.zona(r.indice);
    const hayRef = false; // Referencia CUVICO y percentil: se activan cuando haya datos suficientes (usar: ref && ref.n >= MIN_REF)
    const pct = hayRef ? C.percentil(r.indice, ref.indices) : null;
    const perfil = V.PERFILES[r.perfil];
    const cul = V.CULTURAS_VIDA[r.cultura];
    const fecha = new Date(reg.fecha || Date.now()).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
    const grupo = formal ? "líderes con cargo formal" : "personas que lideran sin cargo formal";
    const pie = `<div class="pie">Liderómetro VIDA · www.cuvico.com.co${reg.codigo ? " · " + reg.codigo : ""}</div>`;

    const cab = `<div class="rep-h"><img src="img/cuvico-horizontal-negativo-simbolo-naranja.png" alt="CUVICO">
      <div class="ey">Liderómetro VIDA${reg.empresaNombre ? " · " + G.esc(reg.empresaNombre) : ""}</div>
      <h1>Tu Liderazgo VIDA hoy</h1><div class="meta">${fecha} · ${formal ? "Con personas a cargo" : "Liderazgo sin cargo formal"}</div></div>`;

    // 1. Tablero
    const qF = q[r.cuadFuerte], qD = q[r.cuadDebil];
    const lectura = r.perfil === "E"
      ? `Hoy tu liderazgo está <b>en equilibrio</b>: tus cuatro dimensiones están entre ${Math.round(r.cuad[r.cuadDebil])}% y ${Math.round(r.cuad[r.cuadFuerte])}%.`
      : `Hoy tu liderazgo se apoya sobre todo en <b>${qF.nombre}</b> (${Math.round(r.cuad[r.cuadFuerte])}%). Donde más espacio tienes para crecer es en <b>${qD.nombre}</b> (${Math.round(r.cuad[r.cuadDebil])}%).`;
    const leyenda = Object.entries(q).map(([k, c]) => `<span><i style="background:${c.color}"></i>${k} · ${c.nombre}</span>`).join("");
    const p1 = `<div class="pagina">${cab}<div class="sec">
      <div class="sec-t"><span class="num">1</span><h3>Tu liderazgo hoy</h3></div>
      <div class="perfil"><small>Tu perfil de liderazgo</small><b>${perfil.nombre}</b><p>${lectura}</p><p>${perfil.luz}</p></div>
      <div class="indice-fila"><div class="gauge-w">${G.gauge(r.indice)}</div>
        <div class="pills"><span class="pill p-${zona.id}">${zona.nombre}</span>${hayRef ? `<span class="pill p-ref">Percentil ${pct} frente a otros ${grupo}</span>` : ""}</div></div>
      <h4 class="sub-t">Tu rueda VIDA: las 12 prácticas</h4>
      <div class="rueda-w">${G.rueda(r.sub, hayRef ? ref.sub : null, { valores: true })}</div>
      <div class="leyenda-cuad">${leyenda}</div>
      <div class="leyenda">Cada pétalo es una práctica de liderazgo y el número es tu puntaje (0 a 100): cuanto más largo, más presente está hoy. Los anillos punteados marcan 58 y 85, donde empiezan la zona media y la fortaleza.${hayRef ? "<br>Línea negra punteada: promedio de " + grupo + " en la Referencia CUVICO." : ""}</div>
      <div class="tiles">
        <div class="tile"><small>Tu mayor fuerza</small><b>${subN(r.fuerza).oficial}</b><span class="v" style="color:${q[subN(r.fuerza).q].color}">${Math.round(r.sub[r.fuerza])}%</span></div>
        <div class="tile"><small>Tu mayor oportunidad</small><b>${subN(r.brechas[0]).oficial}</b><span class="v" style="color:${q[subN(r.brechas[0]).q].color}">${Math.round(r.sub[r.brechas[0]])}%</span></div>
      </div>
      <div class="cult-mini" style="background:${cul.claro};border-color:${cul.color}"><small>La cultura que estás creando</small><b style="color:${cul.oscuro}">${cul.nombre}</b><span>${cul.lema}</span></div>
    </div>${pie}</div>`;

    // 2. Detalle
    const p2 = `<div class="pagina"><div class="sec">
      <div class="sec-t"><span class="num">2</span><h3>Tu perfil en detalle</h3></div>
      <div class="card" style="margin-bottom:16px"><b style="color:var(--azul);font-size:17px">${perfil.nombre}</b>
        <p style="font-size:14px;line-height:1.5;margin:6px 0">${perfil.luz}</p>
        <p style="font-size:14px;line-height:1.5;margin:0;color:#8A3D0C">${perfil.volumen}</p></div>
      ${G.barrasSubejes(r.sub, hayRef ? ref.sub : null)}
      <div class="leyenda" style="text-align:left">Porcentaje = promedio de tus respuestas sobre 7. Fortaleza desde 85%, zona media de 58% a 84,9%, riesgo por debajo de 58%.${hayRef ? " La línea negra marca el promedio de la Referencia CUVICO." : ""}</div>
    </div>${pie}</div>`;

    // 3. Cultura
    const activas = V.SOMBRAS.filter((s) => r.sombras[s.id] >= 50).length;
    const p3 = `<div class="pagina"><div class="sec">
      <div class="sec-t"><span class="num">3</span><h3>La cultura que estás creando</h3></div>
      <p class="nota" style="margin-top:0">En VIDA, los resultados son la consecuencia de trabajar con las personas. Por eso no se trata de elegir entre unas y otros: la cultura sana cuida a las personas <b>y</b> hace que las cosas pasen.</p>
      <div style="max-width:380px;margin:0 auto">${G.matrizVida(r.personas, r.hacer)}</div>
      <div class="ejes2"><div><small>Cuidar a las personas</small><b>${Math.round(r.personas)}%</b><span>Visualizar para Conectar + Inspirar e Integrar</span></div>
        <div><small>Hacer que las cosas pasen</small><b>${Math.round(r.hacer)}%</b><span>Desarrollar Hábitos + Actuar para Crecer</span></div></div>
      <div class="cult-dom" style="background:${cul.claro};border:1.5px solid ${cul.color}"><small>Hoy tu liderazgo está creando</small><b style="color:${cul.oscuro}">${cul.nombre}</b><p>${cul.texto}</p><p><b>${cul.paso}</b></p></div>
      <h3 style="font-size:17px;color:var(--azul);margin:20px 0 2px">Las culturas que nos habitan</h3>
      <p class="nota" style="margin:0 0 10px">Son patrones que podrían estar alejándote de la Cultura VIDA. ${activas ? `${activas} de 6 superan el umbral de 50: su sombra podría estar presente en tu liderazgo.` : "Ninguna supera el umbral de 50: hoy su sombra no parece dominar tu liderazgo."}</p>
      ${G.barrasSombras(r.sombras)}
    </div>${pie}</div>`;

    // 4. Dieta
    const dieta = C.dieta(r);
    const preguntas = [r.brechas[0], r.brechas[1]].map((s) => V.PREGUNTAS_FEEDBACK[s]);
    const p4 = `<div class="pagina"><div class="sec">
      <div class="sec-t"><span class="num">4</span><h3>Tu Dieta de Liderazgo</h3></div>
      <p class="nota" style="margin-top:0">Tres prácticas para las próximas cuatro semanas: dos para desarrollar tus mayores oportunidades y una para potenciar tu mayor fuerza. Marca cada semana que la practicaste.</p>
      ${dieta.map((d) => {
        const p = V.PRACTICAS[d.s], s = subN(d.s), col = q[s.q].color;
        return `<div class="practica"><div class="pr-h"><div class="pr-ic" style="background:${col}"><i class="ti ${p.icono}"></i></div>
          <div><small style="color:${col}">${d.tipo} · ${s.oficial} · ${p.frecuencia}</small><b>${p.nombre}</b></div></div>
          <p>${formal ? p.f : p.n}</p><div class="pr-s"><b>Cómo sé que lo hice:</b> ${p.senal}</div>
          <div class="semanas">${[1, 2, 3, 4].map((n) => `<span style="border-color:${col};color:${col}">${n}</span>`).join("")} semanas</div></div>`;
      }).join("")}
      <div class="fb"><b>Pide feedback</b><div style="font-size:13px;color:#8A3D0C;margin-top:2px">${formal ? "Hazle estas preguntas a dos personas de tu equipo" : "Hazle estas preguntas a dos compañeros"}. Escucha sin justificarte y agradece.</div>
        <ul>${preguntas.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      ${reg.codigo ? `<div class="codigo"><div id="qr"></div><div><small>Tu código personal</small><b>${reg.codigo}</b><small>Guárdalo: con él vuelves a ver este reporte y, en 90 días, mides tu avance.</small></div></div>` : ""}
    </div>${pie}</div>`;

    const acciones = `<div class="acciones">
      <button class="btn" id="b-pdf"><i class="ti ti-download"></i> Descargar mi reporte en PDF</button>
      ${reg.codigo ? `<button class="btn sec" id="b-copiar"><i class="ti ti-copy"></i> Copiar mi código ${reg.codigo}</button>` : ""}
      <p class="nota" style="text-align:center;margin-top:14px">Este reporte es tu mirada de hoy: una foto para conversar y crecer, no una evaluación.</p></div>`;

    $("#s-reporte").innerHTML = p1 + p2 + p3 + p4 + acciones;
    if (reg.codigo && window.qrcode) {
      const qr = qrcode(0, "M");
      qr.addData(location.origin + location.pathname + "?r=" + reg.codigo); qr.make();
      $("#qr").innerHTML = qr.createImgTag(3, 0);
    }
    $("#b-pdf").onclick = () => descargarPDF(reg.codigo);
    const bc = $("#b-copiar");
    if (bc) bc.onclick = async () => {
      try { await navigator.clipboard.writeText(reg.codigo); bc.innerHTML = '<i class="ti ti-check"></i> Código copiado'; } catch (e) { bc.textContent = "Tu código: " + reg.codigo; }
    };
    mostrar("#s-reporte");
  }

  async function descargarPDF(codigo) {
    const b = $("#b-pdf"), txt = b.innerHTML;
    b.disabled = true; b.innerHTML = "Generando PDF…";
    try {
      if (!window.html2canvas || !window.jspdf) throw new Error("libs");
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
      const app = $("#app"), anchoPrev = app.style.width;
      document.body.classList.add("pdf-modo");
      app.style.width = "520px";
      const paginas = document.querySelectorAll("#s-reporte .pagina");
      for (let i = 0; i < paginas.length; i++) {
        const canvas = await html2canvas(paginas[i], { scale: 2, useCORS: true, backgroundColor: "#ffffff", windowWidth: 520 });
        const img = canvas.toDataURL("image/jpeg", 0.92);
        let w = 210, h = (canvas.height * w) / canvas.width;
        if (h > 297) { h = 297; w = (canvas.width * h) / canvas.height; }
        if (i) pdf.addPage();
        pdf.addImage(img, "JPEG", (210 - w) / 2, 0, w, h);
      }
      document.body.classList.remove("pdf-modo");
      app.style.width = anchoPrev;
      pdf.save(`Liderometro-VIDA${codigo ? "-" + codigo : ""}.pdf`);
    } catch (e) {
      document.body.classList.remove("pdf-modo");
      alert("No se pudo generar el PDF. Intenta de nuevo con buena conexión.");
    }
    b.disabled = false; b.innerHTML = txt;
  }

  window.__LV = { renderReporte, st };
  iniciar();
})();
