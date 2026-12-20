"use client";

import Image from "next/image";
import { useTheme } from "@/context/ThemeContext";
import { withBase } from "@/lib/utils";

export default function Logo({
  className = "",
  size = 36,
}: {
  className?: string;
  size?: number;
}) {
  const { theme, mounted } = useTheme();
  const src =
    mounted && theme === "light"
      ? "/Logos/logo-light.webp"
      : "/Logos/logo-dark.webp";
  return (
    <Image
      src={withBase(src)}
      alt="تک شاپ"
      width={1408}
      height={768}
      style={{ height: size, width: "auto" }}
      className={className}
      loading="eager"
    />
  );
}
