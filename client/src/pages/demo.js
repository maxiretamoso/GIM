import { ESTADOS, PRIORIDADES } from "../../../shared/constantes.js";
import { badgeEstado, esc, mensajeError } from "../ui/ui.js";
import { activarBotonTema, botonTema } from "../ui/tema.js";
import { INCIDENCIAS_DEMO } from "./datosDemo.js";
import { graficoPorEstado } from "./dashboard.js";

const CLAVE_VISITA = "gim-demo";
const SESION_VISITA = "gim-visita-lectura";
const ETIQUETAS = {
  [ESTADOS.PENDIENTE]: "Pendiente",
  [ESTADOS.EN_PROCESO]: "En proceso",
  [ESTADOS.RESUELTA]: "Resuelta",
  [ESTADOS.CANCELADA]: "Cancelada",
};
let accesoEnMemoria = false;
const VISTAS = {
  incidencias: "Incidencias",
  panel: "Panel",
  catalogos: "Catálogos",
  usuarios: "Usuarios",
  reportes: "Reportes",
};

function enlaceVista(vista) {
  return vista === "incidencias" ? "#/demo" : `#/demo?vista=${vista}`;
}

function tabla(encabezados, filas) {
  return `<div class="tabla-scroll" tabindex="0"><table>
    <thead><tr>${encabezados.map((texto) => `<th scope="col">${texto}</th>`).join("")}</tr></thead>
    <tbody>${filas.map((fila) => `<tr>${fila.map((celda) => `<td>${esc(celda)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function vistaSecundaria(vista) {
  const porEstado = Object.entries(ETIQUETAS).map(([id, estado]) => ({
    id_estado: Number(id), estado, total: INCIDENCIAS_DEMO.filter((item) => item.id_estado === Number(id)).length,
  }));
  if (vista === "panel") {
    return `<section class="tarjeta-grafico"><h2>Por estado</h2>
      ${graficoPorEstado({total: INCIDENCIAS_DEMO.length, porEstado}, "#/demo")}</section>`;
  }
  if (vista === "catalogos") {
    return `<section class="tarjeta-lista"><h2>Artículos y áreas</h2>
      ${tabla(["Artículo", "Área"], INCIDENCIAS_DEMO.map(({articulo, area}) => [articulo, area]))}</section>`;
  }
  if (vista === "usuarios") {
    return `<section class="tarjeta-lista"><h2>Perfiles del sistema</h2>
      ${tabla(["Nombre", "Rol"], [
        ["Pamela Almeida", "Dirección"], ["Carlos Pérez", "Sistemas"],
        ["Carmen Gómez", "Sistemas"], ["Esteban Reniero", "Municipal"],
      ])}</section>`;
  }
  return `<section class="tarjeta-lista"><h2>Reporte por estado</h2>
    ${tabla(["Estado", "Total"], porEstado.map(({estado, total}) => [estado, total]))}
    <button type="button" class="btn btn-outline-secondary mt-3" data-imprimir>Imprimir reporte</button></section>`;
}

function accesoHabilitado() {
  try {
    return accesoEnMemoria || sessionStorage.getItem(SESION_VISITA) === "1";
  } catch {
    return accesoEnMemoria;
  }
}

function ficha(incidencia) {
  return `<details class="demo-incidencia">
    <summary><span class="demo-asunto">${esc(incidencia.asunto)}</span>
      ${badgeEstado({ ...incidencia, estado: ETIQUETAS[incidencia.id_estado] })}
    </summary>
    <div class="demo-detalle">
      <dl><div><dt>Artículo</dt><dd>${esc(incidencia.articulo)}</dd></div>
          <div><dt>Área</dt><dd>${esc(incidencia.area)}</dd></div>
          <div><dt>Prioridad</dt><dd>${PRIORIDADES[incidencia.prioridad]}</dd></div></dl>
      <p>${esc(incidencia.descripcion)}</p>
      <h3>Historial</h3>
      <ol>${incidencia.historial.map((paso) => `<li>${esc(paso)}</li>`).join("")}</ol>
    </div>
  </details>`;
}

function vistaLectura() {
  const opciones = Object.entries(ETIQUETAS).map(([id, etiqueta]) => `<option value="${id}">${etiqueta}</option>`).join("");
  const resumen = Object.entries(ETIQUETAS).map(([id, etiqueta]) => {
    const total = INCIDENCIAS_DEMO.filter((incidencia) => incidencia.id_estado === Number(id)).length;
    return `<div><dt>${badgeEstado({id_estado: id, estado: etiqueta})}</dt><dd>${total}</dd></div>`;
  }).join("");
  return `<h1>Incidencias</h1>
    <p class="demo-intro">Vista de solo lectura con incidencias de ejemplo.</p>
    <dl class="demo-resumen" aria-label="Incidencias por estado">${resumen}</dl>
    <section class="tarjeta-lista" aria-label="Incidencias de ejemplo">
      <div class="demo-filtros">
        <div><label class="form-label" for="buscar-demo">Buscar incidencia</label>
          <input type="search" id="buscar-demo" class="form-control" placeholder="Asunto, artículo o área"></div>
        <div><label class="form-label" for="estado-demo">Estado</label>
          <select class="form-select" id="estado-demo"><option value="">Todos</option>${opciones}</select></div>
      </div>
      <p class="demo-total" role="status"></p>
      <div class="demo-resultados"></div>
    </section>`;
}

function ingreso() {
  return `<h1>Demo de GIM</h1>
    <p class="demo-intro">Consultá los estados y el historial de las incidencias.</p>
    <form class="tarjeta-lista demo-ingreso">
      <p class="demo-clave">Clave de visita <code>${CLAVE_VISITA}</code></p>
      <label class="form-label" for="clave-visita">Clave de visita</label>
      <input class="form-control mb-3" type="text" id="clave-visita" name="clave"
        autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="error-visita" required>
      <button class="btn btn-gim" type="submit">Entrar a la demo</button>
      <div id="error-visita"></div>
    </form>`;
}

export function pintar(app, parametros) {
  const habilitado = accesoHabilitado();
  const solicitada = parametros.get("vista");
  const vista = Object.hasOwn(VISTAS, solicitada) ? solicitada : "incidencias";
  const navegacion = `<nav class="demo-nav" aria-label="Secciones de la demo">
    ${Object.entries(VISTAS).map(([id, titulo]) =>
      `<a href="${enlaceVista(id)}"${id === vista ? ' aria-current="page"' : ""}>${titulo}</a>`).join("")}
  </nav>`;
  app.innerHTML = `<div class="demo-publica">
    <header class="barra-superior demo-barra">
      <img src="/gim-marca.svg" alt="" width="63" height="28">
      <span class="titulo-app">Gestión de Incidencias Municipales</span>
      <div class="barra-derecha">${botonTema()}<a href="#/login">Acceso privado</a></div>
    </header>
    ${habilitado ? navegacion : ""}
    <main id="contenido-principal">${habilitado
      ? vista === "incidencias" ? vistaLectura() : `<h1>${VISTAS[vista]}</h1><p class="demo-intro">Vista de solo lectura.</p>${vistaSecundaria(vista)}`
      : ingreso()}</main>
  </div>`;
  activarBotonTema(app);

  if (!habilitado) {
    app.querySelector("form").addEventListener("submit", (evento) => {
      evento.preventDefault();
      const clave = evento.currentTarget.elements.clave;
      if (clave.value.trim() !== CLAVE_VISITA) {
        app.querySelector("#error-visita").innerHTML = mensajeError("La clave de visita es incorrecta.");
        clave.focus();
        return;
      }
      accesoEnMemoria = true;
      try {
        sessionStorage.setItem(SESION_VISITA, "1");
      } catch {
        // El acceso dura mientras esté abierta la página.
      }
      pintar(app, parametros);
      const titulo = app.querySelector("h1");
      titulo.tabIndex = -1;
      titulo.focus();
    });
    return;
  }

  if (vista !== "incidencias") {
    const contenido = app.querySelector("main");
    contenido.addEventListener("click", (evento) => {
      const destino = evento.target.closest("[data-enlace]");
      if (destino) window.location.hash = destino.dataset.enlace;
    });
    contenido.querySelector(".torta-enlace")?.addEventListener("keydown", (evento) => {
      if (evento.key !== "Enter" && evento.key !== " ") return;
      evento.preventDefault();
      window.location.hash = evento.currentTarget.dataset.enlace;
    });
    contenido.querySelector("[data-imprimir]")?.addEventListener("click", () => window.print());
    return;
  }

  const buscar = app.querySelector("#buscar-demo");
  const estado = app.querySelector("#estado-demo");
  estado.value = Object.hasOwn(ETIQUETAS, parametros.get("estado")) ? parametros.get("estado") : "";
  function filtrar() {
    const consulta = buscar.value.trim().toLocaleLowerCase("es-AR");
    const lista = INCIDENCIAS_DEMO.filter((incidencia) =>
      (!estado.value || incidencia.id_estado === Number(estado.value)) &&
      `${incidencia.asunto} ${incidencia.articulo} ${incidencia.area}`.toLocaleLowerCase("es-AR").includes(consulta)
    );
    app.querySelector(".demo-total").textContent = lista.length === 1 ? "1 incidencia" : `${lista.length} incidencias`;
    app.querySelector(".demo-resultados").innerHTML = lista.length ? lista.map(ficha).join("") : "<p>No hay coincidencias.</p>";
  }
  buscar.addEventListener("input", filtrar);
  estado.addEventListener("change", filtrar);
  filtrar();
}
