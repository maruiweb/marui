import { cacheLife } from "next/cache";

export type Stock = "in" | "soon" | null;

function classify(html: string): Stock {
  const match = html.match(/id="availability_value">([\s\S]*?)<\/p>/);
  if (!match) return null;
  const text = match[1];
  if (/out-of-stock|nen(?:&iacute;|í) skladem/i.test(text)) return null;
  if (/na cest/i.test(text)) return "soon";
  if (/skladem/i.test(text)) return "in";
  return null;
}

async function stockFor(url: string): Promise<Stock> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "tokyomarui-promo (stock badge)" },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    return classify(await response.text());
  } catch {
    return null;
  }
}

/** Availability scraped from the Anareus product pages; out of stock and failures both yield null. */
export async function getStock(urls: string[]): Promise<Record<string, Stock>> {
  "use cache";
  cacheLife("hours");
  const results = await Promise.all(urls.map(stockFor));
  return Object.fromEntries(urls.map((url, index) => [url, results[index]]));
}
