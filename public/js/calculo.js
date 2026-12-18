/* Cálculo de resultados del Liderómetro VIDA.
   Criterio CUVICO: % = promedio (1 a 7) / 7 x 100. Zonas: Fortaleza >= 85, Media 58 a 84,9, Riesgo < 58.
   Ítems invertidos: 8 - respuesta. Culturas que nos habitan: intensidad 0 a 100 = (respuesta - 1) / 6 x 100.
   Cultura que se está creando: Cuidar a las personas = promedio V + I; Hacer que las cosas pasen = promedio D + A; corte en 70. */
(function () {
  const V = window.VIDA;
  const r1 = (x) => Math.round(x * 10) / 10;
  const prom = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

  function zona(p) {
    if (p >= 85) return { id: "fortaleza", nombre: "Fortaleza" };
    if (p >= 58) return { id: "media", nombre: "Zona media" };
    return { id: "riesgo", nombre: "Zona de riesgo" };
  }

  function culturaDe(personas, hacer) {
    const K = V.CORTE_CULTURA;
    return personas >= K && hacer >= K ? "vida" : hacer >= K ? "presion" : personas >= K ? "comodidad" : "diaadia";
  }

  function calcular(resp, datos) {
    const sub = {};
    V.SUBEJES.forEach((s) => {
      const vals = V.ITEMS_VIDA.filter((it) => it.s === s.id).map((it) => (it.inv ? 8 - resp[it.id] : resp[it.id]));
      sub[s.id] = r1((prom(vals) / 7) * 100);
    });
    const cuad = {};
    Object.keys(V.CUADRANTES).forEach((q) => (cuad[q] = r1(prom(V.SUBEJES.filter((s) => s.q === q).map((s) => sub[s.id])))));
    const indice = r1(prom(Object.values(cuad)));

    const orden = Object.entries(cuad).sort((a, b) => b[1] - a[1]);
    const perfil = orden[0][1] - orden[3][1] < 5 ? "E" : orden[0][0];
    const cuadFuerte = orden[0][0], cuadDebil = orden[3][0];

    const subOrden = V.SUBEJES.map((s) => [s.id, sub[s.id]]).sort((a, b) => b[1] - a[1]);
    const fuerza = subOrden[0][0];
    const brechas = [subOrden[11][0], subOrden[10][0]];

    const sombras = {};
    V.SOMBRAS.forEach((s) => (sombras[s.id] = Math.round(((resp[s.id] - 1) / 6) * 100)));

    const personas = r1((cuad.V + cuad.I) / 2), hacer = r1((cuad.D + cuad.A) / 2);

    return {
      version: V.VERSION, formal: datos.formal === "si",
      indice, zona: zona(indice).id, cuad, sub, perfil, cuadFuerte, cuadDebil, fuerza, brechas,
      sombras, personas, hacer, cultura: culturaDe(personas, hacer),
    };
  }

  function dieta(res) {
    // 2 prácticas para desarrollar (subejes con más brecha) + 1 para potenciar (mayor fuerza).
    return [
      { s: res.brechas[0], tipo: "Desarrollar" },
      { s: res.brechas[1], tipo: "Desarrollar" },
      { s: res.fuerza, tipo: "Potenciar" },
    ];
  }

  function percentil(valor, lista) {
    if (!lista || !lista.length) return null;
    const menores = lista.filter((v) => v < valor).length;
    const iguales = lista.filter((v) => v === valor).length;
    return Math.round(((menores + iguales / 2) / lista.length) * 100);
  }

  window.CALC = { calcular, dieta, zona, percentil, culturaDe, prom, r1 };
})();
