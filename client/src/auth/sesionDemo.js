export const CLAVE_DEMO = "gim-demo";

export const CUENTAS_DEMO = [
  { id: "municipal", nombre: "Empleado municipal", usuario: "municipal@demo.gim" },
  { id: "sistemas", nombre: "Empleado de Sistemas", usuario: "sistemas@demo.gim" },
  { id: "direccion", nombre: "Dirección", usuario: "direccion@demo.gim" },
];

const CLAVE_ROL = "gim-demo-rol";
const CLAVE_INCIDENCIAS = "gim-demo-incidencias";

function cargar(clave, valorInicial) {
  try {
    return JSON.parse(sessionStorage.getItem(clave)) ?? valorInicial;
  } catch {
    return valorInicial;
  }
}

let cuentaId = cargar(CLAVE_ROL, null);
const recuperadas = cargar(CLAVE_INCIDENCIAS, []);
let creadas = Array.isArray(recuperadas) ? recuperadas : [];

function guardar(clave, valor) {
  try {
    sessionStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // La demo sigue funcionando en memoria cuando el navegador bloquea el almacenamiento.
  }
}

export function esUsuarioDemo(usuario) {
  return CUENTAS_DEMO.some((cuenta) => cuenta.usuario === usuario);
}

export function iniciarSesionDemo(usuario, contrasenia) {
  const cuenta = CUENTAS_DEMO.find((item) => item.usuario === usuario);
  if (!cuenta || contrasenia !== CLAVE_DEMO) return false;
  cuentaId = cuenta.id;
  guardar(CLAVE_ROL, cuentaId);
  return true;
}

export function leerCuentaDemo() {
  return CUENTAS_DEMO.find((cuenta) => cuenta.id === cuentaId);
}

export function cerrarSesionDemo() {
  cuentaId = null;
  guardar(CLAVE_ROL, cuentaId);
}

export function listarIncidenciasDemo() {
  return creadas;
}

export function guardarIncidenciaDemo(id, datos) {
  const cuenta = leerCuentaDemo();
  const actual = creadas.find((incidencia) => incidencia.id === id);
  if (!cuenta || (id && actual?.cuentaId !== cuenta.id)) return false;

  const incidencia = {
    ...datos,
    id: id || crypto.randomUUID(),
    cuentaId: cuenta.id,
    historial: actual
      ? [...actual.historial, "Se actualizó la incidencia de prueba."]
      : ["Se creó la incidencia de prueba."],
  };
  creadas = actual ? creadas.map((item) => item.id === id ? incidencia : item) : [incidencia, ...creadas];
  guardar(CLAVE_INCIDENCIAS, creadas);
  return true;
}
