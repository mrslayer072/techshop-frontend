import { products } from "@/data/products";
import type { Product, CategorySlug, SortBy } from "@/types";

function sortProducts(list: Product[], sortBy?: SortBy): Product[] {
  if (!sortBy) return list;
  switch (sortBy) {
    case "newest":
      return list; // preserve natural order (newest first in the array)
    case "cheapest":
      return list.sort((a, b) => a.price - b.price);
    case "expensive":
      return list.sort((a, b) => b.price - a.price);
    case "popular":
      return list.sort((a, b) => b.reviewCount - a.reviewCount);
    default:
      return list;
  }
}

export function getProducts(filters?: {
  category?: string;
  search?: string;
  discountOnly?: boolean;
  sortBy?: SortBy;
}): Product[] {
  let result = [...products];
  if (filters?.category) {
    result = result.filter((p) => p.categorySlug === filters.category);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }
  if (filters?.discountOnly) {
    result = result.filter((p) => p.originalPrice && p.originalPrice > p.price);
  }
  return sortProducts(result, filters?.sortBy);
}

export async function searchProducts(
  query: string,
  limit: number = 5,
): Promise<Product[]> {
  if (!query.trim()) return [];
  const q = query.trim().toLowerCase();
  return products
    .filter((p) => p.name.toLowerCase().includes(q))
    .slice(0, limit);
}

export async function getDiscountedProducts(): Promise<Product[]> {
  return getProducts({ discountOnly: true });
}

export async function getDiscountedByCategory(
  slug: CategorySlug,
  limit = 10,
): Promise<Product[]> {
  const discounted = getProducts({ category: slug, discountOnly: true });
  return discounted.sort(() => Math.random() - 0.5).slice(0, limit);
}

export async function getProductById(id: string): Promise<Product | null> {
  return products.find((p) => p.id === id) ?? null;
}

export function getRelatedProducts(
  productId: string,
  categorySlug: string,
  limit: number = 6,
): Product[] {
  return products
    .filter((p) => p.categorySlug === categorySlug && p.id !== productId)
    .slice(0, limit);
}

export async function getAllProductIds(): Promise<string[]> {
  return products.map((p) => p.id);
}
