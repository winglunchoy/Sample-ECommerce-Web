import { useNavigate } from "react-router-dom";
import StarRating from "./StarRating";
import type { ProductListItem } from "../types/product";

interface ProductCardProps {
  product: ProductListItem;
}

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

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const discount = calculateDiscount(product.original_price, product.price);

  return (
    <div
      className="product-card"
      onClick={() => navigate(`/product/${product.asin}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) =>
        e.key === "Enter" && navigate(`/product/${product.asin}`)
      }
    >
      <img
        className="product-card-img"
        src={product.imageUrl}
        alt={product.title}
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            "https://via.placeholder.com/200x200?text=No+Image";
        }}
        loading="lazy"
      />
      <div className="product-card-body">
        {/* <div className="badge-row">
          {product.numberOfSales && (
            <span className="badge badge-bestseller">🏅 Best Seller</span>
          )}
        </div> */}

        <p className="product-card-title">{product.title}</p>

        <StarRating rating={product.rating} count={product.numberOfRating} />

        {product.numberOfSales && (
          <p className="sales-volume">{product.numberOfSales}</p>
        )}

        <div className="product-price-row">
          {product.price ? (
            <>
              <span className="price-current">{product.price}</span>
              {product.original_price && (
                <span className="price-original">{product.original_price}</span>
              )}
              {discount !== null && (
                <span className="price-discount">-{discount}%</span>
              )}
            </>
          ) : (
            <span
              className="price-current"
              style={{ fontSize: "14px", color: "var(--amazon-text-muted)" }}
            >
              Price unavailable
            </span>
          )}
        </div>

        {product.productAvailability && (
          <span
            className={`badge ${
              product.productAvailability.toLowerCase().includes("in stock")
                ? "badge-availability"
                : "badge-unavailable"
            }`}
          >
            {product.productAvailability}
          </span>
        )}
      </div>
    </div>
  );
}
