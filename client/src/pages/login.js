import { api } from "../api.js";
import { guardarSesion } from "../auth/session.js";
import { rutaDeInicio } from "../auth/permisos.js";
import { mensajeError } from "../ui/ui.js";
import { botonTema, activarBotonTema } from "../ui/tema.js";
import { CLAVE_DEMO, CUENTAS_DEMO } from "../../../shared/cuentasDemo.js";

let contenedor = null;

export async function pintar(zona, abrirDemo = false) {
  contenedor = zona;

  contenedor.innerHTML = `
    <main class="pantalla-login">
      <section class="login-marca">
        <img src="/gim-marca.svg" alt="" width="236" height="106">
        <h1>Gestión de Incidencias Municipales</h1>
      </section>

      <section class="login-formulario">
        <div class="login-tema">${botonTema()}</div>
        <form novalidate>
          <h2>Ingresá a tu cuenta</h2>

          <div class="mb-3">
            <label class="form-label" for="usuario">Usuario</label>
            <input class="form-control" type="text" id="usuario" name="usuario" placeholder="usuario@correo.com" autocomplete="username">
          </div>

          <div class="mb-3">
            <label class="form-label" for="contrasenia">Contraseña</label>
            <div class="login-campo-contrasenia">
              <input class="form-control" type="password" id="contrasenia" name="contrasenia" placeholder="Contraseña" autocomplete="current-password">
              <button type="button" class="mostrar-contrasenia" aria-label="Mostrar u ocultar contraseña" aria-controls="contrasenia" aria-pressed="false">Mostrar</button>
            </div>
          </div>

          <button class="btn btn-gim w-100" type="submit" id="boton-ingresar">Ingresar</button>
          <div class="zona-error"></div>
          <details class="acceso-demo"${abrirDemo ? " open" : ""}>
            <summary>Probar GIM con una cuenta demo</summary>
            <p class="demo-limites">Podés consultar las pantallas de tu rol y cambiar la foto de la cuenta demo. La edición de incidencias, catálogos, usuarios y contraseñas requiere acceso privado.</p>
            <p class="demo-clave">Clave compartida <code>${CLAVE_DEMO}</code></p>
            <ul class="demo-cuentas">
              ${CUENTAS_DEMO.map(({ usuario, nombre }) => `<li>
                <span><strong>${nombre}</strong><code>${usuario}</code></span>
                <button type="button" class="btn btn-outline-secondary btn-sm" data-demo="${usuario}"
                  aria-label="Entrar como ${nombre}">Entrar</button>
              </li>`).join("")}
            </ul>
          </details>
        </form>
      </section>
    </main>`;

  activarBotonTema(contenedor);
  const campoContrasenia = contenedor.querySelector("#contrasenia");
  const verContrasenia = contenedor.querySelector(".mostrar-contrasenia");
  verContrasenia.addEventListener("click", () => {
    const visible = campoContrasenia.type === "password";
    campoContrasenia.type = visible ? "text" : "password";
    verContrasenia.setAttribute("aria-pressed", String(visible));
    verContrasenia.textContent = visible ? "Ocultar" : "Mostrar";
  });
  contenedor.querySelector("form").addEventListener("submit", manejarEnvio);
  contenedor.querySelectorAll("[data-demo]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const formulario = boton.form;
      if (formulario.querySelector("#boton-ingresar").disabled) return;
      formulario.elements.usuario.value = boton.dataset.demo;
      formulario.elements.contrasenia.value = CLAVE_DEMO;
      formulario.requestSubmit();
    });
  });
  contenedor.querySelector("#usuario").focus();
}

async function manejarEnvio(evento) {
  evento.preventDefault();

  const campoUsuario = contenedor.querySelector("#usuario");
  const campoContrasenia = contenedor.querySelector("#contrasenia");
  const zona = contenedor.querySelector(".zona-error");
  const boton = contenedor.querySelector("#boton-ingresar");

  if (!campoUsuario.value.trim() || !campoContrasenia.value.trim()) {
    zona.innerHTML = mensajeError("Completá usuario y contraseña");
    return;
  }

  const usuario = campoUsuario.value.trim();
  zona.innerHTML = "";
  if (boton.disabled) return;
  boton.disabled = true;
  boton.setAttribute("aria-busy", "true");
  boton.innerHTML = '<span class="gim-carga-boton" aria-hidden="true"></span> Ingresando…';

  try {
    const datos = await api.post("/auth/login", {
      usuario,
      contrasenia: campoContrasenia.value,
    });
    guardarSesion(datos);
    window.location.hash = `#${rutaDeInicio(datos.usuario)}`;
  } catch (e) {
    zona.innerHTML = mensajeError(e.message);
    boton.disabled = false;
    boton.removeAttribute("aria-busy");
    boton.textContent = "Ingresar";
  }
}
