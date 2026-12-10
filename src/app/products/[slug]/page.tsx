import { db } from "@/db";
import { products, categories, productReviews } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import ProductDetailClient from "./product-detail-client";

export const dynamic = "force-dynamic";

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug));

    if (!product) notFound();

    const [category] = product.categoryId
      ? await db
          .select()
          .from(categories)
          .where(eq(categories.id, product.categoryId))
      : [null];

    const relatedProducts = product.categoryId
      ? await db
          .select()
          .from(products)
          .where(eq(products.categoryId, product.categoryId))
      : [];

    // A missing reviews table must not break the product page.
    const reviews = await db
      .select()
      .from(productReviews)
      .where(and(eq(productReviews.productId, product.id), eq(productReviews.isActive, true)))
      .orderBy(desc(productReviews.id))
      .catch(() => []);

    return (
      <ProductDetailClient
        product={product}
        category={category}
        reviewImages={reviews.map((r) => r.imageUrl)}
        relatedProducts={relatedProducts.filter((p) => p.id !== product.id).slice(0, 4)}
      />
    );
  } catch (error) {
    console.warn("[PRODUCT_DETAIL] Database unavailable or product missing.", error);
    notFound();
  }
}
