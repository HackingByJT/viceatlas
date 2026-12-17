import w from "../worker.mjs";
import assert from "node:assert/strict";
const objects = new Map();
const env = {
  BUCKET: {
    get: async (k) => objects.get(k),
    put: async (k, v, { onlyIf }) => {
      const old = objects.get(k);
      if (old ? old.etag !== onlyIf.etagMatches : !onlyIf.etagDoesNotMatch)
        return null;
      const obj = {
        etag: crypto.randomUUID(),
        json: async () => JSON.parse(v),
      };
      objects.set(k, obj);
      return obj;
    },
  },
};
const call = (user, body) =>
  w.fetch(
    new Request("https://example.com/api/progress", {
      method: body ? "PUT" : "GET",
      headers: {
        origin: "https://example.com",
        "content-type": "application/json",
        ...(user ? { "oai-authenticated-user-id": user } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    }),
    env,
  );
assert.equal((await call("")).status, 401);
let a = await (await call("A")).json();
a.data["p:card"] = true;
assert.equal((await call("A", a)).status, 200);
assert.equal((await call("A", a)).status, 409);
assert.deepEqual((await (await call("B")).json()).data, {});
const b = await (await call("A")).json();
assert.equal(b.data["p:card"], true);
b.data["g:abc"] = 5;
assert.equal((await call("A", b)).status, 200);
console.log("OK");
