import app from "../server/index.js";

export default function servirApi(req, res) {
  const url = new URL(req.url, "http://localhost");
  const destino = url.searchParams.get("__gim_path");
  url.searchParams.delete("__gim_path");

  if (url.pathname === "/api/gim") {
    if (!destino || !/^\/(?:api\/v1\/|api-docs(?:\.json|\/|$)|publico\/avatares\/avatar-)/.test(destino)) {
      res.statusCode = 404;
      return res.end();
    }
    url.pathname = destino;
  }

  req.url = url.pathname + url.search;
  return app(req, res);
}
