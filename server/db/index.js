import "dotenv/config";
import { Pool } from "pg";
import { AsyncLocalStorage } from "node:async_hooks";

const contextoDemo = new AsyncLocalStorage();
const configuracion = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true"
    ? { ca: process.env.DB_SSL_CA?.replaceAll("\\n", "\n"), rejectUnauthorized: true }
    : false,
  max: process.env.VERCEL ? 2 : 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
};

const privado = new Pool({
  ...configuracion,
  options: process.env.DB_SCHEMA ? `-c search_path=${process.env.DB_SCHEMA}` : undefined,
});
const demo = new Pool({ ...configuracion, max: 2, options: "-c search_path=gim_visita" });
for (const conexion of [privado, demo]) {
  conexion.on("error", (err) => console.error("Error en el pool de conexiones:", err));
}

const pool = {
  query: (...args) => (contextoDemo.getStore() ? demo : privado).query(...args),
  end: () => Promise.all([privado.end(), demo.end()]),
};

export function conDatosDemo(accion) {
  return contextoDemo.run(true, accion);
}

async function conTransaccion(callback) {
  const cliente = await (contextoDemo.getStore() ? demo : privado).connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await callback(cliente);
    await cliente.query("COMMIT");
    return resultado;
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
}

export { conTransaccion };

export default pool;
