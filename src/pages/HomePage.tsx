import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import SkeletonGrid from "../components/SkeletonGrid";
import { searchProducts } from "../api/productApi";
import type { ProductListItem } from "../types/product";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  // Sentinel element watched by IntersectionObserver
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Fetch a specific page and append products/show new products
  const fetchPage = useCallback(
    async (q: string, pageNum: number, append: boolean) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const { items, hasNextPage } = await searchProducts(q, pageNum);
        setProducts((prev) => (append ? [...prev, ...items] : items));
        setPage(pageNum);
        setHasMore(hasNextPage);
      } catch (err) {
        setError((err as Error).message);
        if (!append) setProducts([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [products.length],
  );

  // Reset and load page 1 whenever the query changes
  useEffect(() => {
    if (query) {
      setSearched(true);
      setProducts([]);
      setPage(1);
      setHasMore(false);
      fetchPage(query, 1, false);
    } else {
      setSearched(false);
      setProducts([]);
    }
  }, [query]);

  // IntersectionObserver — fires when sentinel enters the viewport
  useEffect(() => {
    if (!sentinelRef.current || !hasMore || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          fetchPage(query, page + 1, true);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, page, query, fetchPage]);

  return (
    <div className="home-content">
      <div className="page-wrapper">
        {searched && !loading && (
          <div className="results-bar">
            <div className="results-count">
              {products.length > 0 ? (
                <>
                  Showing results for{" "}
                  <span className="results-keyword">"{query}"</span>
                </>
              ) : error ? (
                <span style={{ color: "var(--amazon-red)" }}>
                  Error loading results
                </span>
              ) : (
                <>
                  No results for{" "}
                  <span className="results-keyword">"{query}"</span>
                </>
              )}
            </div>
          </div>
        )}

        {loading && <SkeletonGrid count={12} />}

        {error && !loading && (
          <div className="error-state">
            <h2>⚠️ Something went wrong</h2>
            <p>{error}</p>
            <button
              className="btn-link"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => fetchPage(query, 1, false)}
            >
              Try again
            </button>
          </div>
        )}

        {searched && !loading && !error && products.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2>No results found</h2>
            <p>Try different keywords or check your spelling</p>
          </div>
        )}

        {!searched && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <h2>Start Shopping</h2>
            <p>Use the search bar above to explore millions of items</p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.asin} product={p} />
            ))}
          </div>
        )}

        {loadingMore && <SkeletonGrid count={6} />}

        {searched &&
          !loading &&
          !hasMore &&
          products.length > 0 &&
          !loadingMore && (
            <p
              style={{
                textAlign: "center",
                color: "var(--amazon-text-muted)",
                padding: "24px 0",
                fontSize: "13px",
              }}
            >
              — End of results shown —
            </p>
          )}

        {hasMore && <div ref={sentinelRef} style={{ height: 1 }} />}
      </div>
    </div>
  );
}
