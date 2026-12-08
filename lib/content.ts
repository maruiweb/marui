import csJson from "@/content/cs.json";
import productJson from "@/content/products.json";

export const cs = csJson;
export const products = productJson;
export type SiteContent = typeof csJson;
export type Product = (typeof productJson)[number];
