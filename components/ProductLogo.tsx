import Image from "next/image";
import type { ProductLinks } from "@/lib/products";

/** `className` gives the size and, for the logos that fill a square, how round its corners are. */
export function ProductLogo({ product, size, className, alt = "", priority }: { product: ProductLinks; size: number; className: string; alt?: string; priority?: boolean }) {
  return (
    <span className={`relative block flex-shrink-0 overflow-hidden ${className} ${product.round ? "!rounded-full bg-white" : ""}`}>
      <Image src={product.logo} alt={alt} fill sizes={`${size}px`} className={`object-contain ${product.round ? "" : "scale-[1.2]"}`} priority={priority} />
    </span>
  );
}
