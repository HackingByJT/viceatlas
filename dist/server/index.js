const headers = { "Cache-Control": "private, no-store" };
const json = (v, status = 200) => Response.json(v, { status, headers });
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname != "/api/progress") return env.ASSETS.fetch(req);
    const id = req.headers.get("oai-authenticated-user-id");
    if (!id) return json({ error: "Inicia sesión" }, 401);
    const key = "progress/" + encodeURIComponent(id) + ".json";
    if (req.method === "GET") {
      const obj = await env.BUCKET.get(key);
      return json(
        obj
          ? { version: obj.etag, data: await obj.json() }
          : { version: "", data: {} },
      );
    }
    if (
      req.method !== "PUT" ||
      req.headers.get("origin") !== url.origin ||
      req.headers.get("content-type") !== "application/json"
    )
      return json({}, 403);
    const body = await req.text();
    if (body.length > 1500000) return json({}, 413);
    let value;
    try {
      value = JSON.parse(body);
    } catch {
      return json({}, 400);
    }
    const { data, version } = value || {};
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      typeof version !== "string"
    )
      return json({}, 400);
    const obj = await env.BUCKET.put(key, JSON.stringify(data), {
      onlyIf: version ? { etagMatches: version } : { etagDoesNotMatch: "*" },
    });
    return obj ? json({ version: obj.etag }) : json({}, 409);
  },
};
