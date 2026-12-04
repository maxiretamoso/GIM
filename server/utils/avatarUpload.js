import { randomUUID } from "node:crypto";
import { crearError } from "./httpError.js";

const MAX_AVATAR = 2 * 1024 * 1024;
const MAX_MULTIPART = MAX_AVATAR + 16 * 1024;
const TIPOS = {
  "image/jpeg": ["jpg", Buffer.from("ffd8ff", "hex")],
  "image/png": ["png", Buffer.from("89504e470d0a1a0a", "hex")],
  "image/webp": ["webp", Buffer.from("52494646", "hex")],
};

async function leerAvatar(req, res, next) {
  if (!req.is("multipart/form-data")) return next();
  const errorDemasiadoGrande = () => crearError(400, "El archivo supera el tamaño máximo de 2 MB");
  if (Number(req.get("content-length")) > MAX_MULTIPART) throw errorDemasiadoGrande();

  const trozos = [];
  let total = 0;
  for await (const trozo of req.iterator({ destroyOnReturn: false })) {
    total += trozo.length;
    if (total > MAX_MULTIPART) {
      req.resume();
      throw errorDemasiadoGrande();
    }
    trozos.push(trozo);
  }

  let formulario;
  try {
    formulario = await new Response(Buffer.concat(trozos, total), {
      headers: { "Content-Type": req.get("content-type") },
    }).formData();
  } catch {
    throw crearError(400, "El formulario de avatar no es válido");
  }

  const imagen = formulario.get("avatar");
  const predefinido = formulario.get("predefinido");
  if (
    formulario.getAll("avatar").length > 1 || formulario.getAll("predefinido").length > 1 ||
    [...formulario.keys()].some((campo) => campo !== "avatar" && campo !== "predefinido") ||
    (predefinido !== null && typeof predefinido !== "string")
  ) {
    throw crearError(400, "El formulario de avatar no es válido");
  }

  if (imagen !== null) {
    if (!(imagen instanceof File) || !Object.hasOwn(TIPOS, imagen.type)) {
      throw crearError(400, "Solo se permiten imágenes jpg, png o webp");
    }
    if (imagen.size > MAX_AVATAR) throw errorDemasiadoGrande();
    const datos = Buffer.from(await imagen.arrayBuffer());
    const [extension, firma] = TIPOS[imagen.type];
    if (
      !datos.subarray(0, firma.length).equals(firma) ||
      (extension === "webp" && datos.toString("ascii", 8, 12) !== "WEBP")
    ) {
      throw crearError(400, "La imagen no coincide con el formato indicado");
    }
    req.avatarSubido = {
      nombre: `avatar-${randomUUID()}.${extension}`,
      datos,
      tipo: imagen.type,
    };
  }
  req.body = predefinido === null ? {} : { predefinido };
  next();
}

export { leerAvatar };
