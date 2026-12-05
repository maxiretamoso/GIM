import { ESTADOS, PRIORIDADES } from "../../../shared/constantes.js";
import { badgeEstado, esc } from "../ui/ui.js";
import { activarBotonTema, botonTema } from "../ui/tema.js";
import {
  CLAVE_DEMO, CUENTAS_DEMO, cerrarSesionDemo, guardarIncidenciaDemo,
  iniciarSesionDemo, leerCuentaDemo, listarIncidenciasDemo,
} from "../auth/sesionDemo.js";

const ETIQUETAS = {
  [ESTADOS.PENDIENTE]: "Pendiente",
  [ESTADOS.EN_PROCESO]: "En proceso",
  [ESTADOS.RESUELTA]: "Resuelta",
  [ESTADOS.CANCELADA]: "Cancelada",
};

const INCIDENCIAS = [
  {
    id: 104,
    asunto: "Impresora de atención al público",
    area: "Atención al vecino",
    prioridad: 2,
    id_estado: ESTADOS.PENDIENTE,
    historial: ["Se registró un atasco de papel en la bandeja principal."],
  },
  {
    id: 103,
    asunto: "Pantalla con cortes de imagen",
    area: "Mesa de entradas",
    prioridad: 3,
    id_estado: ESTADOS.EN_PROCESO,
    historial: ["Se registró una falla intermitente de video.", "El equipo de Sistemas revisa el cableado y la conexión."],
  },
  {
    id: 102,
    asunto: "Conexión de red en sala de reuniones",
    area: "Administración",
    prioridad: 2,
    id_estado: ESTADOS.RESUELTA,
    historial: ["Se informó una pérdida de conexión.", "Se reemplazó el cable de red y se verificó el servicio."],
  },
  {
    id: 101,
    asunto: "Periférico sin respuesta",
    area: "Administración",
    prioridad: 1,
    id_estado: ESTADOS.CANCELADA,
    historial: ["Se informó una falla de un teclado.", "El pedido duplicaba una incidencia ya registrada."],
  },
];

const ESTADOS_POR_ROL = {
  municipal: [ESTADOS.PENDIENTE, ESTADOS.CANCELADA],
  sistemas: [ESTADOS.PENDIENTE, ESTADOS.EN_PROCESO, ESTADOS.RESUELTA],
  direccion: Object.values(ESTADOS),
};

export function credencialesDemo() {
  return `<p class="demo-clave"><span>Clave para los tres roles</span><code>${CLAVE_DEMO}</code></p>
    <ul class="demo-cuentas">
      ${CUENTAS_DEMO.map((cuenta) => `<li>
        <span><strong>${cuenta.nombre}</strong> <code>${cuenta.usuario}</code></span>
        <a class="btn btn-outline-secondary btn-sm demo-entrar" href="#/demo?rol=${cuenta.id}"
           aria-label="Entrar como ${cuenta.nombre.toLowerCase()}">Entrar</a>
      </li>`).join("")}
    </ul>`;
}

function ficha(incidencia, cuenta) {
  const editable = incidencia.cuentaId === cuenta.id;
  return `<details class="demo-incidencia">
    <summary>
      <span class="demo-asunto">${esc(incidencia.asunto)}</span>
      ${badgeEstado({ id_estado: incidencia.id_estado, estado: ETIQUETAS[incidencia.id_estado] })}
    </summary>
    <div class="demo-detalle">
      <dl><div><dt>Área</dt><dd>${esc(incidencia.area)}</dd></div>
          <div><dt>Prioridad</dt><dd>${PRIORIDADES[incidencia.prioridad]}</dd></div>
          <div><dt>Origen</dt><dd>${editable ? "Tu prueba" : incidencia.cuentaId ? "Prueba de otro rol" : "Ejemplo de solo consulta"}</dd></div></dl>
      <p>${esc(incidencia.descripcion ?? incidencia.historial[0])}</p>
      <h3>Historial</h3>
      <ol>${incidencia.historial.map((paso) => `<li>${esc(paso)}</li>`).join("")}</ol>
      ${editable ? `<button type="button" class="btn btn-outline-secondary btn-sm" data-editar="${esc(incidencia.id)}">Editar incidencia</button>` : ""}
    </div>
  </details>`;
}

