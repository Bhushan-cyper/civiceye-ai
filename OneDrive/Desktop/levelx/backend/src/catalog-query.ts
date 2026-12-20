import type { Filter } from "mongodb";
import { z } from "zod";

export interface ProductDocument {
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  categorySlug: string;
  imageUrl?: string;
  variants: ProductVariantDocument[];
}

export interface ProductVariantDocument {
  sku: string;
  packLabel: string;
  pricePaise: number;
  isAvailable: boolean;
}

export const productListQuerySchema = z
  .object({
    q: z.string().trim().max(80).optional(),
    category: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export type ProductListQuery = z.infer<typeof productListQuerySchema>;



export function buildProductFilter(
  query: ProductListQuery,
): Filter<ProductDocument> {
  const filter: Filter<ProductDocument> = { isActive: true };

  if (query.category) {
    filter.categorySlug = query.category;
  }

  if (query.q) {
    filter.$text = { $search: query.q };
  }

  return filter;
}
