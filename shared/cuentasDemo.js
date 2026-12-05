export const CUENTAS_DEMO = [
  { usuario: "direccion@demo.gim", nombre: "Dirección" },
  { usuario: "sistemas@demo.gim", nombre: "Sistemas" },
  { usuario: "municipal@demo.gim", nombre: "Empleado municipal" },
];

export const CLAVE_DEMO = "gim-demo";

export function esCuentaDemo(usuario) {
  return CUENTAS_DEMO.some((cuenta) => cuenta.usuario === usuario);
}
