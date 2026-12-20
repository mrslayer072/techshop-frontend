import {
  Smartphone,
  Laptop,
  Headphones,
  Tablet,
  Plug,
  type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/types";

export const CATEGORIES: {
  slug: CategorySlug;
  name: string;
  Icon: LucideIcon;
}[] = [
  { slug: "mobiles", name: "موبایل", Icon: Smartphone },
  { slug: "laptops", name: "لپ‌تاپ", Icon: Laptop },
  { slug: "headphones", name: "هدفون", Icon: Headphones },
  { slug: "tablets", name: "تبلت", Icon: Tablet },
  { slug: "accessories", name: "لوازم جانبی", Icon: Plug },
];
