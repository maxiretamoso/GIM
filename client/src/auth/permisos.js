import { ROLES, ESTADOS, SIN_RESOLVER } from "../../../shared/constantes.js";


// Reflejan lo que permite la API; el control real está siempre en el servidor.

export function esDirector(usuario) {
  return usuario.rol === ROLES.DIRECTOR;
}

export function esDeSistemas(usuario) {
  return usuario.rol === ROLES.EMPLEADO_SISTEMAS;
}

function esMunicipal(usuario) {
  return usuario.rol === ROLES.EMPLEADO_MUNICIPAL;
}

export function puedeCrearIncidencias(usuario) {
  return !usuario.demo && esMunicipal(usuario);
}

export function puedeCancelar(usuario, incidencia) {
  if (usuario.demo || incidencia.id_estado !== ESTADOS.PENDIENTE) return false;
  if (esDirector(usuario)) return true;
  return esMunicipal(usuario) && incidencia.creado_por === usuario.id_usuario;
}

export function puedeFinalizar(usuario, incidencia) {
  const sinResolver = SIN_RESOLVER.includes(incidencia.id_estado);
  return !usuario.demo && sinResolver && esDeSistemas(usuario) && incidencia.asignado_a === usuario.id_usuario;
}

export function puedeAsignar(usuario, incidencia) {
  const sinResolver = SIN_RESOLVER.includes(incidencia.id_estado);
  return !usuario.demo && sinResolver && esDirector(usuario);
}

export function puedeGestionarUsuarios(usuario) {
  return !usuario.demo && esDirector(usuario);
}

export function rutaDeInicio(usuario) {
  return esDirector(usuario) ? "/dashboard" : "/";
}
