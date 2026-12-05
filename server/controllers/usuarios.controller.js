import { PREFIJO_API } from "../../shared/constantes.js";
import { conDatosDemo } from "../db/index.js";
import * as usuariosService from "../services/usuarios.service.js";
import { responderSiHayErroresDeValidacion } from "../utils/validarSolicitud.js";
import { archivoDelPredefinido } from "../config/avatares.js";

async function listar(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  const soloSistemas = req.query.rol === "sistemas";
  res.json(
    soloSistemas
      ? await usuariosService.listarEmpleadosDeSistemas()
      : await usuariosService.listarUsuarios()
  );
}

async function obtenerPorId(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  res.json(await usuariosService.obtenerUsuarioPorId(req.params.id, req.usuario));
}

async function crear(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  const usuario = await usuariosService.crearUsuario(req.body);
  res.status(201).location(`${PREFIJO_API}/usuarios/${usuario.id_usuario}`).json(usuario);
}

async function actualizar(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  res.json(await usuariosService.actualizarUsuario(req.params.id, req.body, req.usuario));
}

async function eliminar(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  await usuariosService.desactivarUsuario(req.params.id, req.usuario);
  res.status(204).end();
}

async function subirAvatar(req, res) {
  if (responderSiHayErroresDeValidacion(req, res)) return;
  const predefinido = req.body?.predefinido;
  if (!req.avatarSubido && !predefinido) {
    return res.status(400).json({ error: "Mandá una imagen en el campo 'avatar' o un avatar en 'predefinido'" });
  }
  const avatar = req.avatarSubido ?? { nombre: archivoDelPredefinido(predefinido) };
  res.json(await usuariosService.actualizarAvatar(req.params.id, avatar, req.usuario));
}

async function mostrarAvatarSubido(req, res, next) {
  const { archivo } = req.params;
  if (!/^avatar-[a-f0-9-]{36}\.(?:jpg|png|webp)$/.test(archivo)) return next();
  const avatar = await usuariosService.buscarAvatar(archivo)
    ?? await conDatosDemo(() => usuariosService.buscarAvatar(archivo));
  if (!avatar) return next();
  res.set("Cache-Control", "private, no-store");
  res.type(avatar.avatar_tipo).send(avatar.avatar_imagen);
}

export { listar, obtenerPorId, crear, actualizar, eliminar, subirAvatar, mostrarAvatarSubido };
