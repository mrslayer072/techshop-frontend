import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { products } from "@/data/products";
import { toPersianDigits } from "@/lib/utils";

export default function CategoryShowcase() {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
      <h2 className="text-xl md:text-2xl font-bold text-fg-primary mb-6">
        دسته‌بندی‌ها
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {CATEGORIES.map((cat) => {
          const count = products.filter(
            (p) => p.categorySlug === cat.slug,
          ).length;
          return (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center gap-3 p-6 rounded-2xl bg-bg-card border border-line hover:border-accent/40 hover:shadow-card transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-xl bg-accent-soft flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <cat.Icon size={26} className="text-accent-text" />
              </div>
              <span className="font-semibold text-fg-primary text-sm">
                {cat.name}
              </span>
              <span className="text-xs text-fg-muted">
                {toPersianDigits(count)} محصول
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
