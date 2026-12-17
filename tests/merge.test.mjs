import test from "node:test";
import assert from "node:assert/strict";
import { equal, merge } from "../merge.mjs";

test("equal compara en profundidad", () => {
  assert.ok(equal({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }));
  assert.ok(!equal({ a: 1 }, { a: 1, b: undefined }));
  assert.ok(!equal([1], { 0: 1 }));
});

test("sin cambios locales conserva lo remoto", () => {
  const before = { "p:a": true };
  assert.deepEqual(merge(before, { "p:a": true }, { "p:a": true, "p:b": true }), {
    "p:a": true,
    "p:b": true,
  });
});

test("un borrado local se propaga", () => {
  assert.deepEqual(merge({ "p:a": true }, {}, { "p:a": true, "p:b": true }), {
    "p:b": true,
  });
});

test("primera combinación une marcas, contadores y ruta", () => {
  const now = { "p:a": true, "g:x": 2, route: ["r1", "r2"] };
  const data = { "p:b": true, "g:x": 5, route: ["r2", "r3"] };
  assert.deepEqual(merge({}, now, data), {
    "p:a": true,
    "p:b": true,
    "g:x": 5,
    route: ["r2", "r3", "r1"],
  });
});

test("una edición local posterior gana a lo remoto", () => {
  assert.deepEqual(merge({ "g:x": 5 }, { "g:x": 1 }, { "g:x": 7 }), { "g:x": 1 });
});
