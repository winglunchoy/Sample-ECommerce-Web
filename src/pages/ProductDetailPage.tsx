import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import StarRating from "../components/StarRating";
import { getProductDetail } from "../api/productApi";
import type { ProductDetail } from "../types/product";
import { useCartStore } from "../store/cartStore";

function calculateDiscount(
  original: string | null | undefined,
  current: string | null | undefined,
): number | null {
  if (!original || !current) return null;
  const orig = parseFloat(original.replace(/[^0-9.]/g, ""));
  const curr = parseFloat(current.replace(/[^0-9.]/g, ""));
  if (!orig || !curr || orig <= curr) return null;
  return Math.round(((orig - curr) / orig) * 100);
}

function formatPrice(price: string | null | undefined) {
  if (!price) return null;
  const num = parseFloat(price.replace(/[^0-9.]/g, ""));
  const sym = price.match(/[^0-9.,\s]+/)?.[0] ?? "$";
  return { sym, num: num.toFixed(2) };
}

interface RatingDistributionProps {
  distribution: Record<string, number>;
}

function RatingDistribution({ distribution }: RatingDistributionProps) {
  if (!distribution || Object.keys(distribution).length === 0) return null;
  const total = Object.values(distribution).reduce((a, b) => a + b, 0);
  const levels = ["5", "4", "3", "2", "1"];

  return (
    <div className="rating-dist-section">
      <h3>Customer Reviews</h3>
      {levels.map((level) => {
        const count = distribution[level] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div key={level} className="rating-dist-row">
            <span className="rating-dist-label">{level}</span>
            <div className="rating-dist-bar-bg">
              <div
                className="rating-dist-bar-fill"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="rating-dist-pct">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}

export default function ProductDetailPage() {
  const { asin } = useParams<{ asin: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);
  const [selectedVariations, setSelectedVariations] = useState<
    Record<string, string>
  >({});

  const addToCart = useCartStore((state) => state.addItem);

  const handleAddCart = () => {
    if (product) {
      addToCart(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addToCart(product);
      alert("Item added! Moving to checkout (demo)");
    }
  };

  useEffect(() => {
    if (!asin) return;
    setLoading(true);
    setError(null);
    setActiveImg(0);

    getProductDetail(asin)
      .then((data) => {
        setProduct(data);
        if (data.variations) {
          const init: Record<string, string> = {};
          Object.entries(data.variations).forEach(([key, variants]) => {
            if (variants && variants.length > 0) {
              const selected =
                variants.find((v) => v.isSelected) || variants[0];
              init[key] = selected.asin;
            }
          });
          setSelectedVariations(init);
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [asin]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "360px 1fr 260px",
            gap: 24,
            marginTop: 16,
          }}
        >
          <div className="skeleton-card">
            <div
              className="skeleton skeleton-img"
              style={{ aspectRatio: "1", minHeight: 320 }}
            />
          </div>
          <div className="skeleton-card" style={{ padding: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[100, 80, 60, 40, 70, 50].map((w, i) => (
                <div
                  key={i}
                  className="skeleton skeleton-line"
                  style={{ width: `${w}%`, height: i === 0 ? 24 : 14 }}
                />
              ))}
            </div>
          </div>
          <div className="skeleton-card" style={{ padding: 20, height: 220 }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper">
        <div className="error-state">
          <h2>⚠️ Failed to load product</h2>
          <p>{error}</p>
          <Link to="/" className="btn-link">
            ← Back to search
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = product.images ?? [];
  const discount = calculateDiscount(product.originalPrice, product.price);
  const isInStock =
    !product.productAvailability ||
    product.productAvailability.toLowerCase().includes("in stock");
  const priceData = formatPrice(product.price);

  return (
    <div className="page-wrapper">
      <div className="detail-breadcrumbs">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault();
            navigate(-1);
          }}
        >
          Search Results
        </Link>
        <span>›</span>
        <span
          style={{
            color: "var(--amazon-text)",
            maxWidth: 300,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {product.title}
        </span>
      </div>

      <div className="detail-layout">
        <div className="gallery-col">
          <div className="gallery-main-wrap">
            {images.length > 1 && (
              <div className="gallery-thumbnails">
                {images.map((img: string, i: number) => (
                  <div
                    key={i}
                    className={`gallery-thumb ${activeImg === i ? "active" : ""}`}
                    onClick={() => setActiveImg(i)}
                  >
                    <img src={img} alt={`View ${i + 1}`} />
                  </div>
                ))}
              </div>
            )}
            <div className="gallery-main">
              {images.length > 0 ? (
                <img
                  src={images[activeImg]}
                  alt={product.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://via.placeholder.com/400x400?text=No+Image";
                  }}
                />
              ) : (
                <div style={{ color: "#aaa", padding: 32 }}>
                  No image available
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="info-col">
          <h1 className="detail-title">{product.title}</h1>

          <div className="detail-rating-row">
            <StarRating
              rating={product.rating}
              count={product.numberOfRating}
            />
          </div>

          <div className="detail-price-section">
            <p className="detail-price-label">Price:</p>
            {priceData ? (
              <>
                <p className="detail-price">
                  <sup>{priceData.sym}</sup>
                  {parseFloat(priceData.num).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </p>
                {product.originalPrice && (
                  <p className="detail-price-original">
                    List Price: <s>{product.originalPrice}</s>
                  </p>
                )}
                {discount !== null && (
                  <span className="detail-discount-badge">
                    -{discount}% OFF
                  </span>
                )}
              </>
            ) : (
              <p style={{ color: "var(--amazon-text-muted)" }}>
                Price not available
              </p>
            )}
          </div>

          <hr className="section-divider" />

          {product.variations && Object.keys(product.variations).length > 0 && (
            <div className="variation-section">
              {Object.entries(product.variations).map(([key, variants]) => (
                <div key={key}>
                  <h4>{key.replace(/_/g, " ")}</h4>
                  <div className="variation-chips">
                    {variants.map((v) =>
                      v.image ? (
                        <div
                          key={v.asin}
                          className={`variation-img-chip ${selectedVariations[key] === v.asin ? "active" : ""}`}
                          onClick={() => navigate(`/product/${v.asin}`)}
                          title={v.value}
                        >
                          <img src={v.image} alt={v.value} />
                        </div>
                      ) : (
                        <button
                          key={v.asin}
                          className={`variation-chip ${selectedVariations[key] === v.asin ? "active" : ""}`}
                          onClick={() => navigate(`/product/${v.asin}`)}
                        >
                          {v.value}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              ))}
              <hr className="section-divider" />
            </div>
          )}

          {product.infos && product.infos.length > 0 && (
            <div className="about-section">
              <h3>About this item</h3>
              <ul className="about-list">
                {product.infos.map((info: string, i: number) => (
                  <li key={i}>{info}</li>
                ))}
              </ul>
              <hr className="section-divider" />
            </div>
          )}

          <RatingDistribution distribution={product.ratingDistribution} />

          {product.details && Object.keys(product.details).length > 0 && (
            <>
              <hr className="section-divider" />
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                Product Information
              </h3>
              <table className="details-table">
                <tbody>
                  {Object.entries(product.details).map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        <div className="buy-col">
          <div className="buy-box">
            {priceData && (
              <p className="buy-box-price">
                {priceData.sym}
                {parseFloat(priceData.num).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </p>
            )}

            {product.productAvailability && (
              <p className={`availability-text ${isInStock ? "in" : "out"}`}>
                {isInStock ? "✓ In Stock" : product.productAvailability}
              </p>
            )}

            <button
              className={`buy-btn buy-btn-cart ${added ? "success" : ""}`}
              onClick={handleAddCart}
              disabled={!isInStock}
            >
              {added ? "✓ Added to Cart" : "🛒 Add to Cart"}
            </button>
            <button
              className="buy-btn buy-btn-now"
              onClick={handleBuyNow}
              disabled={!isInStock}
            >
              ⚡ Buy Now
            </button>

            <div
              style={{
                fontSize: 12,
                color: "var(--amazon-text-muted)",
                marginTop: 10,
                lineHeight: 1.6,
              }}
            >
              <p>
                Ships from <strong>Amazon</strong>
              </p>
              <p>
                Sold by <strong>Amazon</strong>
              </p>
              <p style={{ marginTop: 6 }}>🔒 Secure transaction</p>
            </div>

            <hr className="section-divider" />
            <div
              style={{
                fontSize: 12,
                color: "var(--amazon-text-muted)",
                lineHeight: 2,
              }}
            >
              <p>📦 Free delivery</p>
              <p>↩️ Free returns</p>
            </div>
          </div>
        </div>
      </div>

      {product.desc && (
        <div className="description-section">
          <h3>Product Description</h3>
          <p>{product.desc}</p>
        </div>
      )}
    </div>
  );
}
