// Liderómetro VIDA · API (Netlify Functions + Netlify Blobs)
import { getStore } from "@netlify/blobs";

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const ALFA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const gen = (n) => Array.from({ length: n }, () => ALFA[Math.floor(Math.random() * ALFA.length)]).join("");
const SUBS = ["V1", "V2", "V3", "I1", "I2", "I3", "D1", "D2", "D3", "A1", "A2", "A3"];

function store() { return getStore({ name: "liderometro-vida", consistency: "strong" }); }

async function leerTodas(s) {
  const { blobs } = await s.list({ prefix: "r/" });
  const out = [];
  for (let i = 0; i < blobs.length; i += 40) {
    const lote = await Promise.all(blobs.slice(i, i + 40).map((b) => s.get(b.key, { type: "json" })));
    lote.forEach((x) => x && out.push(x));
  }
  return out;
}

async function empresas(s) { return (await s.get("empresas", { type: "json" })) || {}; }

function pinOk(req) {
  const pin = process.env.PANEL_PIN || "";
  return pin && req.headers.get("x-pin") === pin;
}

function validarRes(res) {
  if (!res || typeof res.indice !== "number" || !res.sub || !res.cuad) return false;
  return SUBS.every((k) => typeof res.sub[k] === "number" && res.sub[k] >= 0 && res.sub[k] <= 100);
}

export default async (req) => {
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/^\/api\//, "").replace(/\/$/, "");
  const s = store();
  try {
    // ---------- Público ----------
    if (ruta === "empresa" && req.method === "GET") {
      const e = (await empresas(s))[(url.searchParams.get("e") || "").toUpperCase()];
      return e ? json({ nombre: e.nombre }) : json({ error: "No existe" }, 404);
    }

    if (ruta === "respuestas" && req.method === "POST") {
      const b = await req.json();
      if (!validarRes(b.res) || !b.datos || !b.resp) return json({ error: "Datos incompletos" }, 400);
      const emp = await empresas(s);
      const codEmp = emp[(b.empresa || "").toUpperCase()] ? b.empresa.toUpperCase() : "";
      let codigo;
      for (let t = 0; t < 6; t++) { codigo = "VIDA-" + gen(4); if (!(await s.get("r/" + codigo))) break; }
      const d = b.datos;
      const reg = {
        codigo, fecha: new Date().toISOString(), version: String(b.version || ""),
        empresa: codEmp, empresaNombre: codEmp ? emp[codEmp].nombre : "",
        datos: { formal: d.formal === "si" ? "si" : "no", nivel: d.nivel || "", equipo: d.equipo || "", anios: d.anios || "", pais: d.pais || "" },
        resp: b.resp, res: b.res,
      };
      await s.setJSON("r/" + codigo, reg);
      return json({ codigo });
    }

    if (ruta === "reporte" && req.method === "GET") {
      const c = (url.searchParams.get("c") || "").toUpperCase();
      if (!/^VIDA-[A-Z0-9]{4}$/.test(c)) return json({ error: "Código inválido" }, 400);
      const reg = await s.get("r/" + c, { type: "json" });
      if (!reg) return json({ error: "No existe" }, 404);
      const { resp, ...sinResp } = reg;
      return json(sinResp);
    }

    if (ruta === "referencia" && req.method === "GET") {
      const formal = url.searchParams.get("formal") === "1";
      const excl = (url.searchParams.get("excluir") || "").toUpperCase();
      const todas = (await leerTodas(s)).filter((r) => (r.datos.formal === "si") === formal && r.codigo !== excl);
      const sub = {};
      SUBS.forEach((k) => (sub[k] = todas.length ? Math.round((todas.reduce((a, r) => a + r.res.sub[k], 0) / todas.length) * 10) / 10 : 0));
      return json({ n: todas.length, indices: todas.map((r) => r.res.indice), sub });
    }

    // ---------- Panel CUVICO (PIN) ----------
    if (ruta.startsWith("panel/")) {
      if (!process.env.PANEL_PIN) return json({ error: "Falta configurar PANEL_PIN en Netlify" }, 500);
      if (!pinOk(req)) return json({ error: "PIN incorrecto" }, 401);
      const sub = ruta.slice(6);

      if (sub === "login") return json({ ok: true });

      if (sub === "datos" && req.method === "GET") {
        const regs = (await leerTodas(s)).map(({ resp, ...r }) => r);
        return json({ respuestas: regs, empresas: await empresas(s) });
      }

      if (sub === "exportar" && req.method === "GET") {
        return json({ respuestas: await leerTodas(s), empresas: await empresas(s) });
      }

      if (sub === "empresas" && req.method === "POST") {
        const { nombre } = await req.json();
        const n = String(nombre || "").trim().slice(0, 80);
        if (!n) return json({ error: "Escribe el nombre de la empresa" }, 400);
        const emp = await empresas(s);
        if (Object.values(emp).some((e) => e.nombre.toLowerCase() === n.toLowerCase())) return json({ error: "Ya existe una empresa con ese nombre" }, 400);
        let base = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || "EMP";
        let cod = base;
        while (emp[cod]) cod = base.slice(0, 8) + gen(2);
        emp[cod] = { nombre: n, creada: new Date().toISOString() };
        await s.setJSON("empresas", emp);
        return json({ codigo: cod, empresas: emp });
      }

      if (sub === "empresas" && req.method === "DELETE") {
        const cod = (url.searchParams.get("e") || "").toUpperCase();
        const emp = await empresas(s);
        const conResp = (await leerTodas(s)).some((r) => r.empresa === cod);
        if (conResp) return json({ error: "Primero borra las respuestas de esta empresa" }, 400);
        delete emp[cod];
        await s.setJSON("empresas", emp);
        return json({ empresas: emp });
      }

      if (sub === "respuestas" && req.method === "DELETE") {
        const cod = (url.searchParams.get("e") ?? "").toUpperCase();
        const unico = (url.searchParams.get("codigo") || "").toUpperCase();
        let n = 0;
        if (unico) { await s.delete("r/" + unico); n = 1; }
        else {
          const borrar = (await leerTodas(s)).filter((r) => r.empresa === cod);
          await Promise.all(borrar.map((r) => s.delete("r/" + r.codigo)));
          n = borrar.length;
        }
        return json({ borradas: n });
      }
    }
    return json({ error: "Ruta no encontrada" }, 404);
  } catch (e) {
    return json({ error: "Error del servidor", detalle: String(e && e.message || e) }, 500);
  }
};

export const config = { path: "/api/*" };
