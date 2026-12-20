import assert from "node:assert/strict";
import test from "node:test";
import {
  buildProductFilter,
  productListQuerySchema,
} from "./catalog-query.js";

test("catalog query trims search text and applies a bounded default limit", () => {
  const query = productListQuerySchema.parse({ q: "  fresh milk  " });

  assert.deepEqual(query, {
    q: "fresh milk",
    limit: 20,
  });
});

test("catalog query rejects excessive limits and malformed category slugs", () => {
  assert.equal(
    productListQuerySchema.safeParse({ limit: 51 }).success,
    false,
  );
  assert.equal(
    productListQuerySchema.safeParse({ category: "../stores" }).success,
    false,
  );
});

test("catalog search creates a text-search filter rather than a user regex", () => {
  const query = productListQuerySchema.parse({
    q: "milk.*",
    category: "dairy-eggs",
    limit: "10",
  });

  assert.deepEqual(buildProductFilter(query), {
    isActive: true,
    categorySlug: "dairy-eggs",
    $text: { $search: "milk.*" },
  });
});