function opciones(etiquetas, valor) {
  return Object.entries(etiquetas).map(([id, etiqueta]) =>
    `<option value="${id}"${Number(id) === valor ? " selected" : ""}>${etiqueta}</option>`
  ).join("");
}

function formulario(incidencia, cuenta) {
  const estados = Object.fromEntries(ESTADOS_POR_ROL[cuenta.id].map((id) => [id, ETIQUETAS[id]]));
  return `<form class="tarjeta-lista demo-edicion">
    <h2>${incidencia ? "Editar incidencia de prueba" : "Nueva incidencia de prueba"}</h2>
    <fieldset>
      <label class="form-label" for="demo-asunto">Asunto</label>
      <input class="form-control" id="demo-asunto" name="asunto" maxlength="100" required value="${esc(incidencia?.asunto)}">
      <label class="form-label" for="demo-descripcion">Descripción</label>
      <textarea class="form-control" id="demo-descripcion" name="descripcion" maxlength="400" rows="3" required>${esc(incidencia?.descripcion)}</textarea>
      <div class="demo-filtros">
        <div>
          <label class="form-label" for="demo-prioridad">Prioridad</label>
          <select class="form-select" id="demo-prioridad" name="prioridad">${opciones(PRIORIDADES, incidencia?.prioridad ?? 2)}</select>
        </div>
        <div>
          <label class="form-label" for="demo-estado-edicion">Estado</label>
          <select class="form-select" id="demo-estado-edicion" name="estado">${opciones(estados, incidencia?.id_estado ?? ESTADOS.PENDIENTE)}</select>
        </div>
      </div>
    </fieldset>
    <div class="demo-acciones">
      <button type="submit" class="btn btn-gim">Guardar incidencia</button>
      <button type="button" class="btn btn-outline-secondary" data-cancelar>Cancelar edición</button>
    </div>
  </form>`;
}

function resumen(incidencias) {
  return `<dl class="demo-resumen">${Object.entries(ETIQUETAS).map(([id, etiqueta]) =>
    `<div><dt>${etiqueta}</dt><dd>${incidencias.filter((item) => item.id_estado === Number(id)).length}</dd></div>`
  ).join("")}</dl>`;
}

