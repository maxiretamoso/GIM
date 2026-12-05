import jwt from "jsonwebtoken";
import * as authService from "../services/auth.service.js";
import { conDatosDemo } from "../db/index.js";
import { esCuentaDemo } from "../../shared/cuentasDemo.js";
import { PREFIJO_API } from "../../shared/constantes.js";

async function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Falta el token de acceso" });
  }

  let datosDelToken;
  try {
    datosDelToken = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }

  const demo = datosDelToken.demo === true;
  if (demo !== esCuentaDemo(datosDelToken.sub)) {
    return res.status(401).json({ error: "Sesión inválida" });
  }
  async function continuar() {
    req.usuario = await authService.validarSesion(datosDelToken);
    const fotoPropia = req.method === "PATCH" && req.baseUrl === `${PREFIJO_API}/usuarios`
      && req.path === `/${req.usuario.id_usuario}/avatar`;
    if (demo && req.method !== "GET" && req.method !== "HEAD" && !fotoPropia) {
      return res.status(403).json({ error: "La demo permite consultar datos y cambiar la foto propia." });
    }
    next();
  }
  return demo ? conDatosDemo(continuar) : continuar();
}

export default verificarToken;
