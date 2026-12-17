import test from "node:test";
import assert from "node:assert/strict";
import { newKey, vault } from "../cloud.mjs";

// Simula la tabla atlas_sync de Supabase con la comprobación de revisión.
function fakeSupabase() {
  const rows = new Map();
  globalThis.fetch = async (url, { method = "GET", headers, body }) => {
    const auth = headers["x-client-info"].split("/")[1];
    const { createHash } = await import("node:crypto");
    const vaultId = createHash("sha256").update(auth).digest("hex");
    const q = new URL(url).searchParams;
    const send = (v, status = 200) =>
      new Response(JSON.stringify(v), { status });
    const row = rows.get(vaultId);
    if (method === "GET") return send(row ? [row] : []);
    const v = JSON.parse(body);
    if (method === "POST") {
      if (v.vault !== vaultId) return send({}, 403);
      if (row) return send({}, 409);
      const r = { vault: vaultId, payload: v.payload, revision: crypto.randomUUID() };
      rows.set(vaultId, r);
      return send([r], 201);
    }
    if (method === "PATCH") {
      if (!row || q.get("revision") !== "eq." + row.revision) return send([]);
      Object.assign(row, v);
      return send([row]);
    }
  };
  return rows;
}

test("newKey genera 48 caracteres hexadecimales", () => {
  assert.match(newKey(), /^[a-f0-9]{48}$/);
  assert.notEqual(newKey(), newKey());
});

test("vault rechaza claves mal formadas", async () => {
  await assert.rejects(vault("abc"), /Clave incorrecta/);
});

test("ida y vuelta cifrada con control de revisión", async () => {
  const rows = fakeSupabase();
  const secret = newKey();
  const store = await vault(secret);
  assert.equal(await store.read(), null);
  assert.equal(await store.write("", { "p:a": true }), true);
  const [row] = rows.values();
  assert.ok(!row.payload.includes("p:a"), "el contenido viaja cifrado");
  const first = await store.read();
  assert.deepEqual(first.data, { "p:a": true });
  assert.equal(await store.write(first.version, { "p:b": true }), true);
  assert.equal(await store.write(first.version, { "p:c": true }), false);
  assert.deepEqual((await store.read()).data, { "p:b": true });
  assert.equal(await (await vault(newKey())).read(), null);
});
