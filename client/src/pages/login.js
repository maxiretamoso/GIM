import { api } from "../api.js";
import { guardarSesion } from "../auth/session.js";
import { rutaDeInicio } from "../auth/permisos.js";
import { mensajeError } from "../ui/ui.js";
import { botonTema, activarBotonTema } from "../ui/tema.js";
import { esUsuarioDemo, iniciarSesionDemo } from "../auth/sesionDemo.js";
import { credencialesDemo } from "./demo.js";

let contenedor = null;

export async function pintar(zona) {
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
          <details class="acceso-demo">
            <summary>Cuentas para probar la demo</summary>
            ${credencialesDemo()}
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
  if (esUsuarioDemo(usuario.toLowerCase())) {
    if (iniciarSesionDemo(usuario.toLowerCase(), campoContrasenia.value)) {
      window.location.hash = "#/demo";
    } else {
      zona.innerHTML = mensajeError("La contraseña de la cuenta demo es incorrecta.");
    }
    return;
  }

  zona.innerHTML = "";
  boton.disabled = true;
  boton.textContent = "Ingresando...";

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
    boton.textContent = "Ingresar";
  }
}
