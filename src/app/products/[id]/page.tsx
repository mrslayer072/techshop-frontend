import { notFound } from "next/navigation";
import { getAllProductIds, getProductById } from "@/lib/api";
import ProductDetail from "@/components/ProductDetail";

export async function generateStaticParams() {
  const ids = await getAllProductIds();
  return ids.map((id) => ({ id }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
