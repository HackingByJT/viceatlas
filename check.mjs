import { groups } from "./groups.mjs";
import data from "./data.json" with { type: "json" };
import { existsSync } from "node:fs";
import assert from "node:assert";
assert.deepEqual(
  groups.flatMap((g) => g[2]).sort(),
  Object.keys(data.cats).sort(),
);
for (const p of data.items)
  for (const mode of ["day", "night"])
    for (let z = 0; z <= 2; z++)
      assert(
        existsSync(
          "dist/base/" +
            mode +
            "-" +
            z +
            "-" +
            Math.floor((p.y * 2 ** z) / 256) +
            "-" +
            Math.floor((p.x * 2 ** z) / 256) +
            ".webp",
        ),
        p.id,
      );
console.log(groups.length, data.items.length);
