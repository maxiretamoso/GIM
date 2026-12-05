function validarEntorno() {
  const requeridas = ["DB_HOST", "DB_USER", "DB_NAME", "JWT_SECRET"];
  const faltantes = requeridas.filter((nombre) => !process.env[nombre]);

  if (faltantes.length) {
    console.error("[entorno] Faltan variables obligatorias: " + faltantes.join(", "));
    console.error("[entorno] Copiá server/.env.example como server/.env y completalo antes de arrancar.");
    process.exit(1);
  }

  if (!process.env.DB_PASSWORD) {
    if (process.env.NODE_ENV === "production") {
      console.error("[entorno] DB_PASSWORD es obligatoria en producción.");
      process.exit(1);
    }
    console.warn("[entorno] DB_PASSWORD vacía: solo sirve si la base acepta conexiones sin contraseña.");
  }

  if (process.env.NODE_ENV === "production" && process.env.DB_SSL !== "true") {
    console.error("[entorno] Activá DB_SSL para conectar a la base en producción.");
    process.exit(1);
  }

  if (process.env.DB_SCHEMA && !/^[a-z_][a-z0-9_]*$/.test(process.env.DB_SCHEMA)) {
    console.error("[entorno] DB_SCHEMA tiene un formato inválido.");
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.error("[entorno] JWT_SECRET necesita al menos 32 caracteres.");
    process.exit(1);
  }

  if (process.env.DB_PASSWORD && process.env.JWT_SECRET === process.env.DB_PASSWORD) {
    console.error("[entorno] JWT_SECRET debe ser distinto de DB_PASSWORD.");
    process.exit(1);
  }
}

export default validarEntorno;
