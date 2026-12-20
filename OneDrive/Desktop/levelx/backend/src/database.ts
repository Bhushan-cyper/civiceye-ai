import { MongoClient, type Db } from "mongodb";
import { ApiError } from "./errors.js";

let clientPromise: Promise<MongoClient> | undefined;
let productIndexesPromise: Promise<void> | undefined;

export async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new ApiError(
      503,
      "database_not_configured",
      "The database is not configured.",
    );
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      appName: "tezly-api",
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });

    clientPromise = client.connect().catch((error: unknown) => {
      clientPromise = undefined;
      console.error(
        JSON.stringify({
          event: "mongo_connection_failed",
          errorName: error instanceof Error ? error.name : "UnknownError",
        }),
      );
      throw new ApiError(
        503,
        "database_unavailable",
        "The database is unavailable.",
      );
    });
  }

  const client = await clientPromise;
  const databaseName = process.env.MONGODB_DATABASE?.trim() || "tezly";

  return client.db(databaseName);
}

export async function ensureProductIndexes(database: Db): Promise<void> {
  if (!productIndexesPromise) {
    productIndexesPromise = Promise.all([
      database.collection("products").createIndex(
        { isActive: 1, categorySlug: 1, name: 1 },
        { name: "products_active_category_name" },
      ),
      database.collection("products").createIndex(
        { name: "text", description: "text" },
        { name: "products_text" },
      ),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        productIndexesPromise = undefined;
        console.error(
          JSON.stringify({
            event: "product_indexes_unavailable",
            errorName: error instanceof Error ? error.name : "UnknownError",
          }),
        );
        throw new ApiError(
          503,
          "catalog_unavailable",
          "The catalog is unavailable.",
        );
      });
  }

  await productIndexesPromise;
}

export async function closeDatabase(): Promise<void> {
  const pendingClient = clientPromise;
  clientPromise = undefined;
  productIndexesPromise = undefined;

  if (pendingClient) {
    const client = await pendingClient;
    await client.close();
  }
}
