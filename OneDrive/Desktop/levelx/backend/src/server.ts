import cors from "cors";
import dotenv from "dotenv";
import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  closeDatabase,
  ensureProductIndexes,
  getDatabase,
} from "./database.js";
import {
  buildProductFilter,
  productListQuerySchema,
  type ProductDocument,
} from "./catalog-query.js";
import { ApiError } from "./errors.js";
import { ObjectId } from "mongodb";
import { z } from "zod";

const localEnvPath = resolve(process.cwd(), "../.env.local");

if (existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
}

const productVariantSchema = z.object({
  sku: z.string().trim().min(1).max(80),
  packLabel: z.string().trim().min(1).max(80),
  pricePaise: z.number().int().nonnegative(),
  isAvailable: z.boolean(),
});

const productDocumentSchema = z.object({
  _id: z.instanceof(ObjectId),
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(160),
  categorySlug: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500),
  imageUrl: z
    .string()
    .url()
    .refine((value) => value.startsWith("https://"))
    .optional(),
  variants: z.array(productVariantSchema).min(1),
});

const app = express();
const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ??
  "http://localhost:3000,http://127.0.0.1:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    methods: ["GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 86400,
  }),
);
app.use(express.json({ limit: "32kb" }));
app.use(
  "/api",
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        error: {
          code: "rate_limit_exceeded",
          message: "Too many requests. Please try again shortly.",
        },
      });
    },
  }),
);

app.get("/health/live", (_request, response) => {
  response.status(200).json({ status: "alive" });
});

app.get("/health/ready", async (_request, response) => {
  try {
    const database = await getDatabase();
    await database.command({ ping: 1 });
    response.status(200).json({ status: "ready" });
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "readiness_check_failed",
        errorName: error instanceof Error ? error.name : "UnknownError",
      }),
    );
    response.status(503).json({
      status: "not_ready",
      dependency: "mongodb",
    });
  }
});

app.get("/api/v1/products", async (request, response) => {
  const parsedQuery = productListQuerySchema.safeParse(request.query);

  if (!parsedQuery.success) {
    response.status(400).json({
      error: {
        code: "invalid_query",
        message: "The product query parameters are invalid.",
      },
    });
    return;
  }

  const database = await getDatabase();
  await ensureProductIndexes(database);
  const products = await database
    .collection<ProductDocument & { _id: ObjectId }>("products")
    .find(buildProductFilter(parsedQuery.data), {
      projection: {
        name: 1,
        slug: 1,
        categorySlug: 1,
        description: 1,
        imageUrl: 1,
        variants: 1,
      },
    })
    .sort(
      parsedQuery.data.q
        ? { score: { $meta: "textScore" } }
        : { name: 1 },
    )
    .limit(parsedQuery.data.limit)
    .toArray();

  const validatedProducts = products.map((product) =>
    productDocumentSchema.parse(product),
  );

  response.status(200).json({
    data: validatedProducts.map((product) => ({
      id: product._id.toHexString(),
      name: product.name,
      slug: product.slug,
      categorySlug: product.categorySlug,
      description: product.description,
      imageUrl: product.imageUrl,
      variants: product.variants,
    })),
    meta: {
      count: validatedProducts.length,
      limit: parsedQuery.data.limit,
    },
  });
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  request: Request,
  response: Response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ApiError) {
    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    isRecord(error) &&
    error.status === 400
  ) {
    response.status(400).json({
      error: {
        code: "invalid_json",
        message: "The request body must contain valid JSON.",
      },
    });
    return;
  }

  console.error(
    JSON.stringify({
      event: "api_request_failed",
      method: request.method,
      path: request.path,
      errorName: error instanceof Error ? error.name : "UnknownError",
    }),
  );
  response.status(500).json({
    error: {
      code: "internal_error",
      message: "An unexpected error occurred.",
    },
  });
};

app.use(errorHandler);

const port = Number(process.env.PORT ?? 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const server = app.listen(port, "0.0.0.0", () => {
  console.info(JSON.stringify({ event: "api_started", port }));
});

function shutdown(signal: string): void {
  console.info(JSON.stringify({ event: "api_stopping", signal }));
  server.close((error) => {
    if (error) {
      console.error(
        JSON.stringify({ event: "api_close_failed", errorName: error.name }),
      );
      process.exitCode = 1;
    }

    void closeDatabase().catch((closeError: unknown) => {
      console.error(
        JSON.stringify({
          event: "mongo_close_failed",
          errorName:
            closeError instanceof Error ? closeError.name : "UnknownError",
        }),
      );
      process.exitCode = 1;
    });
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