export function pintar(app, parametros) {
  const seleccionada = CUENTAS_DEMO.find((cuenta) => cuenta.id === parametros.get("rol"));
  if (seleccionada) {
    iniciarSesionDemo(seleccionada.usuario, CLAVE_DEMO);
    history.replaceState(null, "", "#/demo");
  }
  const cuenta = leerCuentaDemo();
  app.innerHTML = `<div class="demo-publica">
    <header class="barra-superior demo-barra">
      <img src="/gim-marca.svg" alt="" width="63" height="28">
      <span class="titulo-app">Gestión de Incidencias Municipales</span>
      <div class="barra-derecha">${botonTema()}<a href="#/login">Acceso privado</a></div>
    </header>
    <main id="contenido-principal">
      ${cuenta ? `
      <div class="demo-titulo">
        <div><p class="demo-rol">${cuenta.nombre}</p><h1>Incidencias</h1></div>
        <div class="demo-acciones">
          <button type="button" class="btn btn-outline-secondary" data-cambiar-rol>Cambiar de rol</button>
          <button type="button" class="btn btn-gim" data-nueva>Nueva incidencia</button>
        </div>
      </div>
      <p class="demo-intro">Podés crear y editar tus incidencias de prueba. Tus cambios se guardan en esta pestaña.</p>
      <p class="demo-notificacion" role="status"></p>
      <div class="demo-formulario"></div>
      ${cuenta.id === "direccion" ? '<div class="demo-totales"></div>' : ""}
      <section class="tarjeta-lista" aria-label="Incidencias de ejemplo">
        <div class="demo-filtros">
          <div>
            <label class="form-label" for="buscar-demo">Buscar incidencia</label>
            <input type="search" id="buscar-demo" class="form-control" placeholder="Artículo o área">
          </div>
          <div>
            <label class="form-label" for="estado-demo">Estado</label>
            <select class="form-select" id="estado-demo">
              <option value="">Todos</option>
              ${opciones(ETIQUETAS)}
            </select>
          </div>
        </div>
        <label class="form-check filtro-check demo-solo-mias">
          <input class="form-check-input" type="checkbox" id="solo-mias-demo">
          <span class="form-check-label">Solo mis incidencias</span>
        </label>
        <p class="demo-total" role="status"></p>
        <div class="demo-resultados"></div>
      </section>` : `
      <h1>Probá GIM</h1>
      <p class="demo-intro">Elegí un rol. Podés consultar ejemplos y trabajar con tus propias incidencias de prueba.</p>
      <section class="tarjeta-lista" aria-label="Cuentas de demostración">${credencialesDemo()}</section>`}
    </main>
  </div>`;
  activarBotonTema(app);
  if (!cuenta) return;

  const buscar = app.querySelector("#buscar-demo");
  const estado = app.querySelector("#estado-demo");
  const soloMias = app.querySelector("#solo-mias-demo");
  const total = app.querySelector(".demo-total");
  const resultados = app.querySelector(".demo-resultados");
  const zonaFormulario = app.querySelector(".demo-formulario");
  const aviso = app.querySelector(".demo-notificacion");
  const totales = app.querySelector(".demo-totales");

  function filtrar() {
    const incidencias = [...listarIncidenciasDemo(), ...INCIDENCIAS];
    const consulta = buscar.value.trim().toLocaleLowerCase("es-AR");
    const lista = incidencias.filter((incidencia) =>
      (!estado.value || incidencia.id_estado === Number(estado.value)) &&
      (!soloMias.checked || incidencia.cuentaId === cuenta.id) &&
      `${incidencia.asunto} ${incidencia.area} ${incidencia.id}`.toLocaleLowerCase("es-AR").includes(consulta)
    );
    total.textContent = lista.length === 1 ? "1 incidencia" : `${lista.length} incidencias`;
    resultados.innerHTML = lista.length ? lista.map((item) => ficha(item, cuenta)).join("") : "<p>No hay coincidencias.</p>";
    if (totales) totales.innerHTML = resumen(incidencias);
  }

  function editar(incidencia, origen) {
    aviso.textContent = "";
    zonaFormulario.innerHTML = formulario(incidencia, cuenta);
    const form = zonaFormulario.querySelector("form");
    const asunto = form.elements.asunto;
    const descripcion = form.elements.descripcion;
    asunto.focus();
    form.addEventListener("input", () => {
      asunto.setCustomValidity("");
      descripcion.setCustomValidity("");
    });
    form.querySelector("[data-cancelar]").addEventListener("click", () => {
      zonaFormulario.replaceChildren();
      origen.focus();
    });
    form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      if (!asunto.value.trim() || !descripcion.value.trim()) {
        const campo = asunto.value.trim() ? descripcion : asunto;
        campo.setCustomValidity("Ingresá texto para guardar la incidencia.");
        campo.reportValidity();
        return;
      }
      const cambios = {
        asunto: asunto.value.trim(),
        descripcion: descripcion.value.trim(),
        area: "Pruebas",
        prioridad: Number(form.elements.prioridad.value),
        id_estado: Number(form.elements.estado.value),
      };
      if (!guardarIncidenciaDemo(incidencia?.id, cambios)) return;
      zonaFormulario.replaceChildren();
      aviso.textContent = incidencia ? "Incidencia actualizada." : "Incidencia creada.";
      aviso.tabIndex = -1;
      buscar.value = "";
      estado.value = "";
      filtrar();
      aviso.focus();
    });
  }

  buscar.addEventListener("input", filtrar);
  estado.addEventListener("change", filtrar);
  soloMias.addEventListener("change", filtrar);
  app.querySelector("[data-cambiar-rol]").addEventListener("click", () => {
    cerrarSesionDemo();
    pintar(app, new URLSearchParams());
    app.querySelector("h1").tabIndex = -1;
    app.querySelector("h1").focus();
  });
  const nuevo = app.querySelector("[data-nueva]");
  nuevo.addEventListener("click", () => editar(null, nuevo));
  resultados.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-editar]");
    if (!boton) return;
    const incidencia = listarIncidenciasDemo().find((item) => item.id === boton.dataset.editar && item.cuentaId === cuenta.id);
    if (incidencia) editar(incidencia, boton);
  });
  filtrar();
}
