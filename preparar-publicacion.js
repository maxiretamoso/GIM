import { cp, writeFile } from "node:fs/promises";
import { especificacion } from "./server/config/swagger.js";

await cp(
  new URL("./server/publico/avatares/predefinidos/", import.meta.url),
  new URL("./public/publico/avatares/predefinidos/", import.meta.url),
  { recursive: true },
);
await writeFile(
  new URL("./server/config/openapi.json", import.meta.url),
  JSON.stringify(especificacion),
);
