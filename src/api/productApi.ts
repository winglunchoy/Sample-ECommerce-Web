import type {
  PagedResult,
  ProductDetail,
  ProductListItem,
} from "../types/product";

const API_BASE = "https://localhost:7018/api";

export async function searchProducts(
  query: string,
  page: number = 1,
): Promise<PagedResult<ProductListItem>> {
  const res = await fetch(
    `${API_BASE}/Product/search?query=${encodeURIComponent(query)}&page=${page}`,
  );
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  const data: PagedResult<ProductListItem> = await res.json();
  return {
    items: Array.isArray(data.items) ? data.items : [],
    hasNextPage: data.hasNextPage,
    page: data.page,
  };
}

export async function getProductDetail(asin: string): Promise<ProductDetail> {
  const res = await fetch(`${API_BASE}/Product/details/${asin}`);
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json() as Promise<ProductDetail>;
}
